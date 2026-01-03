import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@routes/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./auth";
import { isAuthenticated } from "./auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth Setup
  await setupAuth(app);
  registerAuthRoutes(app);

  // Profile Routes
  app.get(api.profiles.me.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const profile = await storage.getProfile(userId);
    
    // Create profile if doesn't exist (sync with auth user)
    if (!profile) {
      const newProfile = await storage.upsertProfile(userId, {
        username: req.user.claims.username || req.user.claims.email?.split('@')[0] || "User",
      });
      return res.json(newProfile);
    }
    
    res.json(profile);
  });

  app.put(api.profiles.update.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.profiles.update.input.parse(req.body);
      const profile = await storage.upsertProfile(userId, input);
      res.json(profile);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.profiles.nearby.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { lat, lng } = api.profiles.nearby.input.parse(req.query);
      
      // Update user's location first
      await storage.upsertProfile(userId, { latitude: lat, longitude: lng, lastActive: new Date() });
      
      const nearby = await storage.getNearbyUsers(userId, lat, lng);
      res.json(nearby);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Interests
  app.get(api.interests.list.path, isAuthenticated, async (req, res) => {
    const interests = await storage.getInterests();
    res.json(interests);
  });

  app.post(api.interests.add.path, isAuthenticated, async (req, res) => {
    const { name } = api.interests.add.input.parse(req.body);
    const interest = await storage.createInterest(name);
    res.status(201).json(interest);
  });

  app.post(api.interests.setUserInterests.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const { interestIds } = api.interests.setUserInterests.input.parse(req.body);
    await storage.setUserInterests(userId, interestIds);
    const interests = await storage.getUserInterests(userId);
    res.json(interests);
  });

  // Interactions
  app.get(api.interactions.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const interactions = await storage.getInteractions(userId);
    res.json(interactions);
  });

  app.post(api.interactions.create.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const { receiverId } = api.interactions.create.input.parse(req.body);
    const interaction = await storage.createInteraction(userId, receiverId);
    res.status(201).json(interaction);
  });

  app.patch(api.interactions.updateStatus.path, isAuthenticated, async (req, res) => {
    const { id } = req.params;
    const { status } = api.interactions.updateStatus.input.parse(req.body);
    const interaction = await storage.updateInteractionStatus(Number(id), status);
    if (!interaction) return res.status(404).json({ message: "Interaction not found" });
    res.json(interaction);
  });

  // Messages
  app.get(api.messages.list.path, isAuthenticated, async (req: any, res) => {
    const { interactionId } = req.params;
    // Check access
    const interaction = await storage.getInteraction(Number(interactionId));
    if (!interaction) return res.status(404).json({ message: "Interaction not found" });
    const userId = req.user.claims.sub;
    if (interaction.senderId !== userId && interaction.receiverId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const messages = await storage.getMessages(Number(interactionId));
    res.json(messages);
  });

  app.post(api.messages.create.path, isAuthenticated, async (req: any, res) => {
    const { interactionId } = req.params;
    const { content } = api.messages.create.input.parse(req.body);
    const userId = req.user.claims.sub;
    
    // Check access
    const interaction = await storage.getInteraction(Number(interactionId));
    if (!interaction) return res.status(404).json({ message: "Interaction not found" });
    if (interaction.senderId !== userId && interaction.receiverId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const message = await storage.createMessage(Number(interactionId), userId, content);
    res.status(201).json(message);
  });

  return httpServer;
}
