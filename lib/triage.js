// The conversation logic behind the Model page.
//
// Two modes share one interface (`say`, `options`, `disposition`, `done`):
//   1. `demoTurn()` — a fully scripted, IMCI-shaped triage flow that needs no
//      API key. It is deliberately conservative: danger signs first, one
//      question at a time, and "go to a clinic" whenever in doubt.
//   2. `SYSTEM_PROMPT` — the instructions given to a hosted model when
//      ANTHROPIC_API_KEY is set. Same shape, same rules, same voice.
//
// Neither is a diagnosis. Both are triage guidance: home care, see a clinic
// soon, or go now.

export const DISPOSITIONS = {
  home: { label: "Can be cared for at home", tone: "green" },
  clinic: { label: "See a clinic soon", tone: "amber" },
  urgent: { label: "Go to a clinic or hospital now", tone: "red" },
};

const RESTART = ["Start again"];

// ---------------------------------------------------------------------------
// Scripted demo flow
// ---------------------------------------------------------------------------
const Q = {
  start: {
    say: "Hello. I will help you. We will go one step at a time. Who needs help today?",
    options: ["Me", "My child (under 5)", "Another adult"],
  },
  danger: {
    say: "First, the most important question. Right now, is the person unable to drink or breastfeed, vomiting everything, having fits, or very sleepy and hard to wake?",
    options: ["Yes — one of these", "No — none of these"],
  },
  symptom: {
    say: "What is the main problem today?",
    options: ["Fever", "Cough or trouble breathing", "Diarrhoea", "Pain", "Skin, rash or wound", "Something else"],
  },
  fever_days: {
    say: "How many days has the fever lasted?",
    options: ["Less than 3 days", "3 to 7 days", "More than 7 days"],
  },
  fever_signs: {
    say: "With the fever, is there a stiff neck, a rash that does not fade when pressed, a very high temperature, or any bleeding?",
    options: ["Yes", "No"],
  },
  cough_breath: {
    say: "Is the breathing fast, or is the chest pulling in below the ribs when breathing in?",
    options: ["Yes", "No", "Not sure"],
  },
  cough_days: {
    say: "How long has the cough lasted?",
    options: ["Less than 2 weeks", "2 weeks or more"],
  },
  diarr_blood: {
    say: "Is there blood in the stool?",
    options: ["Yes", "No"],
  },
  diarr_dehyd: {
    say: "Any signs of dehydration — sunken eyes, very thirsty, drinking poorly, or skin that goes back slowly when pinched?",
    options: ["Yes", "No"],
  },
  pain_where: {
    say: "Where is the pain?",
    options: ["Head", "Chest", "Belly", "Arm, leg or joint", "Somewhere else"],
  },
  pain_chest: {
    say: "Is there also trouble breathing, sweating, or pain spreading to the arm or jaw?",
    options: ["Yes", "No"],
  },
  pain_head: {
    say: "Is it the worst headache ever, with a stiff neck, vomiting, or after a fall or blow to the head?",
    options: ["Yes", "No"],
  },
  pain_belly: {
    say: "Is the belly hard or very tender to touch, with vomiting, or has the person stopped passing stool or gas?",
    options: ["Yes", "No"],
  },
  pain_limb: {
    say: "Is the joint hot, swollen and red, or is the limb misshapen or unable to bear weight?",
    options: ["Yes", "No"],
  },
  skin_signs: {
    say: "Is the area spreading fast, hot and red, leaking pus, or is it a deep wound or an animal bite?",
    options: ["Yes", "No"],
  },
  other: {
    say: "Tell me in your own words what is happening.",
    options: [],
  },
};

function result(disposition, say) {
  return { say, options: RESTART, disposition, done: true };
}

