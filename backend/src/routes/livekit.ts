import { Router, Request, Response } from "express";
import { AccessToken } from "livekit-server-sdk";

const router = Router();

function getEnv(name: string): string {
  return process.env[name] || "";
}

/** POST /api/livekit/token — get a LiveKit token for the Communication video call (requires auth or guest). */
router.post("/token", async (req: Request, res: Response) => {
  try {
    const apiKey = getEnv("LIVEKIT_API_KEY");
    const apiSecret = getEnv("LIVEKIT_API_SECRET");
    const livekitUrl = getEnv("LIVEKIT_URL");

    if (!livekitUrl || !apiKey || !apiSecret) {
      console.warn(
        "LiveKit missing: URL=" + !!livekitUrl + " KEY=" + !!apiKey + " SECRET=" + !!apiSecret
      );
      return res.status(503).json({
        error:
          "Video call not configured. Set LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET in backend .env, then restart the backend (close the backend window and run start-backend.cmd again).",
      });
    }

    const { roomName, participantName } = req.body || {};
    const name = (participantName || req.body?.displayName || "Guest").trim();
    const room = (roomName || "aurora-communication").trim() || "aurora-communication";

    const identity =
      (req as any).user?.userId
        ? `user-${(req as any).user.userId}`
        : `guest-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

    const at = new AccessToken(apiKey, apiSecret, {
      identity,
      name: name || "Guest",
    });
    at.addGrant({
      room,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    });

    const token = await at.toJwt();
    return res.json({ token, url: livekitUrl, roomName: room });
  } catch (e) {
    console.error("LiveKit token error:", e);
    return res.status(500).json({ error: (e as Error).message });
  }
});

export default router;
