import { LivingSpace } from "./types.js";

export function evaluateCheckout(space: LivingSpace) {
  const owner = space.members.find(m => m.role === "Owner")?.userId;
  const expert = space.members.find(m => m.role === "Expert")?.userId;

  if (!owner) return { status: "LOCKED" as const, reason: "No Owner assigned" };
  if (!expert) return { status: "LOCKED" as const, reason: "No Expert assigned" };

  if (space.acceptance[owner] !== "ACCEPTED") return { status: "LOCKED" as const, reason: "Owner has not accepted" };
  if (space.acceptance[expert] !== "ACCEPTED") return { status: "LOCKED" as const, reason: "Expert has not accepted" };

  return { status: "UNLOCKED" as const, reason: "Trust-approved — checkout unlocked", checkoutUrl: space.checkout.checkoutUrl };
}
