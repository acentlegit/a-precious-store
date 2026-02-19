export type Role = "Owner" | "Expert" | "Member" | "Guest";
export type Acceptance = "PENDING" | "ACCEPTED" | "REJECTED" | "NEEDS_CHANGES";
export type PresenceState = "online" | "offline" | "reviewing" | "inCall";

export interface Member { userId: string; role: Role; }

export interface ProductVariant {
  variantId: string;
  label: string;
  price: number;
  currency: string;
  metal: "YellowGold" | "WhiteGold" | "RoseGold" | "Platinum";
  bandWidthMm: number;
  diamondCarat: number;
  diamondCut: "Round" | "Princess" | "Oval" | "Emerald";
}

export interface Product {
  productId: string;
  category: "Jewelry";
  name: string;
  description: string;
  vendor: string;
  variants: ProductVariant[];
  threeD: { modelUrl: string; posterUrl?: string; envImage?: string };
  media: { photos: string[]; video?: string };
  sustainability: { labGrown: boolean; recycledGoldPct: number };
  warrantyYears: number;
}

export interface ChatMessage {
  messageId: string;
  userId: string;
  text: string;
  createdAt: number;
  kind: "chat" | "system";
}

export interface EmotionPulse {
  userId: string;
  value: number;
  label: "unsure" | "neutral" | "excited";
  createdAt: number;
}

export interface TrustReceipt {
  receiptId: string;
  summary: string;
  checkpoints: { name: string; status: "PASS" | "WARN" | "FAIL"; note: string }[];
}

export interface LivingSpace {
  spaceId: string;
  product: Product;
  updatedAt: number;

  members: Member[];
  presence: Record<string, PresenceState>;

  acceptance: Record<string, Acceptance>;
  acceptanceNotes: Record<string, string>;

  messages: ChatMessage[];
  pulses: EmotionPulse[];

  ai: {
    conciergeSummary: string;
    compareHighlights: string[];
    objectionHandler: string[];
  };

  checkout: { status: "LOCKED" | "UNLOCKED"; reason: string; checkoutUrl?: string };
  trustReceipt?: TrustReceipt;
}
