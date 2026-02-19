import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../auth";
import { redis } from "../redis";

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return res.status(401).json({ error: "Missing token" });

  const token = header.substring("Bearer ".length);

  try {
    const revoked = await redis.get(`bl:${token}`);
    if (revoked) return res.status(401).json({ error: "Token revoked" });
  } catch (_) {
    // Redis down — skip revocation check
  }

  try {
    const payload = verifyToken(token);
    (req as any).user = payload;
    (req as any).token = token;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}
