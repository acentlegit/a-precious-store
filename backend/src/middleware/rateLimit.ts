import { Request, Response, NextFunction } from "express";
import { redis } from "../redis";

export function rateLimit(keyPrefix: string, max = 10, windowSeconds = 60) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const ip = req.ip || "unknown";
      const key = `rl:${keyPrefix}:${ip}`;

      const count = await redis.incr(key);
      if (count === 1) await redis.expire(key, windowSeconds);

      if (count > max) {
        return res.status(429).json({ error: "Too many requests. Try again later." });
      }
    } catch (e) {
      console.warn("Rate limit (Redis) skipped:", (e as Error).message);
    }
    next();
  };
}
