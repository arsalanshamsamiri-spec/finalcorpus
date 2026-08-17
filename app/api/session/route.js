import { NextResponse } from "next/server";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { issueSessionToken } from "@/lib/session-token";

export const runtime = "nodejs";

/**
 * After a successful diagnosis checkout, Stripe sends the browser back to
 * /model?session_id=…  The page posts that ID here; we confirm the payment
 * with Stripe and hand back a signed token that /api/chat accepts for 24 h.
 */
export async function POST(req) {
  if (!isStripeConfigured()) return NextResponse.json({ error: "Payments are not configured." }, { status: 503 });
  let body = {};
  try {
    body = await req.json();
  } catch {
    /* ignore */
  }
  const id = typeof body.session_id === "string" ? body.session_id : "";
  if (!/^cs_[A-Za-z0-9_]+$/.test(id)) return NextResponse.json({ error: "Invalid session." }, { status: 400 });
  try {
    const session = await getStripe().checkout.sessions.retrieve(id);
    if (session.payment_status !== "paid" || session.metadata?.kind !== "diagnosis") {
      return NextResponse.json({ error: "This checkout hasn't completed." }, { status: 402 });
    }
    const token = issueSessionToken({ checkoutSessionId: id });
    return NextResponse.json({ token, expiresInHours: 24 });
  } catch (err) {
    console.error("[session]", err);
    return NextResponse.json({ error: "Could not verify the payment." }, { status: 500 });
  }
}
