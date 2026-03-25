import { XMLParser } from "fast-xml-parser";

export type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};

export type RSSFeed = {
  channel: {
    title: string;
    link: string;
    description: string;
    item: RSSItem[];
  };
};

export async function fetchFeed(feedURL: string): Promise<RSSFeed> {
  const response = await fetch(feedURL, {
    headers: {
      "User-Agent": "gator",
    },
  });

  if (!response.ok) {
    throw new Error(`failed to fetch feed: ${response.status}`);
  }

  const xml = await response.text();

  const parser = new XMLParser();
  const data = parser.parse(xml);

  if (!data.rss || !data.rss.channel) {
    throw new Error("invalid RSS feed: missing channel");
  }

  const channel = data.rss.channel;

  if (
    typeof channel.title !== "string" ||
    typeof channel.link !== "string" ||
    typeof channel.description !== "string"
  ) {
    throw new Error("invalid RSS feed: missing channel fields");
  }

  let items: unknown[] = [];

  if (channel.item) {
    if (Array.isArray(channel.item)) {
      items = channel.item;
    } else {
      items = [channel.item];
    }
  }

  const parsedItems: RSSItem[] = [];

  for (const item of items) {
    if (
      typeof item === "object" &&
      item !== null &&
      "title" in item &&
      "link" in item &&
      "description" in item &&
      "pubDate" in item &&
      typeof item.title === "string" &&
      typeof item.link === "string" &&
      typeof item.description === "string" &&
      typeof item.pubDate === "string"
    ) {
      parsedItems.push({
        title: item.title,
        link: item.link,
        description: item.description,
        pubDate: item.pubDate,
      });
    }
  }

  return {
    channel: {
      title: channel.title,
      link: channel.link,
      description: channel.description,
      item: parsedItems,
    },
  };
}
