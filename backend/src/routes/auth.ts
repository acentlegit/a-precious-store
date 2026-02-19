import { Router } from "express";
import { User } from "../models/User";
import { comparePassword, hashPassword, signToken } from "../auth";
import { requireAuth } from "../middleware/requireAuth";
import { rateLimit } from "../middleware/rateLimit";
import { redis } from "../redis";
import { mongoConnected } from "../db";
import { memoryCreate, memoryFindByEmail, memoryFindById } from "../memoryStore";

export const authRouter = Router();

authRouter.post("/signup", rateLimit("signup", 8, 60), async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) return res.status(400).json({ error: "Missing fields" });

    if (mongoConnected) {
      const exists = await User.findOne({ email });
      if (exists) return res.status(409).json({ error: "Email already registered" });

      const passwordHash = await hashPassword(password);
      const user = await User.create({ name, email, passwordHash });

      const token = signToken({ userId: user._id, email: user.email, role: user.role });

      try {
        await redis.set(
          `user:${user._id}`,
          JSON.stringify({ id: user._id, email: user.email, name: user.name, role: user.role }),
          "EX",
          3600
        );
      } catch (_) {}

      return res.json({
        token,
        user: { id: user._id, email: user.email, name: user.name, role: user.role }
      });
    }

    const existing = memoryFindByEmail(email);
    if (existing) return res.status(409).json({ error: "Email already registered" });

    const passwordHash = await hashPassword(password);
    const user = await memoryCreate({ name, email, passwordHash });

    const token = signToken({ userId: user._id, email: user.email, role: user.role });

    return res.json({
      token,
      user: { id: user._id, email: user.email, name: user.name, role: user.role }
    });
  } catch (e) {
    console.error("Signup error:", e);
    return res.status(500).json({
      error: process.env.NODE_ENV === "development"
        ? (e as Error).message
        : "Signup failed. Please try again."
    });
  }
});

authRouter.post("/login", rateLimit("login", 12, 60), async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: "Missing fields" });

    let user: { _id: string; email: string; name: string; passwordHash: string; role: string } | null;
    if (mongoConnected) {
      user = await User.findOne({ email }).lean();
    } else {
      user = memoryFindByEmail(email);
    }

    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const ok = await comparePassword(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    const token = signToken({ userId: user._id, email: user.email, role: user.role });

    return res.json({
      token,
      user: { id: user._id, email: user.email, name: user.name, role: user.role }
    });
  } catch (e) {
    console.error("Login error:", e);
    return res.status(500).json({
      error: process.env.NODE_ENV === "development"
        ? (e as Error).message
        : "Login failed. Please try again."
    });
  }
});

authRouter.get("/me", requireAuth, async (req, res) => {
  try {
    const { userId } = (req as any).user;

    if (mongoConnected) {
      try {
        const cached = await redis.get(`user:${userId}`);
        if (cached) return res.json(JSON.parse(cached));
      } catch (_) {}

      const user = await User.findById(userId).lean();
      if (!user) return res.status(404).json({ error: "User not found" });

      const data = { id: user._id, email: user.email, name: user.name, role: user.role };
      try {
        await redis.set(`user:${userId}`, JSON.stringify(data), "EX", 3600);
      } catch (_) {}

      return res.json(data);
    }

    const user = memoryFindById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.json({ id: user._id, email: user.email, name: user.name, role: user.role });
  } catch (e) {
    console.error("Me error:", e);
    return res.status(500).json({ error: "Failed to load user." });
  }
});

authRouter.post("/logout", requireAuth, async (req, res) => {
  try {
    const token = (req as any).token as string;
    try {
      await redis.set(`bl:${token}`, "1", "EX", 60 * 60 * 24 * 7);
    } catch (_) {}
    return res.json({ ok: true });
  } catch (e) {
    console.error("Logout error:", e);
    return res.status(500).json({ error: "Logout failed." });
  }
});
