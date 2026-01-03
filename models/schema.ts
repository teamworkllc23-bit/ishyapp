import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, serial, integer, boolean, timestamp, doublePrecision, primaryKey, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === Auth Models ===
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// === Application Models ===
export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id).unique(),
  username: text("username").notNull(),
  bio: text("bio"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  lastActive: timestamp("last_active").defaultNow(),
  isGhost: boolean("is_ghost").default(false),
  isPremium: boolean("is_premium").default(false),
});

export const interests = pgTable("interests", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
});

export const userInterests = pgTable("user_interests", {
  userId: text("user_id").notNull().references(() => users.id),
  interestId: integer("interest_id").notNull().references(() => interests.id),
}, (t) => ({
  pk: primaryKey({ columns: [t.userId, t.interestId] }),
}));

export const interactions = pgTable("interactions", {
  id: serial("id").primaryKey(),
  senderId: text("sender_id").notNull().references(() => users.id),
  receiverId: text("receiver_id").notNull().references(() => users.id),
  status: text("status", { enum: ['pending', 'accepted', 'rejected', 'saved'] }).default('pending').notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  interactionId: integer("interaction_id").notNull().references(() => interactions.id),
  senderId: text("sender_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
}));

export const userInterestsRelations = relations(userInterests, ({ one }) => ({
  user: one(users, {
    fields: [userInterests.userId],
    references: [users.id],
  }),
  interest: one(interests, {
    fields: [userInterests.interestId],
    references: [interests.id],
  }),
}));

export const interactionsRelations = relations(interactions, ({ one, many }) => ({
  sender: one(users, {
    fields: [interactions.senderId],
    references: [users.id],
    relationName: "sentInteractions",
  }),
  receiver: one(users, {
    fields: [interactions.receiverId],
    references: [users.id],
    relationName: "receivedInteractions",
  }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  interaction: one(interactions, {
    fields: [messages.interactionId],
    references: [interactions.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
}));

// Zod Schemas
export const insertProfileSchema = createInsertSchema(profiles).omit({ id: true });
export const insertInterestSchema = createInsertSchema(interests).omit({ id: true });
export const insertUserInterestSchema = createInsertSchema(userInterests);
export const insertInteractionSchema = createInsertSchema(interactions).omit({ id: true, createdAt: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true });

export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;
export type Interest = typeof interests.$inferSelect;
export type Interaction = typeof interactions.$inferSelect;
export type Message = typeof messages.$inferSelect;

// API Types
export type NearbyUser = Profile & { distance?: number; interests?: string[] };
