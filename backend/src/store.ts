import { v4 as uuid } from "uuid";
import { LivingSpace, Product } from "./types.js";
import { evaluateCheckout } from "./checkoutRules.js";

export const products: Product[] = [
  {
    productId: "ring-aurora",
    category: "Jewelry",
    name: "Aurora Prism Ring",
    description: "A living 3D jewelry room with trust receipt, expert sign-off, and emotional pulse.",
    vendor: "Company ABC Jewel Lab",
    variants: [
      { variantId: "v1", label: "18k Yellow Gold · 1.2ct Round", price: 2499, currency: "USD", metal:"YellowGold", bandWidthMm: 2.2, diamondCarat: 1.2, diamondCut:"Round" },
      { variantId: "v2", label: "18k White Gold · 1.5ct Oval", price: 2999, currency: "USD", metal:"WhiteGold", bandWidthMm: 2.0, diamondCarat: 1.5, diamondCut:"Oval" },
      { variantId: "v3", label: "Platinum · 1.8ct Emerald", price: 3999, currency: "USD", metal:"Platinum", bandWidthMm: 2.4, diamondCarat: 1.8, diamondCut:"Emerald" }
    ],
    threeD: {
      modelUrl: "/models/sample-ring.glb",
      posterUrl: "/models/ring-poster.png",
      envImage: "/models/studio.hdr"
    },
    media: {
      photos: ["/models/ring-photo-1.jpg","/models/ring-photo-2.jpg"]
    },
    sustainability: { labGrown: true, recycledGoldPct: 80 },
    warrantyYears: 5
  }
];

export const spaces = new Map<string, LivingSpace>();

export function listSpaces() {
  return [...spaces.values()].sort((a,b)=>b.updatedAt-a.updatedAt);
}
export function getSpace(spaceId: string) {
  return spaces.get(spaceId) || null;
}

export function createSpace(productId: string, members: LivingSpace["members"]) {
  const product = products.find(p=>p.productId===productId);
  if (!product) throw new Error("Unknown productId");

  const now = Date.now();
  const spaceId = `space_${uuid()}`;
  const presence: LivingSpace["presence"] = {};
  const acceptance: LivingSpace["acceptance"] = {};
  const acceptanceNotes: LivingSpace["acceptanceNotes"] = {};

  for (const m of members) {
    presence[m.userId] = "offline";
    acceptance[m.userId] = "PENDING";
    acceptanceNotes[m.userId] = "";
  }

  const space: LivingSpace = {
    spaceId,
    createdAt: now,
    updatedAt: now,
    product,
    members,
    presence,
    acceptance,
    acceptanceNotes,
    messages: [
      { messageId:`msg_${uuid()}`, spaceId, userId:"system", text:"Welcome to Aurora Prism — a next-gen Jewelry Living Space.", createdAt: Date.now(), kind:"system" }
    ],
    pulses: [],
    ai: {
      conciergeSummary: "Enable Ollama to generate a concierge narrative tailored to this room.",
      compareHighlights: [],
      objectionHandler: []
    },
    checkout: { status:"LOCKED", reason:"Awaiting Owner + Expert acceptance" }
  };

  space.checkout = { ...evaluateCheckout(space), checkoutUrl: "" };
  spaces.set(spaceId, space);
  return space;
}
