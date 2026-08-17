// One place for every product fact that appears on the site. If something in
// the pod changes, change it here and every page follows.
//
// Sources of truth: the original product infographic (form, stations,
// workflow, specs) and the brand/business brief (voice, positioning).

export const COMPANY = "Corpus Medtech";
export const PRODUCT = "AI Medical Diagnostic Pod";
export const TAGLINE = "A clinic where there is no clinician.";
export const LAUNCH_LABEL = "November 2026";
// First day of the announced launch month (used by the countdown).
export const LAUNCH_DATE_ISO = "2026-11-01T00:00:00Z";

// ---------------------------------------------------------------------------
// Positioning pillars — recurring language across the site.
// ---------------------------------------------------------------------------
export const PILLARS = [
  {
    id: "offline",
    icon: "offline",
    title: "Fully offline",
    body:
      "A fine-tuned medical model runs entirely on the on-board edge computer. Nothing is ever transmitted. It works with zero signal and keeps every patient's data inside the pod.",
  },
  {
    id: "solar",
    icon: "solar",
    title: "Solar powered",
    body:
      "One roof panel carries a full day of consultations plus overnight standby, with a battery good for 2–3 days without sun. There is no grid to fall back on, so the pod is sized to never go dark.",
  },
  {
    id: "voice",
    icon: "voice",
    title: "Voice-first, touch as an equal option",
    body:
      "You speak to it. Touch is always a second option, never a requirement. Offline speech-to-text and text-to-speech carry the whole conversation — no reading required.",
  },
  {
    id: "clinical",
    icon: "clinical",
    title: "Grounded in real clinical guidance",
    body:
      "Behaviour is built from WHO IMCI protocols, MSF field guidelines and Hesperian's “Where There Is No Doctor” — not a general-purpose chatbot.",
  },
];

// Exterior spec badges (as printed on the pod).
export const EXTERIOR_BADGES = [
  { icon: "offline", title: "100% Offline", sub: "No internet needed" },
  { icon: "solar", title: "Solar powered", sub: "Battery backup" },
  { icon: "uv", title: "Self-cleaning", sub: "UV-C + HEPA" },
  { icon: "shield", title: "Rugged & secure", sub: "Built for any climate" },
];

// ---------------------------------------------------------------------------
// Privacy & access — the 3-step exterior flow.
// ---------------------------------------------------------------------------
export const PRIVACY_FLOW = [
  {
    n: 1,
    title: "Enter",
    body: "Person steps in. Door closes automatically.",
    status: "available",
  },
  {
    n: 2,
    title: "Privacy on",
    body: "Smart glass turns opaque. Outside shows OCCUPIED, in red.",
    status: "occupied",
  },
  {
    n: 3,
    title: "Exit",
    body: "Session complete. User exits. System sanitizes before the next user.",
    status: "cleaning",
  },
];

