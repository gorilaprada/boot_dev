import { fetchFeed } from "../lib/rss";
import { getNextFeedToFetch, markFeedFetched } from "src/lib/db/queries/feeds";
import { createPost } from "src/lib/db/queries/posts";
import type { NewPost } from "src/lib/db/schema";

export async function handlerAgg(cmdName: string, ...args: string[]): Promise<void> {
  if (args.length !== 1) {
    throw new Error(`Usage: ${cmdName} <time_between_reqs>`);
  }
  const timeBetweenReqs = args[0];
  const parsedTime = parseDuration(timeBetweenReqs);
  console.log(`Collecting feeds every ${timeBetweenReqs}`);

  scrapeFeeds().catch(handleError);

  const interval = setInterval(() => {
    scrapeFeeds().catch(handleError);
  }, parsedTime);

  await new Promise<void>((resolve) => {
    process.on("SIGINT", () => {
      console.log("Shutting down feed aggregator...");
      clearInterval(interval);
      resolve();
    });
  });
}

async function scrapeFeeds() {
  const feed = await getNextFeedToFetch();
  if (!feed) {
    throw new Error("Could not fetch feed");
  }
  await markFeedFetched(feed.id);


  const info = await fetchFeed(feed.url);
  for (const item of info.channel.item) {
    console.log(`Found post: %s`, item.title);
    const now = new Date();
    await createPost({
      url: item.link,
      feedId: feed.id,
      title: item.title,
      createdAt: now,
      updatedAt: now,
      description: item.description,
      publishedAt: new Date(item.pubDate),
    } satisfies NewPost);
  }
}


function parseDuration(durationStr: string): number {
  const regex = /^(\d+)(ms|s|m|h)$/;
  const match = durationStr.match(regex);
  if (!match) {
    throw new Error(`invalid duration: use format 1h 30m 15s or 3500ms`);
  }
  const num = Number(match[1]);
  let multipler: number = 0;
  switch (match[2]) {
    case "ms":
      multipler = 1;
      break;
    case "s":
      multipler = 1_000;
      break;
    case "m":
      multipler = 60_000;
      break;
    case "h":
      multipler = 3_600_000;
      break;
  }
  return num * multipler;
}

function handleError(err: unknown) {
  console.error(
    `Error scraping feeds: ${err instanceof Error ? err.message : err}`,
  );
}


