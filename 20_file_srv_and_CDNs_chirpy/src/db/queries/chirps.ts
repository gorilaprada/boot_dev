import { db } from "../index.js";
import { chirps, NewChirp } from "../schema.js";
import { asc, desc, eq } from "drizzle-orm";

export async function createChirp(chirp: NewChirp) {
  const [result] = await db
    .insert(chirps)
    .values(chirp)
    .returning();

  return result;
}

export async function getChirpById(id: string) {
  const [result] = await db.select().from(chirps).where(eq(chirps.id, id));
  return result;
}

export async function deleteChirpById(id: string) {
  const [result] = await db.delete(chirps).where(eq(chirps.id, id)).returning();
  return result;
}

export async function getChirps(userId?: string, sort?: string) {
  return await db
    .select()
    .from(chirps)
    .where(userId ? eq(chirps.userId, userId) : undefined)
    .orderBy(sort === "desc" ? desc(chirps.createdAt) : asc(chirps.createdAt));
}
