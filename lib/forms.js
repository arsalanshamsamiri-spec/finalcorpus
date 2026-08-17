// Shared helpers for the contact and careers form endpoints.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function clean(v, max = 2000) {
  if (typeof v !== "string") return "";
  return v.replace(/\r/g, "").trim().slice(0, max);
}

export function validEmail(v) {
  return EMAIL_RE.test(v);
}

// Tiny in-memory rate limit per IP (per serverless instance). Enough to blunt
// casual abuse without adding infrastructure; a real deployment can put a WAF
// or Vercel Firewall rule in front of /api/*.
const hits = new Map();
export function rateLimited(ip, { limit = 8, windowMs = 10 * 60 * 1000 } = {}) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > limit;
}

export function clientIp(req) {
  return (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
}

/** POST a JSON payload to a webhook (Slack-compatible `text` + raw fields). */
export async function forward(url, title, fields) {
  if (!url) return { forwarded: false };
  const lines = Object.entries(fields)
    .filter(([, v]) => v)
    .map(([k, v]) => `*${k}:* ${String(v).replace(/\n+/g, " ")}`);
  const body = { text: `${title}\n${lines.join("\n")}`, ...fields, title, receivedAt: new Date().toISOString() };
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { forwarded: res.ok, status: res.status };
}
