// Stateless, signed tokens for paid diagnosis sessions on the Model page.
// No database: after Stripe confirms payment, /api/session issues a token that
// says "this browser may talk to the model until <expiry>". /api/chat verifies
// it. Works on Vercel's serverless runtime out of the box.
import { createHmac, timingSafeEqual } from "node:crypto";

const DEFAULT_TTL_HOURS = 24;

function secret() {
  const s =
    process.env.SESSION_SIGNING_SECRET ||
    (process.env.STRIPE_SECRET_KEY
      ? createHmac("sha256", "corpus-session").update(process.env.STRIPE_SECRET_KEY).digest("hex")
      : null);
  if (!s) throw new Error("SESSION_SIGNING_SECRET (or STRIPE_SECRET_KEY) is not set.");
  return s;
}

function b64url(input) {
  return Buffer.from(input).toString("base64url");
}

export function issueSessionToken({ checkoutSessionId, ttlHours = DEFAULT_TTL_HOURS }) {
  const payload = {
    sid: checkoutSessionId,
    iat: Date.now(),
    exp: Date.now() + ttlHours * 3600 * 1000,
  };
  const body = b64url(JSON.stringify(payload));
  const sig = createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  let expected;
  try {
    expected = createHmac("sha256", secret()).update(body).digest("base64url");
  } catch {
    return null;
  }
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}