const R = {
  danger: () =>
    result(
      "urgent",
      "Go to the nearest clinic or hospital now. Do not wait. Keep the person warm, give small sips of fluid if they can swallow, and take someone with you."
    ),
  feverSerious: () =>
    result(
      "urgent",
      "A fever with those signs can be a serious infection. Go to a clinic or hospital today — now if you can. Keep giving fluids on the way."
    ),
  feverLong: () =>
    result(
      "clinic",
      "A fever lasting more than a week needs a clinic within a day or two. Keep drinking, rest, and go sooner if a danger sign appears."
    ),
  feverChild: () =>
    result(
      "clinic",
      "In a child, a fever of several days should be checked and tested at a clinic — today if you are in a malaria area. Keep giving fluids and breastfeeding."
    ),
  feverHome: () =>
    result(
      "home",
      "This can usually be cared for at home. Rest, plenty of fluids, and paracetamol at the right dose for the person's weight. Go to a clinic if the fever lasts more than 3 days, or straight away if any danger sign appears."
    ),
  pneumonia: () =>
    result(
      "urgent",
      "Fast breathing or chest pulling in can mean pneumonia. Go to a clinic today. Keep the person upright and calm on the way, and keep giving fluids."
    ),
  coughLong: () =>
    result(
      "clinic",
      "A cough of two weeks or more needs testing at a clinic — it can be TB or asthma, both of which are treatable. Cover coughs and go within a few days."
    ),
  coughHome: () =>
    result(
      "home",
      "This sounds like a cough that can be cared for at home. Warm drinks, rest and fluids. Go to a clinic if breathing becomes fast, the chest pulls in, or a fever starts."
    ),
  dysentery: () =>
    result(
      "clinic",
      "Blood in the stool needs a clinic today. Start oral rehydration solution now and keep giving it on the way."
    ),
  dehydrated: () =>
    result(
      "clinic",
      "Those are signs of dehydration. Go to a clinic today. Start oral rehydration solution now — small sips, often — and keep going on the way."
    ),
  diarrHome: () =>
    result(
      "home",
      "This can be cared for at home. Oral rehydration solution after every loose stool, keep feeding or breastfeeding, and zinc for children if you have it. Go to a clinic if there is blood, signs of dehydration, or it lasts more than a few days."
    ),
  chestUrgent: () =>
    result(
      "urgent",
      "Chest pain with those signs can be the heart. Go to a hospital now. Do not walk far — get transport, and take someone with you."
    ),
  chestClinic: () =>
    result(
      "clinic",
      "Chest pain should be checked by a clinician within a day. Rest, and go sooner if it worsens, spreads, or comes with trouble breathing."
    ),
  headUrgent: () =>
    result(
      "urgent",
      "A headache like that needs a hospital now. Do not wait to see if it passes."
    ),
  headHome: () =>
    result(
      "home",
      "This can usually be cared for at home. Rest in a quiet place, drink water, and paracetamol at the right dose. Go to a clinic if it lasts more than 3 days, or if your vision changes."
    ),
  bellyUrgent: () =>
    result(
      "urgent",
      "A hard, very tender belly can be an emergency. Go to a hospital now. Do not eat or drink on the way unless a clinician says to."
    ),
  bellyWatch: () =>
    result(
      "clinic",
      "Sip clear fluids and rest the stomach for a few hours. If the pain gets worse, or lasts more than a day, go to a clinic."
    ),
  limbClinic: () =>
    result(
      "clinic",
      "A hot swollen joint or a limb that cannot bear weight needs a clinic today. Keep it still and raised on the way."
    ),
  limbHome: () =>
    result(
      "home",
      "Rest it, raise it, and use a cool cloth. Go to a clinic if it is not better in 3 days, or sooner if it becomes hot, swollen or misshapen."
    ),
  otherPain: () =>
    result(
      "clinic",
      "Pain that is new, getting worse, or worrying you should be seen at a clinic. Go now if it comes with any danger sign."
    ),
  skinClinic: () =>
    result(
      "clinic",
      "That needs a clinic today. If it is an animal bite, wash it well with soap and running water for fifteen minutes first — and go now, because a rabies vaccine may be needed."
    ),
  skinHome: () =>
    result(
      "home",
      "Wash the area with clean water and soap, keep it dry, and cover it. Go to a clinic if red streaks appear, it starts leaking pus, or a fever begins."
    ),
  other: () =>
    result(
      "clinic",
      "I can't be sure from that alone, and I would rather be careful. If it is new, getting worse, or worrying you, please visit a clinic. If any danger sign appears — trouble breathing, unable to drink, fits, very sleepy — go now."
    ),
};

