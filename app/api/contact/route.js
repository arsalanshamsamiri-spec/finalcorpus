import { NextResponse } from "next/server";
import { clean, validEmail, rateLimited, clientIp, forward } from "@/lib/forms";

export const runtime = "nodejs";

export async function POST(req) {
  if (rateLimited(clientIp(req))) {
    return NextResponse.json({ ok: false, error: "Too many messages from this connection. Please try again in a few minutes." }, { status: 429 });
  }
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const name = clean(body.name, 200);
  const email = clean(body.email, 200);
  const organisation = clean(body.organization || body.organisation, 200);
  const role = clean(body.role, 100);
  const message = clean(body.message, 5000);
  const website = clean(body.website, 200); // honeypot — real people never fill it

  if (website) return NextResponse.json({ ok: true }); // silently drop bots
  if (!name || !validEmail(email) || message.length < 10) {
    return NextResponse.json({ ok: false, error: "Please add your name, a valid email and a message of at least a sentence." }, { status: 400 });
  }

  const record = { name, email, organisation, role, message, receivedAt: new Date().toISOString() };
  console.log("[contact]", JSON.stringify(record));

  let forwarded = false;
  try {
    ({ forwarded } = await forward(process.env.CONTACT_FORWARD_WEBHOOK_URL, "New contact form message — Corpus Medtech", {
      Name: name,
      Email: email,
      Organisation: organisation,
      Role: role,
      Message: message,
    }));
  } catch (e) {
    console.error("[contact] forward failed", e);
  }
  return NextResponse.json({ ok: true, forwarded });
}
