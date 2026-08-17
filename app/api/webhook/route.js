import { NextResponse } from "next/server";
import { getStripe, isStripeConfigured } from "@/lib/stripe";

// Stripe needs the raw body to verify the signature, so this must run on the
// Node runtime and read the request as text.
export const runtime = "nodejs";

export async function POST(req) {
  if (!isStripeConfigured() || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Webhook not configured." }, { status: 503 });
  }
  const sig = req.headers.get("stripe-signature");
  const raw = await req.text();
  let event;
  try {
    event = getStripe().webhooks.constructEvent(raw, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("[webhook] signature verification failed", err.message);
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const s = event.data.object;
      // This is where you'd write to a database, send a receipt, or notify the
      // team. For now we log it — visible in Vercel → Logs.
      console.log("[webhook] checkout completed", JSON.stringify({ id: s.id, kind: s.metadata?.kind, amount_total: s.amount_total, currency: s.currency, email: s.customer_details?.email }));
      break;
    }
    default:
      break;
  }
  return NextResponse.json({ received: true });
}
