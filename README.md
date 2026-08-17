# Corpus Medtech — AI Medical Diagnostic Pod website

The marketing site for the **AI Medical Diagnostic Pod**: a solar-powered,
fully offline, voice-first walk-in health-screening booth for places with no
doctor and no reliable internet. Launching November 2026.

Built with **Next.js 14 (App Router)**, React 18, plain CSS Modules, Stripe and
a small hand-rolled Three.js layer. Deploys to Vercel with zero configuration.

- **/** — scroll-driven 3D hero (outside → step inside → interior → privacy on),
  what it is, four pillars, the voice-first workflow stepper, privacy flow, the
  seven stations, the live impact globe (`/#impact`) and CTAs.
- **/device** — interactive 3D viewer with tappable station hotspots, the seven
  stations in full, the voice flow, the 90-second sanitation cycle, system
  architecture (with the optional-connectivity block drawn separately),
  verbatim spec sheet, environments/durability, and the build & setup 3D
  animation (`/device#build`).
- **/model** — talk to a preview of the pod's triage model by voice or text,
  one question at a time; free preview, then a Stripe-paid 24-hour session.
- **/careers** — collaborator inquiry form.
- **/contact**, **/donate**, **/countdown**, **/thanks** (Stripe return page).

---

## 1. Run it locally

```bash
npm install
cp .env.example .env.local     # optional — everything works without it
npm run dev                    # http://localhost:3000
```

Production check (this is what Vercel runs):

```bash
npm run lint
npm run build
npm start
```

