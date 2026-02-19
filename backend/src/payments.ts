import Stripe from "stripe";

export async function createCheckoutSession(args: {
  spaceId: string;
  amount: number;
  currency: string;
  productName: string;
  metadata?: Record<string,string>;
}) {
  const provider = process.env.PAYMENTS_PROVIDER || "erp_mock";

  if (provider === "stripe") {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", { apiVersion: "2024-06-20" });
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      success_url: process.env.STRIPE_SUCCESS_URL || "http://localhost:5173/?paid=1",
      cancel_url: process.env.STRIPE_CANCEL_URL || "http://localhost:5173/?paid=0",
      metadata: { spaceId: args.spaceId, ...(args.metadata || {}) },
      line_items: [{
        quantity: 1,
        price_data: {
          currency: args.currency.toLowerCase(),
          unit_amount: Math.round(args.amount * 100),
          product_data: { name: args.productName }
        }
      }]
    });
    return { provider, checkoutUrl: session.url || "" };
  }

  return { provider, checkoutUrl: `https://checkout.example.com/session/${args.spaceId}` };
}
