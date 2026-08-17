import Link from "next/link";
import Countdown from "@/components/Countdown";
import ReserveButton from "@/components/ReserveButton";
import { LAUNCH_LABEL } from "@/lib/content";
import styles from "./page.module.css";

export const metadata = {
  title: "Launch countdown",
  description: `The AI Medical Diagnostic Pod launches ${LAUNCH_LABEL}. Follow the countdown.`,
};

const MILESTONES = [
  { when: "Now", title: "Prototype & field partners", body: "Working prototype on the bench; conversations with clinics and NGOs about the first sites." },
  { when: "Q3 2026", title: "Field-ready units", body: "Production enclosure, solar system and sanitation cycle validated in heat, dust and rain." },
  { when: "Q4 2026", title: "Clinical validation", body: "Pod triage checked against clinicians' judgement across the first sites." },
  { when: LAUNCH_LABEL, title: "Launch", body: "First pods available for deployment. Early-access reservations are fulfilled first." },
];

export default function CountdownPage() {
  return (
    <div className={`wrap ${styles.page}`}>
      <div className={styles.head}>
        <span className="eyebrow">Launch</span>
        <h1>Counting down to {LAUNCH_LABEL}.</h1>
        <p className="lead">The first pods go into the field in {LAUNCH_LABEL}. Here is where we are, and where we are going.</p>
      </div>
      <Countdown />
      <ol className={styles.milestones} aria-label="Milestones">
        {MILESTONES.map((m, i) => (
          <li key={m.title} className={styles.milestone}>
            <span className={`num ${i === 0 ? "num--solid" : "num--muted"}`}>{i + 1}</span>
            <time>{m.when}</time>
            <h3>{m.title}</h3>
            <p>{m.body}</p>
          </li>
        ))}
      </ol>
      <div className={styles.cta}>
        <div>
          <span className="eyebrow">Be first</span>
          <h2 style={{ marginTop: "0.5rem", fontSize: "clamp(1.4rem, 2.4vw, 2rem)" }}>Reserve a pod in the first batch.</h2>
        </div>
        <div className="btn-row">
          <ReserveButton />
          <Link href="/contact" className="btn btn-outline">
            Talk to us
          </Link>
        </div>
      </div>
    </div>
  );
}
