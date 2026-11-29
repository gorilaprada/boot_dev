import { createFeed, getFeeds } from "src/lib/db/queries/feeds";
import { createFeedFollow } from "src/lib/db/queries/feedFollows";
import { getUserById } from "src/lib/db/queries/users";
import type { Feed, User } from "src/lib/db/schema";

export async function handlerAddFeed(cmdName: string, user: User, ...args: string[]): Promise<void> {
  if (args.length !== 2) {
    throw new Error(`Usage: ${cmdName} <feed_name> <feed_url>`);
  }

  const [feedName, feedUrl] = args;
  const feed = await createFeed(feedName, feedUrl, user.id);
  if (!feed) {
    throw new Error("Failed to create feed");
  }

  await createFeedFollow(user.id, feed.id);

  console.log("Feed created successfully");
  printFeed(feed, user);
}

export async function handlerListFeeds(_: string): Promise<void> {
  const feeds = await getFeeds();
  if (feeds.length === 0) {
    console.log(`No feeds found.`);
    return;
  }

  for (const feed of feeds) {
    const user = await getUserById(feed.userId);
    if (!user) {
      throw new Error(`Failed to find user for feed ${feed.id}`);
    }
    printFeed(feed, user)
    console.log("============================")
  }
}

function printFeed(feed: Feed, user: User): void {
  console.log(`${feed.id}
${feed.name}
${feed.url}
${feed.userId}
${user.name}`);
}
