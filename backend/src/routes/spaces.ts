import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth";

export const spacesRouter = Router();

spacesRouter.get("/", requireAuth, async (_req, res) => {
  return res.json([
    { id: "elite-room-001", name: "Elite Living Space — Aurora Prism" },
    { id: "vault-room-002", name: "Vault Room — Premium Collection" },
    { id: "communication-003", name: "Communication" }
  ]);
});