// ---------------------------------------------------------------------------
// The seven fixed medical stations (all fixed & tamper-resistant).
// `wall` and the position hint drive the 3D hotspots + the interior map.
// ---------------------------------------------------------------------------
export const STATIONS = [
  {
    n: 1,
    id: "temp",
    short: "Forehead temp",
    name: "Forehead Temperature Scanner",
    how: "Infrared",
    action: "Place your forehead near the light.",
    features: ["Fever detection", "Non-contact", "Auto distance sensing"],
    body:
      "A non-contact infrared sensor at head height. You lean in until the light turns green; the pod reads temperature in about a second and knows the correct distance on its own.",
    wall: "left",
  },
  {
    n: 2,
    id: "bp",
    short: "Blood pressure",
    name: "Blood Pressure Station",
    how: "Auto arm cuff",
    action: "Now, place your left arm in the opening.",
    features: ["Auto inflate", "Industrial pump", "Multiple cuff sizes", "High accuracy"],
    body:
      "An automatic arm cuff in a padded opening. Sized for children through large adults, driven by an industrial pump built to inflate a hundred and fifty times a day for years.",
    wall: "left",
  },
  {
    n: 3,
    id: "spo2",
    short: "Pulse / SpO₂",
    name: "Pulse / SpO₂ Station",
    how: "Insert finger",
    action: "Insert your index finger all the way in.",
    features: ["Heart rate", "SpO₂ level", "Perfusion index", "Respiratory trend"],
    body:
      "A finger slot with a fixed pulse oximeter. It reads heart rate, blood oxygen and perfusion, and watches the trend over the length of the session rather than a single spot reading.",
    wall: "left",
  },
  {
    n: 4,
    id: "steth",
    short: "Stethoscope dock",
    name: "Digital Stethoscope Dock",
    how: "Place on chest or back",
    action: "Place the stethoscope puck on your chest…",
    features: ["Place on chest or back", "AI analyzes heart & lung sounds", "No earbuds"],
    body:
      "A tethered digital stethoscope puck that rests in a dock until you're asked to press it to your chest or back. The pod listens — there are no earbuds and nothing to interpret yourself.",
    wall: "right",
  },
  {
    n: 5,
    id: "skin",
    short: "Skin / wound camera",
    name: "Skin / Wound Camera",
    how: "Hold up to the camera",
    action: "Show the mark or wound to the camera.",
    features: ["High resolution", "Auto light control", "Detects rashes, wounds, infections"],
    body:
      "A high-resolution close-up camera with its own ring light. It photographs rashes, wounds and infections under controlled lighting so the assessment isn't at the mercy of the sun outside.",
    wall: "right",
  },
  {
    n: 6,
    id: "thermal",
    short: "Thermal camera",
    name: "Thermal Imaging Camera",
    how: "Face the camera",
    action: "Please face the camera and hold still.",
    features: ["Detects inflammation", "Heat mapping", "Fever patterns"],
    body:
      "A thermal camera that maps heat across the body. It picks up inflammation and fever patterns the forehead scanner alone can miss — a swollen joint, an infected limb, one side hotter than the other.",
    wall: "right",
  },
  {
    n: 7,
    id: "scale",
    short: "Weight scale",
    name: "Weight Scale",
    how: "Step here",
    action: "Please stand on the footprints.",
    features: ["Digital weight", "BMI calculation", "Stable platform"],
    body:
      "The floor of the pod is the scale. Two lit footprints show where to stand; weight and BMI are recorded before you've done anything else, and the same platform steadies you for every other station.",
    wall: "floor",
  },
];

// ---------------------------------------------------------------------------
// Voice-first guidance — the example flow, one step at a time.
// `icon` picks the silhouette shown next to the spoken line.
// ---------------------------------------------------------------------------
export const VOICE_FLOW = [
  { n: 1, say: "Hello. I will help you. We will go one step at a time.", icon: "person", station: null },
  { n: 2, say: "Please stand on the footprints.", icon: "footprints", station: 7 },
  { n: 3, say: "Place your forehead near the light.", icon: "forehead", station: 1 },
  { n: 4, say: "Now, place your left arm in the opening.", icon: "arm", station: 2 },
  { n: 5, say: "Insert your index finger all the way in.", icon: "finger", station: 3 },
  { n: 6, say: "Place the stethoscope puck on your chest…", icon: "chest", station: 4 },
  { n: 7, say: "You are doing great. One more step…", icon: "encourage", station: null },
];

// ---------------------------------------------------------------------------
// Smart sanitation cycle — runs automatically after each user. ~90 seconds.
// ---------------------------------------------------------------------------
export const SANITATION_CYCLE_SECONDS = 90;
export const SANITATION_CYCLE = [
  { n: 1, id: "lock", icon: "lock", title: "Door locks", body: "Secure & private", seconds: 5 },
  { n: 2, id: "uvc", icon: "uv", title: "UV-C disinfection", body: "Kills 99.9% of germs", seconds: 40 },
  { n: 3, id: "air", icon: "air", title: "Air purification", body: "HEPA filter + fresh air exchange", seconds: 25 },
  { n: 4, id: "surface", icon: "spray", title: "Surface clean", body: "Internal surfaces sanitized", seconds: 15 },
  { n: 5, id: "ready", icon: "check", title: "Ready", body: "Pod is ready for the next user", seconds: 5 },
];

// ---------------------------------------------------------------------------
// System architecture — 100% offline core loop + optional connectivity.
// ---------------------------------------------------------------------------
export const ARCHITECTURE = [
  {
    id: "sensors",
    icon: "sensors",
    title: "Sensors & devices",
    sub: "All clinical data captured",
    items: ["The seven stations", "Microphone & speaker", "Touchscreen (optional)"],
  },
  {
    id: "edge",
    icon: "chip",
    title: "Edge AI computer",
    sub: "NVIDIA Jetson Orin NX",
    items: ["AI inference", "Signal processing", "Data analysis", "Local storage"],
  },
  {
    id: "results",
    icon: "results",
    title: "Results engine",
    sub: "What the person is told",
    items: ["Health assessment", "Risk scoring", "Recommendations", "Voice output"],
  },
  {
    id: "store",
    icon: "vault",
    title: "Local data store",
    sub: "Encrypted",
    items: ["All data stays inside the pod"],
  },
];

