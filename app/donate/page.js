import DonateForm from "@/components/DonateForm";
import CanceledNotice from "@/components/CanceledNotice";
import Icon from "@/components/Icons";
import styles from "./page.module.css";

export const metadata = {
  title: "Donate",
  description: "Fund the next AI Medical Diagnostic Pod. One-off donations via Stripe.",
};

const USES = [
  { icon: "box", title: "Building pods", body: "Enclosure, solar and battery, sensors, edge computer. The bulk of every dollar." },
  { icon: "village", title: "Getting them into the field", body: "Shipping, setup, and the local health workers who host them." },
  { icon: "clinical", title: "Clinical validation", body: "Testing what the pod says against what clinicians would say, in real conditions." },
  { icon: "language", title: "Languages", body: "Recording and checking the voice in each of the 50+ languages a site needs." },
];

export default function DonatePage() {
  return (
    <div className={`wrap ${styles.layout}`}>
      <div className={styles.aside}>
        <span className="eyebrow">Donate</span>
        <h1>Fund a clinic where there is no clinician.</h1>
        <p>
          Corpus Medtech is a small team building the pod ahead of a November 2026 launch. Donations pay for hardware,
          field deployment and clinical validation. Nothing goes to advertising.
        </p>
        <ul className={styles.uses} aria-label="What donations pay for">
          {USES.map((u) => (
            <li key={u.title}>
              <Icon name={u.icon} />
              <strong>{u.title}</strong>
              <span>{u.body}</span>
            </li>
          ))}
        </ul>
        <p style={{ fontSize: "0.85rem", color: "var(--text-3)" }}>
          Payments are processed by Stripe. Corpus Medtech does not see or store card details. Ask us about receipts and
          larger gifts through the <a href="/contact">contact page</a>.
        </p>
      </div>
      <div className={styles.formCard}>
        <CanceledNotice>Checkout was cancelled — nothing was charged.</CanceledNotice>
        <h2>Choose an amount</h2>
        <p>One-off, in US dollars. You’ll be taken to Stripe to pay.</p>
        <DonateForm />
      </div>
    </div>
  );
}
