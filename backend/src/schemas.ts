import { z } from "zod";

export const PresenceSchema = z.object({
  userId: z.string().min(1),
  state: z.enum(["online","offline","reviewing","inCall"])
});

export const MessageSchema = z.object({
  userId: z.string().min(1),
  text: z.string().min(1).max(2000)
});

export const AcceptSchema = z.object({
  userId: z.string().min(1),
  acceptance: z.enum(["PENDING","ACCEPTED","REJECTED","NEEDS_CHANGES"]),
  note: z.string().max(2000).optional()
});

export const PulseSchema = z.object({
  userId: z.string().min(1),
  value: z.number().min(-1).max(1)
});