export const OPTIONAL_CONNECTIVITY = {
  title: "Optional connectivity",
  sub: "For maintenance only",
  warning: "Not required for operation",
  items: [
    { icon: "update", title: "Software updates" },
    { icon: "alert", title: "Epidemic alerts" },
    { icon: "analytics", title: "Analytics (aggregate)" },
    { icon: "wrench", title: "Remote maintenance" },
  ],
};

// ---------------------------------------------------------------------------
// Specifications — verbatim.
// ---------------------------------------------------------------------------
export const SPECS = [
  { label: "Dimensions", value: "W 1.3 m × D 1.3 m × H 2.4 m" },
  { label: "Weight", value: "~400 kg" },
  { label: "Power", value: "Solar + battery (24 V)" },
  { label: "Battery life", value: "2–3 days (no sun)" },
  { label: "Users per day", value: "100–150+" },
  { label: "Languages", value: "50+ (customizable)" },
  { label: "Operating temp", value: "0 °C to 50 °C" },
];

// ---------------------------------------------------------------------------
// Environment & durability.
// ---------------------------------------------------------------------------
export const ENVIRONMENTS = [
  { icon: "jungle", title: "Jungle / forest", photo: "environment-jungle.jpg" },
  { icon: "desert", title: "Desert / heat", photo: "environment-desert.jpg" },
  { icon: "mountain", title: "Mountain / cold", photo: "environment-mountain.jpg" },
  { icon: "village", title: "Remote villages", photo: "environment-village.jpg" },
  { icon: "solar", title: "No power grid", sub: "Solar + battery", photo: null },
];

export const DURABILITY = [
  { icon: "drop", title: "Waterproof", sub: "IP54" },
  { icon: "shield", title: "Anti-vandal steel body" },
  { icon: "lockTight", title: "Tamper resistant" },
  { icon: "encrypt", title: "Secure data encryption" },
];

export const DESIGNED_FOR_PEOPLE = [
  { icon: "noRead", title: "No reading required" },
  { icon: "voice", title: "Simple voice instructions" },
  { icon: "pictures", title: "Pictures & lights" },
  { icon: "oneStep", title: "One step at a time" },
];

export const KEY_BENEFITS = [
  "Accessible healthcare for all",
  "Early detection saves lives",
  "Reduces travel to clinics",
  "Empowers communities",
  "Data for public health insights",
  "Scalable & sustainable",
];

// ---------------------------------------------------------------------------
// Build & setup — what the assembly animation shows. These are design targets
// for the production unit and are labelled that way wherever they appear.
// ---------------------------------------------------------------------------
export const BUILD_SUMMARY = {
  steps: 8,
  people: 2,
  hours: "about 3",
  tools: "one supplied hex key",
  ships: "one crate on a standard pallet",
};

export const BUILD_STEPS = [
  {
    n: 1,
    id: "arrive",
    title: "Arrives as one crate",
    body: "One pallet crate, standard truck or pickup. Moves with a pallet jack, or on the crate's carry handles.",
  },
  {
    n: 2,
    id: "unpack",
    title: "Unpack",
    body: "Crate sides fold down. Every part is inside, in the order you'll use it, with a picture card on top.",
  },
  {
    n: 3,
    id: "level",
    title: "Level the base",
    body: "The floor plate goes on the ground as it is. Four built-in feet twist to level it. No concrete, no digging.",
  },
  {
    n: 4,
    id: "walls",
    title: "Raise the walls",
    body: "Each wall hinges up from the base and locks at the corner with two quarter-turn latches. Two people, one wall at a time.",
  },
  {
    n: 5,
    id: "door",
    title: "Hang the door",
    body: "The door drops onto its hinge pins and closes on its own. Adjust nothing.",
  },
  {
    n: 6,
    id: "roof",
    title: "Roof and solar",
    body: "The roof cap lifts on and seats itself. Tilt the solar panel until it clicks. One cable, one plug.",
  },
  {
    n: 7,
    id: "stations",
    title: "Click in the stations",
    body: "The walls arrive pre-wired. Each of the seven station modules pushes into its bay until it clicks.",
  },
  {
    n: 8,
    id: "power",
    title: "Power on",
    body: "Press one button. The pod runs its self-test, lights the base and says it is available.",
  },
];

