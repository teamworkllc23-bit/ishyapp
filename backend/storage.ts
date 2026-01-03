import { db } from "./db";
import { 
  profiles, interests, userInterests, interactions, messages,
  type Profile, type InsertProfile, type Interest, type Interaction, type Message
} from "@models/schema";
import { eq, and, sql, desc, or, ne } from "drizzle-orm";

export interface IStorage {
  // Profiles
  getProfile(userId: string): Promise<Profile | undefined>;
  upsertProfile(userId: string, profile: Partial<InsertProfile>): Promise<Profile>;
  getNearbyUsers(userId: string, lat: number, lng: number, radiusMeters?: number): Promise<(Profile & { distance: number })[]>;
  
  // Interests
  getInterests(): Promise<Interest[]>;
  createInterest(name: string): Promise<Interest>;
  getUserInterests(userId: string): Promise<Interest[]>;
  setUserInterests(userId: string, interestIds: number[]): Promise<void>;

  // Interactions
  getInteractions(userId: string): Promise<(Interaction & { otherUser: Profile })[]>;
  createInteraction(senderId: string, receiverId: string): Promise<Interaction>;
  updateInteractionStatus(id: number, status: string): Promise<Interaction | undefined>;
  getInteraction(id: number): Promise<Interaction | undefined>;

  // Messages
  getMessages(interactionId: number): Promise<Message[]>;
  createMessage(interactionId: number, senderId: string, content: string): Promise<Message>;
}

export class DatabaseStorage implements IStorage {
  async getProfile(userId: string): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
    return profile;
  }

  async upsertProfile(userId: string, profileData: Partial<InsertProfile>): Promise<Profile> {
    const [profile] = await db
      .insert(profiles)
      .values({ ...profileData, userId, username: profileData.username || "User" } as any) // username required in schema but might be partial here, handling via onConflict
      .onConflictDoUpdate({
        target: profiles.userId,
        set: profileData,
      })
      .returning();
    return profile;
  }

  async getNearbyUsers(userId: string, lat: number, lng: number, radiusMeters: number = 305): Promise<(Profile & { distance: number })[]> {
    // Haversine formula for distance in meters
    // 305 meters approx 1000 ft
    // Filter out self and ghosts
    
    // Simple bounding box first for speed could be added, but Drizzle SQL template for Haversine:
    // 6371000 * acos(cos(radians(lat)) * cos(radians(dbLat)) * cos(radians(dbLng) - radians(lng)) + sin(radians(lat)) * sin(radians(dbLat)))
    
    const distance = sql`
      (6371000 * acos(
        cos(radians(${lat})) * cos(radians(${profiles.latitude})) * 
        cos(radians(${profiles.longitude}) - radians(${lng})) + 
        sin(radians(${lat})) * sin(radians(${profiles.latitude}))
      ))
    `;

    const users = await db.select({
      id: profiles.id,
      userId: profiles.userId,
      username: profiles.username,
      bio: profiles.bio,
      latitude: profiles.latitude,
      longitude: profiles.longitude,
      lastActive: profiles.lastActive,
      isGhost: profiles.isGhost,
      isPremium: profiles.isPremium,
      distance: distance.mapWith(Number)
    })
    .from(profiles)
    .where(
      and(
        ne(profiles.userId, userId),
        eq(profiles.isGhost, false),
        sql`${distance} < ${radiusMeters}`
      )
    )
    .orderBy(distance);

    return users;
  }

  async getInterests(): Promise<Interest[]> {
    return await db.select().from(interests);
  }

  async createInterest(name: string): Promise<Interest> {
    const [interest] = await db.insert(interests).values({ name }).onConflictDoNothing().returning();
    if (!interest) {
      const [existing] = await db.select().from(interests).where(eq(interests.name, name));
      return existing;
    }
    return interest;
  }

  async getUserInterests(userId: string): Promise<Interest[]> {
    const results = await db.select({
      interest: interests
    })
    .from(userInterests)
    .innerJoin(interests, eq(userInterests.interestId, interests.id))
    .where(eq(userInterests.userId, userId));
    
    return results.map(r => r.interest);
  }

  async setUserInterests(userId: string, interestIds: number[]): Promise<void> {
    await db.delete(userInterests).where(eq(userInterests.userId, userId));
    if (interestIds.length > 0) {
      await db.insert(userInterests).values(
        interestIds.map(id => ({ userId, interestId: id }))
      );
    }
  }

  async getInteractions(userId: string): Promise<(Interaction & { otherUser: Profile })[]> {
    // Get all interactions where user is sender or receiver
    const interactionsList = await db.select({
      interaction: interactions,
      senderProfile: profiles, // We'll need to alias if we join profiles twice, but Drizzle handles this slightly differently.
      // Let's simpler fetch and map manually for now or use complex join.
      // Actually, let's just fetch interactions and join the "other" user.
    }).from(interactions)
    .where(
      or(
        eq(interactions.senderId, userId),
        eq(interactions.receiverId, userId)
      )
    )
    .leftJoin(profiles, 
      or(
        and(eq(interactions.senderId, profiles.userId), ne(interactions.senderId, userId)),
        and(eq(interactions.receiverId, profiles.userId), ne(interactions.receiverId, userId))
      )
    )
    .orderBy(desc(interactions.createdAt));

    // Filter out 24h old unless saved
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    return interactionsList
      .filter(({ interaction }) => {
        if (interaction.status === 'saved') return true;
        return interaction.createdAt > oneDayAgo;
      })
      .map(({ interaction, senderProfile }) => ({
        ...interaction,
        otherUser: senderProfile! // This join logic is a bit fuzzy, 'senderProfile' here is actually the 'other' profile due to the join condition
      }));
  }

  async createInteraction(senderId: string, receiverId: string): Promise<Interaction> {
    const [interaction] = await db.insert(interactions).values({
      senderId,
      receiverId,
      status: 'pending'
    }).returning();
    return interaction;
  }

  async updateInteractionStatus(id: number, status: string): Promise<Interaction | undefined> {
    const [interaction] = await db.update(interactions)
      .set({ status: status as any })
      .where(eq(interactions.id, id))
      .returning();
    return interaction;
  }
  
  async getInteraction(id: number): Promise<Interaction | undefined> {
    const [interaction] = await db.select().from(interactions).where(eq(interactions.id, id));
    return interaction;
  }

  async getMessages(interactionId: number): Promise<Message[]> {
    return await db.select().from(messages)
      .where(eq(messages.interactionId, interactionId))
      .orderBy(messages.createdAt);
  }

  async createMessage(interactionId: number, senderId: string, content: string): Promise<Message> {
    const [message] = await db.insert(messages).values({
      interactionId,
      senderId,
      content
    }).returning();
    return message;
  }
}

export const storage = new DatabaseStorage();
