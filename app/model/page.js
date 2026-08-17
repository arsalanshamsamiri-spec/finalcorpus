import ModelChat from "@/components/ModelChat";
import Icon from "@/components/Icons";
import styles from "./page.module.css";

export const metadata = {
  title: "Talk to the model",
  description:
    "Talk to a preview of the triage model that runs inside the pod: one question at a time, by voice or text, grounded in WHO IMCI, MSF and Hesperian guidance.",
};

const FACTS = [
  { icon: "voice", title: "One question at a time", body: "Answer by voice, tap a quick reply, or type. The pod never asks two things at once." },
  { icon: "clinical", title: "Three possible answers", body: "Care at home, see a clinic soon, or go now. When in doubt it sends you to a clinic." },
  { icon: "offline", title: "Same rules as the pod", body: "In the field this runs on the edge computer inside the pod, with no internet at all." },
  { icon: "lock", title: "Nothing is stored", body: "This preview keeps the conversation in your browser only. Refresh and it's gone." },
];

export default function ModelPage() {
  const price = Number(process.env.DIAGNOSIS_PRICE_USD || 5);
  const priceLabel = `$${price % 1 === 0 ? price : price.toFixed(2)}`;
  return (
    <div className={`wrap ${styles.layout}`}>
      <div className={styles.chatCol}>
        <ModelChat priceLabel={priceLabel} />
      </div>
      <aside className={styles.side}>
        <span className="eyebrow">Model</span>
        <h1>Talk to the pod’s model.</h1>
        <p>
          This is a preview of the triage conversation the pod has with each person who steps inside. It asks the danger
          questions first, then one question at a time, and finishes with what to do now.
        </p>
        <ul className={styles.facts}>
          {FACTS.map((f) => (
            <li key={f.title}>
              <Icon name={f.icon} />
              <strong>{f.title}</strong>
              <span>{f.body}</span>
            </li>
          ))}
        </ul>
        <div className={styles.price}>
          <span className="eyebrow">Buy a session</span>
          <strong>{priceLabel} · 24 hours</strong>
          <span>
            After the free preview, a paid session unlocks unlimited conversation for a day. Every session funds a pod
            in the field. Handled by Stripe; no account needed.
          </span>
        </div>
        <p style={{ fontSize: "0.82rem", color: "var(--text-3)" }}>
          Not for clinical use. This is triage guidance, not a diagnosis, and it can be wrong. If someone is in danger,
          get help now.
        </p>
      </aside>
    </div>
  );
}