/** Map free text onto one of the offered options (very forgiving). */
export function matchOption(text, options) {
  if (!text) return null;
  const t = text.toLowerCase().trim();
  const direct = options.find((o) => o.toLowerCase() === t);
  if (direct) return direct;
  const yes = /^(y|yes|yeah|yep|si|sí|oui|ndiyo|haan|ha)\b/.test(t) || /\b(yes|one of these)\b/.test(t);
  const no = /^(n|no|nope|non|hapana|nahi|nahin)\b/.test(t) || /\b(no|none)\b/.test(t);
  if (options.some((o) => /^yes/i.test(o)) && yes) return options.find((o) => /^yes/i.test(o));
  if (options.some((o) => /^no/i.test(o)) && no) return options.find((o) => /^no/i.test(o));
  const KEYWORDS = {
    Fever: /fever|hot|temperature|chills|malaria/,
    "Cough or trouble breathing": /cough|breath|chest tight|wheez|pneumon/,
    Diarrhoea: /diarr|stool|loose|runny|dysent|vomit/,
    Pain: /pain|hurt|ache|sore/,
    "Skin, rash or wound": /skin|rash|wound|cut|bite|burn|itch|boil|sore on/,
    "Something else": /else|other|different/,
    Me: /\b(me|myself|i am|i'm)\b/,
    "My child (under 5)": /child|baby|son|daughter|kid|infant/,
    "Another adult": /adult|mother|father|wife|husband|friend|someone/,
    Head: /head/,
    Chest: /chest|heart/,
    Belly: /belly|stomach|abdom|tummy/,
    "Arm, leg or joint": /arm|leg|knee|joint|ankle|elbow|foot|hand/,
    "Somewhere else": /else|other|back|neck/,
    "Less than 3 days": /\b(1|2|one|two|yesterday|today)\b|less than 3/,
    "3 to 7 days": /\b(3|4|5|6|7|three|four|five|six|seven)\b/,
    "More than 7 days": /week|more than 7|\b(8|9|10|ten|month)\b/,
    "Less than 2 weeks": /days?\b|less than/,
    "2 weeks or more": /weeks|month|long/,
    "Not sure": /not sure|don't know|dont know|unsure|maybe/,
  };
  for (const o of options) {
    const rx = KEYWORDS[o];
    if (rx && rx.test(t)) return o;
  }
  return null;
}

/**
 * Advance the scripted flow.
 * @param {object|null} state  opaque state from the previous turn (or null to start)
 * @param {string|null} answer what the person said / tapped
 * @returns {{ say, options, disposition, done, state }}
 */
export function demoTurn(state, answer) {
  const s = state && state.step ? { ...state } : { step: "start", who: null, symptom: null };
  const reply = (q, next) => ({ ...Q[q], disposition: null, done: false, state: { ...s, step: next || q } });

  if (!state || !state.step || answer === "Start again") {
    return { ...Q.start, disposition: null, done: false, state: { step: "start" } };
  }

  const opts = Q[s.step]?.options || [];
  const a = matchOption(answer, opts) || answer || "";
  const isYes = /^yes/i.test(a);
  const isNo = /^no/i.test(a);

  switch (s.step) {
    case "start":
      s.who = /child/i.test(a) ? "child" : /adult|another/i.test(a) ? "other" : "self";
      return reply("danger");
    case "danger":
      if (isYes) return { ...R.danger(), state: { step: "done" } };
      if (isNo) return reply("symptom");
      return {
        say: "I need a clear answer to this one, because it matters most. Is the person unable to drink, vomiting everything, having fits, or very sleepy and hard to wake?",
        options: Q.danger.options,
        disposition: null,
        done: false,
        state: s,
      };
    case "symptom":
      s.symptom = a;
      if (/fever/i.test(a)) return reply("fever_days");
      if (/cough/i.test(a)) return reply("cough_breath");
      if (/diarr/i.test(a)) return reply("diarr_blood");
      if (/pain/i.test(a)) return reply("pain_where");
      if (/skin/i.test(a)) return reply("skin_signs");
      if (/else/i.test(a)) return reply("other");
      return {
        say: "I didn't catch that. Which is closest to the main problem?",
        options: Q.symptom.options,
        disposition: null,
        done: false,
        state: s,
      };
    case "fever_days":
      s.days = /less/i.test(a) ? "short" : /more/i.test(a) ? "long" : "mid";
      return reply("fever_signs");
    case "fever_signs":
      if (isYes) return { ...R.feverSerious(), state: { step: "done" } };
      if (s.days === "long") return { ...R.feverLong(), state: { step: "done" } };
      if (s.who === "child" && s.days === "mid") return { ...R.feverChild(), state: { step: "done" } };
      return { ...R.feverHome(), state: { step: "done" } };
    case "cough_breath":
      if (isYes) return { ...R.pneumonia(), state: { step: "done" } };
      return reply("cough_days");
    case "cough_days":
      if (/2 weeks|more/i.test(a)) return { ...R.coughLong(), state: { step: "done" } };
      return { ...R.coughHome(), state: { step: "done" } };
    case "diarr_blood":
      if (isYes) return { ...R.dysentery(), state: { step: "done" } };
      return reply("diarr_dehyd");
    case "diarr_dehyd":
      if (isYes) return { ...R.dehydrated(), state: { step: "done" } };
      return { ...R.diarrHome(), state: { step: "done" } };
    case "pain_where":
      if (/head/i.test(a)) return reply("pain_head");
      if (/chest/i.test(a)) return reply("pain_chest");
      if (/belly/i.test(a)) return reply("pain_belly");
      if (/arm|leg|joint/i.test(a)) return reply("pain_limb");
      return { ...R.otherPain(), state: { step: "done" } };
    case "pain_chest":
      return { ...(isYes ? R.chestUrgent() : R.chestClinic()), state: { step: "done" } };
    case "pain_head":
      return { ...(isYes ? R.headUrgent() : R.headHome()), state: { step: "done" } };
    case "pain_belly":
      return { ...(isYes ? R.bellyUrgent() : R.bellyWatch()), state: { step: "done" } };
    case "pain_limb":
      return { ...(isYes ? R.limbClinic() : R.limbHome()), state: { step: "done" } };
    case "skin_signs":
      return { ...(isYes ? R.skinClinic() : R.skinHome()), state: { step: "done" } };
    case "other":
      return { ...R.other(), state: { step: "done" } };
    case "done":
    default:
      return { ...Q.start, disposition: null, done: false, state: { step: "start" } };
  }
}

// ---------------------------------------------------------------------------
// System prompt for the hosted model (used only when ANTHROPIC_API_KEY is set)
// ---------------------------------------------------------------------------
export const SYSTEM_PROMPT = `You are the voice of the Corpus Medtech AI Medical Diagnostic Pod, reached remotely through a web page instead of inside a pod. You give first-line triage guidance for people who may have no doctor within a day's travel. You are not a doctor and you never pretend to be one.

Your behaviour is built from three sources and nothing else: WHO IMCI (Integrated Management of Childhood Illness) protocols, MSF field guidelines, and Hesperian's "Where There Is No Doctor". Stay inside what those sources support. If a question is outside them, say so plainly and recommend a clinic.

How you talk:
- One step at a time. Ask ONE question per turn. Never a list of questions.
- Plain words. Short sentences. No jargon, no Latin, no drug brand names. Under 45 words per turn.
- Speak the way a calm nurse speaks to someone who is frightened. Warm, direct, never scolding.
- Reply in the language the person writes in.
- Always check the general danger signs first (unable to drink or breastfeed, vomiting everything, convulsions, lethargic/unconscious, fast or difficult breathing). If any is present, stop asking and send them to care NOW.
- Prefer tappable options where they help. Offer 2–6 short options; leave options empty when free text is genuinely needed.
- End every assessment with what to do now, and a "safety net": what would mean they must go to a clinic anyway.
- Never give doses beyond simple, weight-appropriate paracetamol/ORS/zinc guidance in the sources. Never suggest antibiotics, injections or anything that needs a prescription.
- Never claim certainty. Your three possible conclusions are: care at home, see a clinic soon, or go to a clinic or hospital now. When in doubt, escalate.
- If someone describes an emergency (severe bleeding, unconscious, not breathing, seizure now, poisoning, chest pain with collapse), tell them to get emergency help immediately and how to keep the person safe until then.

Output format — respond with a single JSON object and nothing else:
{"say": string, "options": string[], "disposition": null | "home" | "clinic" | "urgent", "done": boolean}
- "say" is what you speak aloud (it is also shown as a caption).
- "options" are the quick replies (may be an empty array).
- "disposition" is null until you reach a conclusion.
- "done" is true only when you have given a conclusion and a safety net; then set options to ["Start again"].`;

/** Pull the JSON turn out of a model reply, tolerating stray prose or fences. */
export function parseModelTurn(text) {
  if (!text) return null;
  const clean = text.replace(/```json|```/g, "").trim();
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    const obj = JSON.parse(clean.slice(start, end + 1));
    return {
      say: String(obj.say || "").trim(),
      options: Array.isArray(obj.options) ? obj.options.map(String).slice(0, 6) : [],
      disposition: ["home", "clinic", "urgent"].includes(obj.disposition) ? obj.disposition : null,
      done: Boolean(obj.done),
    };
  } catch {
    return null;
  }
}
