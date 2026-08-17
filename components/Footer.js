import Link from "next/link";
import Logo from "./Logo";
import StatusPill from "./StatusPill";
import { LAUNCH_LABEL, TAGLINE } from "@/lib/content";
import styles from "./Footer.module.css";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.inner}`}>
        <div className={styles.brand}>
          <div className={styles.brandRow}>
            <Logo size={30} />
            <span className={styles.name}>Corpus Medtech</span>
          </div>
          <p className={styles.tagline}>{TAGLINE}</p>
          <p className="faint">
            Solar powered · fully offline · voice-first · private. Launching {LAUNCH_LABEL}. Prototyping now.
          </p>
          <StatusPill status="available" />
        </div>

        <nav className={styles.col} aria-label="Footer — product">
          <h4>Product</h4>
          <Link href="/device">The device</Link>
          <Link href="/device#stations">Seven stations</Link>
          <Link href="/device#build">Build &amp; setup</Link>
          <Link href="/model">Talk to the model</Link>
          <Link href="/countdown">Launch countdown</Link>
        </nav>

        <nav className={styles.col} aria-label="Footer — company">
          <h4>Company</h4>
          <Link href="/#impact">Impact</Link>
          <Link href="/careers">Work with us</Link>
          <Link href="/donate">Donate</Link>
          <Link href="/contact">Contact</Link>
        </nav>

        <div className={styles.col}>
          <h4>Grounded in</h4>
          <span className="muted">WHO IMCI protocols</span>
          <span className="muted">MSF field guidelines</span>
          <span className="muted">Hesperian, “Where There Is No Doctor”</span>
        </div>
      </div>
      <div className={`wrap ${styles.legal}`}>
        <p>© {year} Corpus Medtech. Prototype stage — nothing here is a finished medical device yet.</p>
        <p>Not for clinical use. Triage guidance is not a diagnosis and does not replace emergency care.</p>
      </div>
    </footer>
  );
}
