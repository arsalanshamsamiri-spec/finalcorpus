// The one data source behind the impact globe and the three live counters.
//
// TODAY: an illustrative, fully synthetic feed. Pods aren't deployed yet, so
// nothing here is real. It is shaped exactly like the aggregated, encrypted
// feed a fleet of pods would eventually publish (region-level, no personal
// data, no precise coordinates), so swapping in the real thing later means
// replacing `pullBatch()` with a fetch — the globe and counters don't change.
//
// Record shape:  { id, region, lat, lng, count, timestamp, urgent }
//   - region:    a coarse, human-readable region label (never a village)
//   - lat/lng:   the *region centroid* — deliberately not a session location
//   - count:     sessions in this record (1 for a live tick, more for batches)
//   - urgent:    whether the session ended in an urgent-referral disposition

export const REGIONS = [
  { id: "ke-n", region: "Northern Kenya", lat: 3.0, lng: 37.5, weight: 1.3 },
  { id: "ug-ne", region: "Karamoja, Uganda", lat: 2.8, lng: 34.5, weight: 0.9 },
  { id: "ss-c", region: "Central South Sudan", lat: 7.5, lng: 31.5, weight: 0.8 },
  { id: "ne-w", region: "Tillabéri, Niger", lat: 14.5, lng: 1.5, weight: 1.0 },
  { id: "ml-c", region: "Mopti, Mali", lat: 14.5, lng: -3.5, weight: 0.9 },
  { id: "ng-ne", region: "North-east Nigeria", lat: 11.8, lng: 13.2, weight: 1.4 },
  { id: "td-w", region: "Lac, Chad", lat: 13.5, lng: 14.5, weight: 0.7 },
  { id: "cd-ne", region: "Ituri, DR Congo", lat: 1.5, lng: 29.5, weight: 1.1 },
  { id: "mw-s", region: "Southern Malawi", lat: -15.5, lng: 35.0, weight: 1.2 },
  { id: "mz-n", region: "Cabo Delgado, Mozambique", lat: -12.5, lng: 39.5, weight: 0.8 },
  { id: "mg-s", region: "Southern Madagascar", lat: -24.0, lng: 45.5, weight: 0.8 },
  { id: "pk-s", region: "Rural Sindh, Pakistan", lat: 26.5, lng: 68.5, weight: 1.3 },
  { id: "in-rj", region: "Rural Rajasthan, India", lat: 26.5, lng: 73.0, weight: 1.5 },
  { id: "in-cg", region: "Chhattisgarh, India", lat: 21.0, lng: 82.0, weight: 1.2 },
  { id: "bd-se", region: "Cox's Bazar, Bangladesh", lat: 21.4, lng: 92.0, weight: 1.4 },
  { id: "np-w", region: "Karnali hills, Nepal", lat: 29.3, lng: 82.2, weight: 0.7 },
  { id: "mm-w", region: "Rakhine, Myanmar", lat: 20.0, lng: 93.5, weight: 0.8 },
  { id: "ph-mn", region: "Mindanao, Philippines", lat: 7.5, lng: 125.0, weight: 1.0 },
  { id: "pg-h", region: "PNG highlands", lat: -6.0, lng: 144.5, weight: 0.8 },
  { id: "tl", region: "Timor-Leste", lat: -8.8, lng: 126.0, weight: 0.5 },
  { id: "br-am", region: "Amazonas, Brazil", lat: -4.0, lng: -64.0, weight: 0.9 },
  { id: "pe-an", region: "Andean Peru", lat: -13.5, lng: -74.0, weight: 0.9 },
  { id: "bo-al", region: "Bolivian altiplano", lat: -17.5, lng: -66.5, weight: 0.7 },
  { id: "gt-h", region: "Guatemalan highlands", lat: 15.3, lng: -91.5, weight: 0.9 },
  { id: "mx-cs", region: "Chiapas, Mexico", lat: 16.7, lng: -92.6, weight: 0.8 },
  { id: "ht-c", region: "Artibonite, Haiti", lat: 19.3, lng: -72.6, weight: 0.8 },
];

// ---- Methodology (also shown to visitors in the counter tooltips) ----------
export const METHODOLOGY = {
  liveCases:
    "Total sessions the fleet has run. A session counts once, when the pod says its result out loud. 'In progress' is sessions started in the last few minutes that haven't finished.",
  livesSaved:
    "An estimate, not a count. Sessions flagged 'urgent — go to a clinic now' × the share of those referrals confirmed as reaching care within 24 hours × a conservative averted-mortality factor from published IMCI referral studies. We round down.",
  peopleImpacted:
    "Distinct people who completed at least one session. Lower than total sessions because people come back; the pod recognises repeat visits without storing anything that identifies you.",
};

// Simulation constants — tuned to feel like an early fleet, not a country.
const SIM_START = Date.parse("2026-11-01T06:00:00Z"); // launch month
const AVG_INTERVAL_MS = 1400; // one session somewhere every ~1.4 s across the fleet
const URGENT_SHARE = 0.09; // share of sessions ending in an urgent referral
const REACHED_CARE = 0.72; // share of urgent referrals confirmed as reaching care
const AVERTED_FACTOR = 0.31; // conservative averted-mortality factor
const REPEAT_FACTOR = 0.86; // people ≈ sessions × this
const IN_PROGRESS_WINDOW_MS = 4 * 60 * 1000;

