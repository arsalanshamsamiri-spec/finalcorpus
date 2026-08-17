import { NextResponse } from "next/server";
import { getStripe, getSiteUrl, isStripeConfigured } from "@/lib/stripe";

export const runtime = "nodejs";

const NOT_READY = "Payments aren't switched on for this deployment yet. Add STRIPE_SECRET_KEY (and STRIPE_PRICE_ID) in the project's environment variables.";

function safeReturnPath(p, fallback) {
  return typeof p === "string" && /^\/[a-z0-9\-/]*$/i.test(p) ? p : fallback;
}

/**
 * One checkout endpoint for the three things people can pay for:
 *   { kind: "reserve" }                 → early-access deposit (STRIPE_PRICE_ID)
 *   { kind: "donate", amount: 25 }      → one-off donation, USD 1–10,000
 *   { kind: "diagnosis" }               → paid session on the Model page
 * Returns { url } to redirect the browser to Stripe Checkout.
 */
export async function POST(req) {
  if (!isStripeConfigured()) return NextResponse.json({ error: NOT_READY }, { status: 503 });
  let body = {};
  try {
    body = await req.json();
  } catch {
    /* empty body is fine */
  }
  const kind = body.kind || "reserve";
  const site = getSiteUrl();
  const stripe = getStripe();

  try {
    let params;
    if (kind === "reserve") {
      if (!process.env.STRIPE_PRICE_ID) return NextResponse.json({ error: NOT_READY }, { status: 503 });
      params = {
        mode: "payment",
        line_items: [{ price: process.env.STRIPE_PRICE_ID, quantity: 1 }],
        success_url: `${site}/thanks?kind=reserve&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${site}${safeReturnPath(body.returnTo, "/")}?canceled=1`,
        metadata: { kind: "reserve" },
        allow_promotion_codes: true,
      };
    } else if (kind === "donate") {
      const amount = Number(body.amount);
      if (!Number.isFinite(amount) || amount < 1 || amount > 10000) {
        return NextResponse.json({ error: "Please choose an amount between $1 and $10,000." }, { status: 400 });
      }
      params = {
        mode: "payment",
        submit_type: "donate",
        line_items: [
          {
            price_data: {
              currency: "usd",
              unit_amount: Math.round(amount * 100),
              product_data: { name: "Donation — Corpus Medtech", description: "Supports building and deploying AI Medical Diagnostic Pods." },
            },
            quantity: 1,
          },
        ],
        success_url: `${site}/thanks?kind=donate&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${site}/donate?canceled=1`,
        metadata: { kind: "donate", amount: String(amount) },
      };
    } else if (kind === "diagnosis") {
      const price = process.env.STRIPE_DIAGNOSIS_PRICE_ID;
      const usd = Number(process.env.DIAGNOSIS_PRICE_USD || 5);
      params = {
        mode: "payment",
        line_items: [
          price
            ? { price, quantity: 1 }
            : {
                price_data: {
                  currency: "usd",
                  unit_amount: Math.round(usd * 100),
                  product_data: { name: "Diagnosis session — Corpus Medtech", description: "24 hours of unlimited conversation with the pod's triage model, in your browser." },
                },
                quantity: 1,
              },
        ],
        success_url: `${site}/model?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${site}/model?canceled=1`,
        metadata: { kind: "diagnosis" },
      };
    } else {
      return NextResponse.json({ error: "Unknown checkout kind." }, { status: 400 });
    }
    const session = await stripe.checkout.sessions.create(params);
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[checkout]", err);
    return NextResponse.json({ error: "Could not start checkout. Please try again in a moment." }, { status: 500 });
  }
}
