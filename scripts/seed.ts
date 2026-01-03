import { db } from "../backend/db";
import { interests, profiles, users } from "../models/schema";
import { authStorage } from "../backend/auth";
import { eq } from "drizzle-orm";

async function main() {
  console.log("Seeding database...");

  // Seed Interests
  const interestNames = ["Hiking", "Coding", "Coffee", "Gaming", "Reading", "Travel", "Music", "Foodie", "Art", "Tech"];
  for (const name of interestNames) {
    await db.insert(interests).values({ name }).onConflictDoNothing();
  }
  console.log("Interests seeded.");

  // Seed Users (simulating auth users first)
  // Since we can't easily insert into 'users' table from auth module if it's managed by the integration's logic (it uses randomUUID default),
  // we will try to insert them manually if the table allows.
  // The 'users' table in 'shared/models/auth.ts' has an ID that defaults to gen_random_uuid().
  
  const demoUsers = [
    { email: "alice@example.com", username: "alice_wonder", bio: "Loves exploring new places.", lat: 37.7749, lng: -122.4194 }, // SF
    { email: "bob@example.com", username: "bob_builder", bio: "Building cool things.", lat: 37.7750, lng: -122.4180 }, // Near Alice
    { email: "charlie@example.com", username: "charlie_chef", bio: "Food is life.", lat: 37.7730, lng: -122.4200 }, // Slightly further
    { email: "diana@example.com", username: "diana_dreamer", bio: "Dreaming big.", lat: 34.0522, lng: -118.2437 }, // LA (Far away)
  ];

  for (const u of demoUsers) {
    // Check if user exists by email (mocking auth user creation)
    let user = await db.query.users.findFirst({
      where: eq(users.email, u.email)
    });

    if (!user) {
      const [newUser] = await db.insert(users).values({
        email: u.email,
        firstName: u.username.split('_')[0],
        lastName: u.username.split('_')[1] || "",
      }).returning();
      user = newUser;
    }

    // Upsert Profile
    await db.insert(profiles).values({
      userId: user.id,
      username: u.username,
      bio: u.bio,
      latitude: u.lat,
      longitude: u.lng,
      lastActive: new Date(),
    }).onConflictDoUpdate({
      target: profiles.userId,
      set: {
        bio: u.bio,
        latitude: u.lat,
        longitude: u.lng,
        lastActive: new Date(),
      }
    });
  }

  console.log("Users and profiles seeded.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
