import { db } from "../index.js";
import { refreshTokens, NewRefreshToken } from "../schema.js";
import { eq } from "drizzle-orm";

export async function createRefreshToken(refreshToken: NewRefreshToken) {
  const [result] = await db
    .insert(refreshTokens)
    .values(refreshToken)
    .returning();

  return result;
}

export async function getRefreshTokenbyToken(token: string) {
  const [result] = await db.select().from(refreshTokens).where(eq(refreshTokens.token, token));

  return result;
}

export async function revokeRefreshTokenNow(token: string) {
  const [result] = await db
    .update(refreshTokens)
    .set({
      revokedAt: new Date()
    })
    .where(eq(refreshTokens.token, token))
    .returning();

  return result;
}