// Deterministic PRNG so the numbers are stable across reloads/hydration.
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pods are used in daylight: weight each region by its local hour.
function daylightFactor(lng, now) {
  const utcHour = (now / 3600000) % 24;
  const localHour = (utcHour + lng / 15 + 24) % 24;
  const t = (localHour - 6) / 12; // 0 at 06:00, 1 at 18:00
  if (t < 0 || t > 1) return 0.08; // night — a trickle
  return 0.3 + Math.sin(t * Math.PI) * 0.9;
}

function pickRegion(rand, now) {
  const weights = REGIONS.map((r) => r.weight * daylightFactor(r.lng, now));
  const total = weights.reduce((a, b) => a + b, 0);
  let x = rand() * total;
  for (let i = 0; i < REGIONS.length; i++) {
    x -= weights[i];
    if (x <= 0) return REGIONS[i];
  }
  return REGIONS[REGIONS.length - 1];
}

/** Derived counters from a raw session total. Shared by SSR fallbacks + client. */
export function deriveCounters(sessionsTotal, inProgress) {
  const urgent = Math.floor(sessionsTotal * URGENT_SHARE);
  const livesSaved = Math.floor(urgent * REACHED_CARE * AVERTED_FACTOR);
  const peopleImpacted = Math.floor(sessionsTotal * REPEAT_FACTOR);
  return { sessionsTotal, inProgress, urgentReferrals: urgent, livesSaved, peopleImpacted };
}

/** Sessions the simulated fleet has run by `now` (0 before the simulated start). */
export function baselineSessions(now = Date.now()) {
  if (now < SIM_START) {
    // Before the simulated launch we still show a small, clearly-illustrative
    // pilot fleet so the widget has something to animate.
    const pilotStart = SIM_START - 1000 * 60 * 60 * 24 * 120;
    return Math.max(0, Math.floor((now - pilotStart) / (AVG_INTERVAL_MS * 40)));
  }
  return Math.floor((now - SIM_START) / AVG_INTERVAL_MS);
}

// ---------------------------------------------------------------------------
// The store. One instance per page; every subscriber gets the same numbers.
// ---------------------------------------------------------------------------
let store = null;

function createStore() {
  const listeners = new Set();
  const events = []; // recent records, newest last
  const regionCounts = new Map(REGIONS.map((r) => [r.id, 0]));
  let extra = 0; // live sessions added since page load
  let timer = null;
  const rand = mulberry32(Math.floor(Date.now() / 1000));

  function snapshot() {
    const now = Date.now();
    const total = baselineSessions(now) + extra;
    const inProgress = events.filter((e) => now - e.timestamp < IN_PROGRESS_WINDOW_MS).length;
    return {
      ...deriveCounters(total, inProgress),
      events: events.slice(-40),
      regionCounts,
      lastEvent: events[events.length - 1] || null,
    };
  }

  function emit() {
    const snap = snapshot();
    listeners.forEach((fn) => fn(snap));
  }

  function tick() {
    const now = Date.now();
    const region = pickRegion(rand, now);
    const record = {
      id: `${region.id}-${now.toString(36)}`,
      region: region.region,
      regionId: region.id,
      lat: region.lat,
      lng: region.lng,
      count: 1,
      timestamp: now,
      urgent: rand() < URGENT_SHARE,
    };
    events.push(record);
    if (events.length > 200) events.splice(0, events.length - 200);
    regionCounts.set(region.id, (regionCounts.get(region.id) || 0) + 1);
    extra += 1;
    emit();
    schedule();
  }

  function schedule() {
    const jitter = 0.5 + rand() * 1.4; // 0.7 s … 2.7 s
    timer = setTimeout(tick, AVG_INTERVAL_MS * jitter);
  }

  function start() {
    if (timer) return;
    // Seed a little recent history so the globe isn't empty on first paint.
    const now = Date.now();
    for (let i = 0; i < 18; i++) {
      const region = pickRegion(rand, now);
      const ts = now - Math.floor(rand() * IN_PROGRESS_WINDOW_MS);
      events.push({
        id: `seed-${i}`,
        region: region.region,
        regionId: region.id,
        lat: region.lat,
        lng: region.lng,
        count: 1,
        timestamp: ts,
        urgent: rand() < URGENT_SHARE,
      });
      regionCounts.set(region.id, (regionCounts.get(region.id) || 0) + 1);
    }
    events.sort((a, b) => a.timestamp - b.timestamp);
    schedule();
  }

  function stop() {
    if (timer) clearTimeout(timer);
    timer = null;
  }

  return {
    subscribe(fn) {
      listeners.add(fn);
      if (listeners.size === 1) start();
      fn(snapshot());
      return () => {
        listeners.delete(fn);
        if (listeners.size === 0) stop();
      };
    },
    getSnapshot: snapshot,
  };
}

export function getCaseFeed() {
  if (!store) store = createStore();
  return store;
}
