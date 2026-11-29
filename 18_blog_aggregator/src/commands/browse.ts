import type { User } from "src/lib/db/schema";
import { getPostsForUser, createPost } from "src/lib/db/queries/posts";
import { getNextFeedToFetch, markFeedFetched } from "src/lib/db/queries/feeds";
import { fetchFeed } from "src/lib/rss";

export async function handlerBrowse(_: string, user: User, ...args: string[]): Promise<void> {
  let limit = Number(args[0]);
  if (Number.isNaN(limit)) {
    limit = 2;
  }

  const posts = await getPostsForUser(user.id, limit);

  console.log(`Found ${posts.length} posts for user ${user.name}`);
  for (let post of posts) {
    console.log(`${post.publishedAt} from ${post.feedName}`);
    console.log(`--- ${post.title} ---`);
    console.log(`Link: ${post.url}`);
    console.log(`=====================================`);
  }
}
