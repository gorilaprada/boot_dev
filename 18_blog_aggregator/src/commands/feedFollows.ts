import { createFeedFollow, deleteFollow, getFeedFollowsForUser } from "src/lib/db/queries/feedFollows";
import { getFeedsByUrl } from "src/lib/db/queries/feeds";
import type { Feed, User, FeedFollow } from "src/lib/db/schema";


export async function handlerFollow(cmdName: string, user: User, ...args: string[]): Promise<void> {
  if (args.length !== 1) {
    throw new Error(`Usage: ${cmdName} <feed_url>`);
  }

  const url = args[0];

  const feed = await getFeedsByUrl(url);
  if (!feed) {
    throw new Error(`Feed for ${url} could not be found`);
  }

  await createFeedFollow(user.id, feed.id);

  console.log(` New feed: ${feed.name} followed by ${user.name}`);
}

export async function handlerFollowing(_: string, user: User): Promise<void> {

  const feeds = await getFeedFollowsForUser(user.id);

  for (const feed of feeds) {
    console.log(feed.feedsName);
    console.log("==============================");
  }
}

export async function handlerUnfollow(cmdName: string, user: User, ...args: string[]): Promise<void> {
  if (args.length !== 1) {
    throw new Error(`Usage: ${cmdName} <feed_url>`);
  }

  const url = args[0];

  const feed = await getFeedsByUrl(url);
  if (!feed) {
    throw new Error(`Feed for ${url} could not be found`);
  }

  await deleteFollow(user.id, feed.id);

  console.log("Unfollow was succesfull");
}