Node 18.18+ is required (Vercel's default Node runtime is fine).

**Nothing in `.env` is needed for the site to build or run.** Every paid or
external feature fails safely with a plain message until its variable is set:
Stripe buttons say payments aren't switched on yet, the Model page runs a
built-in scripted flow, and form submissions are logged instead of forwarded.

---

## 2. Deploy to Vercel

1. Push this folder to a Git repository (GitHub, GitLab or Bitbucket).
2. In Vercel: **Add New → Project → Import** the repository. Framework preset
   is detected as Next.js; leave the build settings alone (`vercel.json`
   already pins the framework).
3. Add the environment variables you have (see the table below) under
   **Settings → Environment Variables**. Set `NEXT_PUBLIC_SITE_URL` to your
   real domain once you have one (it's used for Stripe's return links and
   Open Graph tags).
4. Deploy. Add real photos later just by committing them (section 5).

Every push to the production branch redeploys.

---

## 3. Environment variables

| Variable | Required? | What it does |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Recommended | Public URL of the site, e.g. `https://corpusmedtech.org`. Used to build Stripe success/cancel links and metadata. Falls back to Vercel's URL / `http://localhost:3000`. |
| `STRIPE_SECRET_KEY` | For payments | Secret key from **Stripe → Developers → API keys** (`sk_test_…` while testing, `sk_live_…` in production). Enables *Reserve early access*, *Donate* and *Buy a session*. |
| `STRIPE_PRICE_ID` | For "Reserve early access" | Price ID (`price_…`) of the early-access deposit product. |
| `STRIPE_WEBHOOK_SECRET` | For the webhook | Signing secret from **Stripe → Developers → Webhooks** for the endpoint `https://<your-domain>/api/webhook`. |
| `STRIPE_DIAGNOSIS_PRICE_ID` | Optional | Price ID for the paid Model-page session. If blank, the site charges `DIAGNOSIS_PRICE_USD` as a one-off amount (no product needed). |
| `DIAGNOSIS_PRICE_USD` | Optional (default `5`) | Price of a paid Model-page session, in USD. Also shown on the page. |
| `ANTHROPIC_API_KEY` | Optional | If set, the Model page talks to a hosted model under the pod's triage system prompt (`lib/triage.js`). If blank, the page runs the built-in scripted IMCI-style flow. |
| `MODEL_NAME` | Optional | Model ID for the hosted model (defaults to `claude-sonnet-4-6`). |
| `MODEL_FREE_TURNS` | Optional (default `6`) | How many free replies a visitor gets on the Model page before being asked to buy a session. |
| `SESSION_SIGNING_SECRET` | Optional | Long random string used to sign paid-session tokens (`openssl rand -hex 32`). If blank, a value derived from `STRIPE_SECRET_KEY` is used. |
| `CONTACT_FORWARD_WEBHOOK_URL` | Optional | Slack incoming-webhook URL (or any URL that accepts JSON) that receives every contact form submission. If blank, submissions are only written to the server logs (Vercel → Logs). |
| `CAREERS_FORWARD_WEBHOOK_URL` | Optional | Same, for the *Work with us* form. Falls back to `CONTACT_FORWARD_WEBHOOK_URL`. |

`.env.example` documents each of these with the same wording.

### Stripe, step by step

1. **API key** — Stripe Dashboard → Developers → API keys → copy the *Secret
   key* → `STRIPE_SECRET_KEY`. Use the test key first.
2. **Reserve product** — Product catalog → *+ Add product* → e.g. "Early access
   deposit", one-time price → save → open the product, copy the price's
   *API ID* (`price_…`) → `STRIPE_PRICE_ID`.
3. **Webhook** — Developers → Webhooks → *Add endpoint* →
   `https://<your-domain>/api/webhook` → select the event
   `checkout.session.completed` → save → reveal the *Signing secret* →
   `STRIPE_WEBHOOK_SECRET`. The handler (`app/api/webhook/route.js`) verifies
   the signature and logs each completed checkout; extend it there if you want
   receipts, a database or a Slack ping.
4. **Diagnosis session (optional)** — either add a second product and set
   `STRIPE_DIAGNOSIS_PRICE_ID`, or leave it blank and set `DIAGNOSIS_PRICE_USD`.
5. Test with Stripe's test card `4242 4242 4242 4242`, any future date, any CVC.
   Return pages: `/thanks?kind=reserve`, `/thanks?kind=donate`,
   `/model?session_id=…` (paid session), and `?canceled=1` variants.
6. Swap the test key for the live key when you go live.

### How the paid Model session works

There is no database. After a successful checkout, Stripe sends the browser to
`/model?session_id=cs_…`. The page posts that ID to `/api/session`, which
confirms `payment_status === "paid"` with Stripe and returns a signed,
stateless token (HMAC, 24-hour expiry — `lib/session-token.js`). The browser
sends the token with every `/api/chat` call; without a valid token, the visitor
gets `MODEL_FREE_TURNS` free replies. Tokens are kept in the tab's session
storage only.

---

## 4. Talking to the model

`/api/chat` has two modes behind one interface (`say`, `options`,
`disposition`, `done`):

- **Scripted (default, no key needed)** — `lib/triage.js` → `demoTurn()`. An
  IMCI-shaped triage flow: general danger signs first, one question at a time,
  three possible conclusions (home / clinic soon / go now), always with a
  safety net. Deliberately conservative.
- **Live model** — when `ANTHROPIC_API_KEY` is set, the turn is generated by
  the hosted model under `SYSTEM_PROMPT` in the same file (same rules, same
  voice, JSON output). If the API errors, it falls back to the scripted flow.

Both are triage guidance, not diagnosis, and the UI says so on every screen.

---

## 5. Real photos (no code changes)

The site currently uses clearly labelled placeholders — never a fake product
photo. Every placeholder shows the file name it's waiting for. Drop a file with
that exact name into `public/images/` and it appears on the next build (the
`prebuild` script regenerates `lib/image-manifest.json` automatically; the
`<Photo>` component swaps placeholder for image).

Recommended: JPEG, ~1600 px on the long side, under ~400 KB.

| File name (drop into `public/images/`) | Where it appears | What it should show |
|---|---|---|
| `hero-deployment.jpg` | Home — below the 3D hero | Pod exterior in a rural context, morning light, person approaching |
| `deployment-village-01.jpg` | Home — impact section | Pod exterior, village setting, wide |
| `deployment-village-02.jpg` | Home — impact section | Community health worker beside the pod |
| `environment-jungle.jpg` | Device — environments | Pod (or site) in jungle / forest conditions |
| `environment-desert.jpg` | Device — environments | Pod (or site) in desert / heat conditions |
| `environment-mountain.jpg` | Device — environments | Pod (or site) in mountain / cold conditions |
| `environment-village.jpg` | Device — environments | Pod (or site) at a remote village, no grid |
| `device-enclosure.jpg` | Device — enclosure part | Enclosure / steel body detail or fabrication |
| `device-solar-panel.jpg` | Device — solar part | Roof solar panel, mounted or on the bench |
| `device-compute.jpg` | Device — compute part | Edge computer bay (Jetson Orin NX carrier) or bench build |
| `device-sanitation.jpg` | Device — sanitation part | UV-C / HEPA module detail |
| `station-temp.jpg` | Device — station 1 | Forehead temperature scanner module |
| `station-bp.jpg` | Device — station 2 | Blood pressure cuff station module |
| `station-spo2.jpg` | Device — station 3 | Pulse / SpO₂ finger station module |
| `station-steth.jpg` | Device — station 4 | Digital stethoscope puck and dock |
| `station-skin.jpg` | Device — station 5 | Skin / wound camera module |
| `station-thermal.jpg` | Device — station 6 | Thermal imaging camera module |
| `station-scale.jpg` | Device — station 7 | Floor scale with lit footprints |
| `build-crate.jpg` | Device — build & setup | The pod crated on its pallet |
| `build-setup.jpg` | Device — build & setup | Two people raising a wall / setting up in the field |
| `team-01.jpg` | Careers — work with us | Team at the bench / with the prototype |
| `team-02.jpg` | Careers — work with us | Field visit or partner conversation |

The list lives in `lib/content.js` (`PHOTO_MANIFEST`) so this table and the
placeholders can never disagree.

---

## 6. Where things are

```
app/
  layout.js            fonts (bundled locally, OFL), metadata, nav + footer
  globals.css          design tokens (colour, type, spacing) + shared utilities
  page.js              home
  device/  model/  careers/  contact/  donate/  countdown/  thanks/  not-found.js
  api/
    checkout/          Stripe Checkout for reserve | donate | diagnosis
    session/           verifies a paid checkout → signed session token
    chat/              the Model page conversation (scripted or live)
    contact/  careers/ form endpoints (validate, log, optional webhook)
    webhook/           Stripe webhook (signature-verified)
components/
  PodHero + three/HeroScene      scroll-driven 3D hero
  DeviceViewer + three/DeviceScene   viewer with station hotspots
  BuildSetup + three/BuildScene  build & setup animation
  ImpactGlobe + three/GlobeScene globe + counters (one shared mock feed)
  VoiceWorkflow, PodScreen       the voice-first stepper and pod-screen frame
  PrivacyFlow, StationGrid, SanitationCycle, ArchitectureDiagram, SpecSheet,
  EnvironmentGrid, Countdown, forms, Nav, Footer, Photo, Icons, StatusPill…
lib/
  content.js           EVERY product fact and line of recurring copy — one place
  casefeed.js          the illustrative case feed behind the globe + counters
  triage.js            scripted triage flow + live-model system prompt
  stripe.js  session-token.js  forms.js  haptics.js
  three/  pod.js (procedural pod model), figure.js, utils.js
public/
  images/              drop real photos here (see section 5)
  data/land-dots.json  1° land mask for the globe (generated, ~17 KB)
  icon.svg  og.svg
scripts/generate-image-manifest.mjs
```

### Changing copy or product facts

Edit `lib/content.js`. Stations, the voice flow, the sanitation cycle,
architecture, specs, build steps, launch date, audiences and the photo list
all live there and every page reads from it.

### The impact numbers

`lib/casefeed.js` is a **simulation** — labelled as such everywhere it appears
("Illustrative preview"). It emits region-level records
`{ region, lat, lng, count, timestamp, urgent }` (region centroids only, never a
session location) and derives the three counters from one source with the
methodology written into the tooltips. When real pods report in, replace the
generator with a fetch of the aggregate feed; the globe and counters don't
change.

### Design notes

Near-black charcoal, one accent (signal green) reserved for status, active
state and the primary CTA, red only for OCCUPIED/alerts, amber for sanitizing
and "illustrative". Bricolage Grotesque for display, Inter for text, JetBrains
Mono for spec values — all bundled, no font CDN. Everything is keyboard- and
touch-friendly (44 px targets, tap-to-reveal, swipe on the stepper, pinch/drag
on the 3D scenes), respects `prefers-reduced-motion`, and degrades to a static
line drawing where WebGL is unavailable. Short haptic pulses on touch devices
(feature-detected) mark step changes, hotspot taps and confirmations.

---

Not for clinical use. This website and the pod preview provide triage guidance,
not diagnosis.
