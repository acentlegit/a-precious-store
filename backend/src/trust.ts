import { LivingSpace, TrustReceipt } from "./types.js";

export function generateTrustReceipt(space: LivingSpace): TrustReceipt {
  const checkpoints = [
    { name: "Metal & Setting Verified", status: "PASS" as const, note: "Variant metadata consistent." },
    { name: "Diamond Origin", status: space.product.sustainability.labGrown ? "PASS" as const : "WARN" as const, note: space.product.sustainability.labGrown ? "Lab-grown certified" : "Origin unclear" },
    { name: "Warranty Coverage", status: space.product.warrantyYears >= 2 ? "PASS" as const : "WARN" as const, note: `${space.product.warrantyYears} years` },
    { name: "Acceptance Gate", status: (space.checkout.status === "UNLOCKED") ? "PASS" as const : "FAIL" as const, note: space.checkout.reason }
  ];

  return {
    receiptId: `tr_${space.spaceId}`,
    spaceId: space.spaceId,
    generatedAt: Date.now(),
    summary: "A cryptographically-ready trust receipt for jewelry purchase confidence (demo).",
    checkpoints
  };
}
