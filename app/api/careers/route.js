import { NextResponse } from "next/server";
import { clean, validEmail, rateLimited, clientIp, forward } from "@/lib/forms";
import { COLLABORATOR_TYPES } from "@/lib/content";

export const runtime = "nodejs";

export async function POST(req) {
  if (rateLimited(clientIp(req))) {
    return NextResponse.json({ ok: false, error: "Too many submissions from this connection. Please try again in a few minutes." }, { status: 429 });
  }
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const name = clean(body.name, 200);
  const email = clean(body.email, 200);
  const type = clean(body.type, 40);
  const link = clean(body.link, 400);
  const organization = clean(body.organization || body.organisation, 200);
  const proposal = clean(body.proposal, 6000);
  const website = clean(body.website, 200); // honeypot
  if (website) return NextResponse.json({ ok: true });

  const typeDef = COLLABORATOR_TYPES.find((t) => t.id === type);
  if (!name || !validEmail(email) || !typeDef || proposal.length < 20) {
    return NextResponse.json({ ok: false, error: "Please add your name, a valid email, how you'd like to collaborate, and a few sentences about what you'd bring." }, { status: 400 });
  }
  const record = { name, email, type, link, organization, proposal, receivedAt: new Date().toISOString() };
  console.log("[careers]", JSON.stringify(record));

  let forwarded = false;
  try {
    ({ forwarded } = await forward(process.env.CAREERS_FORWARD_WEBHOOK_URL || process.env.CONTACT_FORWARD_WEBHOOK_URL, "New collaborator inquiry — Corpus Medtech", {
      Name: name,
      Email: email,
      "Collaboration type": typeDef.title,
      Organisation: organization,
      Link: link,
      Proposal: proposal,
    }));
  } catch (e) {
    console.error("[careers] forward failed", e);
  }
  return NextResponse.json({ ok: true, forwarded });
}
