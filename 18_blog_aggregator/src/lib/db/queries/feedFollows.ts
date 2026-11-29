import { db } from "..";
import { feedFollows, feeds, users } from "../schema";
import { eq, and } from "drizzle-orm";

export async function createFeedFollow(userId: string, feedId: string) {
  const [newFeedFollow] = await db.insert(feedFollows).values({
    userId: userId,
    feedId: feedId
  }).returning();

  const [query] = await db.select({
    feedFollowsId: feedFollows.id,
    feedFollowsCreatedAt: feedFollows.createdAt,
    feedFollowsUpdatedAt: feedFollows.updatedAt,
    feedsName: feeds.name,
    userName: users.name,
  })
    .from(feedFollows)
    .innerJoin(feeds, eq(feedFollows.feedId, feeds.id))
    .innerJoin(users, eq(feedFollows.userId, users.id))
    .where(eq(feedFollows.id, newFeedFollow.id));

  return query;
}

export async function getFeedFollowsForUser(userId: string) {
  const query = await db.select({
    feedFollowsId: feedFollows.id,
    feedsName: feeds.name,
    userName: users.name,
  })
    .from(feedFollows)
    .innerJoin(feeds, eq(feedFollows.feedId, feeds.id))
    .innerJoin(users, eq(feedFollows.userId, users.id))
    .where(eq(feedFollows.userId, userId));

  return query;
}

export async function deleteFollow(userId: string, feedId: string) {
  const [query] = await db.delete(feedFollows)
    .where(
      and(
        eq(feedFollows.userId, userId),
        eq(feedFollows.feedId, feedId)
      )
    )

  return query
}
