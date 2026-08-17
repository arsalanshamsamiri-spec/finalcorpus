import ContactForm from "@/components/ContactForm";
import ReserveButton from "@/components/ReserveButton";
import CanceledNotice from "@/components/CanceledNotice";
import Icon from "@/components/Icons";
import styles from "./page.module.css";

export const metadata = {
  title: "Contact",
  description: "Talk to Corpus Medtech about pilots, partnerships, hardware, research or press.",
};

const REASONS = [
  { icon: "village", title: "Host an early pod", body: "Clinics, mission hospitals, NGOs and district health teams." },
  { icon: "box", title: "Build it with us", body: "Enclosures, solar and battery, medical sensors, edge compute." },
  { icon: "analytics", title: "Research", body: "Public-health researchers who want to study what the pods find." },
  { icon: "mail", title: "Press and everything else", body: "We answer everyone. It may take a few days." },
];

export default function ContactPage() {
  return (
    <div className={`wrap ${styles.layout}`}>
      <div className={styles.aside}>
        <span className="eyebrow">Contact</span>
        <h1>Tell us where a pod would help.</h1>
        <p>
          We are talking to clinics, field programmes, hardware partners, donors and researchers ahead of the November
          2026 launch. Say who you are and what you need, and a person will write back.
        </p>
        <ul className={styles.reasons} aria-label="Reasons to get in touch">
          {REASONS.map((r) => (
            <li key={r.title}>
              <Icon name={r.icon} />
              <span>
                <strong>{r.title}</strong>
                {r.body}
              </span>
            </li>
          ))}
        </ul>
        <div className={styles.reserve}>
          <span className="eyebrow">Early access</span>
          <h3>Reserve a place in the first batch</h3>
          <p className="muted">A refundable deposit holds a pod for your clinic or programme in the first production run.</p>
          <ReserveButton />
        </div>
      </div>
      <div>
        <CanceledNotice>Checkout was cancelled — nothing was charged. You can still reserve later, or just write to us below.</CanceledNotice>
        <h2 style={{ marginBottom: "1rem" }}>Write to us</h2>
        <ContactForm />
      </div>
    </div>
  );
}
