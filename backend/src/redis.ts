import Redis from "ioredis";

const url = process.env.REDIS_URL || "redis://localhost:6379";
export const redis = new Redis(url, { lazyConnect: true });

redis.on("connect", () => console.log("✅ Redis connected"));
redis.on("error", (e) => console.warn("Redis:", (e as Error).message));
