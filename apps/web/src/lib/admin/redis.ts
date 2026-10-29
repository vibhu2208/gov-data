import Redis from "ioredis";

let client: Redis | null = null;
let warnedOffline = false;

/**
 * Redis is optional for most of the public site.
 * Used by scraper queue / control. When Redis is down, fail quietly
 * instead of spamming unhandled ECONNREFUSED events.
 */
export function getRedis(): Redis {
  if (!client) {
    client = new Redis(process.env.REDIS_URL || "redis://localhost:6379", {
      maxRetriesPerRequest: 1,
      lazyConnect: true,
      enableOfflineQueue: false,
      connectTimeout: 2000,
      retryStrategy(times) {
        if (times > 3) return null;
        return Math.min(times * 200, 1000);
      },
    });

    client.on("error", (err) => {
      if (!warnedOffline) {
        warnedOffline = true;
        console.warn(
          `[redis] unavailable (${err.message}). Scraper queue needs Redis — run: docker compose up -d redis`
        );
      }
    });
  }
  return client;
}

export const QUEUE_CRAWL = "scraper:crawl";
export const QUEUE_CONTROL = "scraper:control";

export async function enqueueCrawl(sourceAdapterKey: string, reason = "manual") {
  const redis = getRedis();
  if (redis.status !== "ready") {
    await redis.connect();
  }
  await redis.lpush(
    QUEUE_CRAWL,
    JSON.stringify({
      adapter_key: sourceAdapterKey,
      reason,
      enqueued_at: new Date().toISOString(),
    })
  );
}

export async function publishControl(action: "start" | "stop" | "reload") {
  const redis = getRedis();
  if (redis.status !== "ready") {
    await redis.connect();
  }
  await redis.publish(
    QUEUE_CONTROL,
    JSON.stringify({ action, at: new Date().toISOString() })
  );
}
