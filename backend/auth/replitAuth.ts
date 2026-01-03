import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "passport-local";
import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
import { pool } from "../db";
import { authStorage } from "./storage";

declare global {
  namespace Express {
    interface User {
      claims: {
        sub: string;
        email?: string;
        first_name?: string;
        last_name?: string;
        profile_image_url?: string;
      };
    }
  }
}

const getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.REPLIT_DEPLOYMENT_DOMAIN || process.env.REPL_SLUG
        ? `https://replit.com`
        : `https://repl.it`),
      process.env.REPLIT_OIDC_CLIENT_ID || "replit"
    );
  },
  { maxAge: 3600 * 1000 }
);

export async function setupAuth(app: Express) {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000;

  const PgStore = connectPg(session);
  const sessionStore = new PgStore({
    pool,
    tableName: "sessions",
    createTableIfMissing: false,
  });

  app.set("trust proxy", 1);

  app.use(
    session({
      secret: process.env.SESSION_SECRET!,
      store: sessionStore,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: true,
        maxAge: sessionTtl,
        sameSite: "lax",
      },
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  const verify: VerifyFunction = async (username, password, done) => {
    try {
      const config = await getOidcConfig();
      const tokenSet = await client.authorizationCodeGrant(config, new URL(`https://${username}`), {
        code: password,
      });

      const claims = tokenSet.claims();
      if (!claims) {
        return done(null, false);
      }

      await authStorage.upsertUser({
        id: claims.sub,
        email: claims.email || null,
        firstName: (claims as any).first_name || null,
        lastName: (claims as any).last_name || null,
        profileImageUrl: (claims as any).profile_image_url || null,
      });

      return done(null, { claims: claims as Express.User["claims"] });
    } catch (err) {
      return done(err);
    }
  };

  passport.use(new Strategy(verify));

  passport.serializeUser((user, done) => {
    done(null, user);
  });

  passport.deserializeUser((user: Express.User, done) => {
    done(null, user);
  });

  app.get("/api/login", async (req, res) => {
    const config = await getOidcConfig();
    const host = process.env.REPLIT_DEPLOYMENT_DOMAIN || `${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co`;
    const redirectUri = `https://${host}/api/callback`;
    const state = Math.random().toString(36).substring(7);

    const authUrl = client.buildAuthorizationUrl(config, {
      redirect_uri: redirectUri,
      scope: "openid email profile",
      state,
    });

    (req.session as any).oauthState = state;
    res.redirect(authUrl.href);
  });

  app.get("/api/callback", async (req, res, next) => {
    const config = await getOidcConfig();
    const host = process.env.REPLIT_DEPLOYMENT_DOMAIN || `${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co`;
    const redirectUri = `https://${host}/api/callback`;

    try {
      const tokens = await client.authorizationCodeGrant(config, new URL(req.url, `https://${host}`), {
        expectedState: (req.session as any).oauthState,
      });

      const claims = tokens.claims();
      if (!claims) {
        return res.redirect("/?error=no_claims");
      }

      await authStorage.upsertUser({
        id: claims.sub,
        email: claims.email || null,
        firstName: (claims as any).first_name || null,
        lastName: (claims as any).last_name || null,
        profileImageUrl: (claims as any).profile_image_url || null,
      });

      const user = { claims: claims as Express.User["claims"] };
      req.login(user, (err) => {
        if (err) return next(err);
        res.redirect("/");
      });
    } catch (err) {
      console.error("OAuth callback error:", err);
      res.redirect("/?error=auth_failed");
    }
  });

  app.get("/api/logout", (req, res) => {
    req.logout((err) => {
      if (err) console.error("Logout error:", err);
      res.redirect("/");
    });
  });
}

export const isAuthenticated: RequestHandler = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
};

export const getSession = (req: Express.Request) => {
  return req.user;
};