// ---------------------------------------------------------------------------
// Audiences and collaborators.
// ---------------------------------------------------------------------------
export const AUDIENCES = [
  "Rural and remote clinics",
  "NGOs and humanitarian field operations",
  "Hardware and manufacturing partners",
  "Individual donors",
  "Public-health researchers",
];

export const COLLABORATOR_TYPES = [
  {
    id: "clinical",
    title: "Clinicians & public-health people",
    body: "Doctors, nurses, community health workers and epidemiologists who have run care where there is no clinic — to test the questions the pod asks and the answers it gives.",
  },
  {
    id: "field",
    title: "Field & deployment partners",
    body: "NGOs, mission hospitals and district health teams who could host an early pod, and who can tell us honestly what will break.",
  },
  {
    id: "hardware",
    title: "Hardware & manufacturing",
    body: "Enclosure fabrication, solar and battery systems, medical sensor OEMs, and anyone who has shipped a rugged, unattended machine into a hard place.",
  },
  {
    id: "engineering",
    title: "Engineers",
    body: "Edge ML (quantization, on-device inference on Jetson-class hardware), offline speech, embedded Linux, and safety-critical software.",
  },
  {
    id: "other",
    title: "Something else",
    body: "Translators for the 50+ languages, industrial designers, service designers, people who write clearly. If you think you can help, say so.",
  },
];

// ---------------------------------------------------------------------------
// Real-photo placeholders. Every filename the site expects, in one list, so the
// README table and the <Photo> component can never disagree. Drop a file with
// this exact name into public/images/ and it appears on the next deploy.
// ---------------------------------------------------------------------------
export const PHOTO_MANIFEST = [
  { file: "hero-deployment.jpg", where: "Home — below the 3D hero", what: "Pod exterior in a rural context, morning light, person approaching" },
  { file: "deployment-village-01.jpg", where: "Home — impact section", what: "Pod exterior, village setting, wide" },
  { file: "deployment-village-02.jpg", where: "Home — impact section", what: "Community health worker beside the pod" },
  { file: "environment-jungle.jpg", where: "Device — environments", what: "Pod (or site) in jungle / forest conditions" },
  { file: "environment-desert.jpg", where: "Device — environments", what: "Pod (or site) in desert / heat conditions" },
  { file: "environment-mountain.jpg", where: "Device — environments", what: "Pod (or site) in mountain / cold conditions" },
  { file: "environment-village.jpg", where: "Device — environments", what: "Pod (or site) at a remote village, no grid" },
  { file: "device-enclosure.jpg", where: "Device — enclosure part", what: "Enclosure / steel body detail or fabrication" },
  { file: "device-solar-panel.jpg", where: "Device — solar part", what: "Roof solar panel, mounted or on the bench" },
  { file: "device-compute.jpg", where: "Device — compute part", what: "Edge computer bay (Jetson Orin NX carrier) or bench build" },
  { file: "device-sanitation.jpg", where: "Device — sanitation part", what: "UV-C / HEPA module detail" },
  { file: "station-temp.jpg", where: "Device — station 1", what: "Forehead temperature scanner module" },
  { file: "station-bp.jpg", where: "Device — station 2", what: "Blood pressure cuff station module" },
  { file: "station-spo2.jpg", where: "Device — station 3", what: "Pulse / SpO₂ finger station module" },
  { file: "station-steth.jpg", where: "Device — station 4", what: "Digital stethoscope puck and dock" },
  { file: "station-skin.jpg", where: "Device — station 5", what: "Skin / wound camera module" },
  { file: "station-thermal.jpg", where: "Device — station 6", what: "Thermal imaging camera module" },
  { file: "station-scale.jpg", where: "Device — station 7", what: "Floor scale with lit footprints" },
  { file: "build-crate.jpg", where: "Device — build & setup", what: "The pod crated on its pallet" },
  { file: "build-setup.jpg", where: "Device — build & setup", what: "Two people raising a wall / setting up in the field" },
  { file: "team-01.jpg", where: "Careers — work with us", what: "Team at the bench / with the prototype" },
  { file: "team-02.jpg", where: "Careers — work with us", what: "Field visit or partner conversation" },
];
