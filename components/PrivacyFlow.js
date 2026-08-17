import { PRIVACY_FLOW } from "@/lib/content";
import PodPictogram from "./PodPictogram";
import StatusPill from "./StatusPill";
import styles from "./Sections.module.css";

export default function PrivacyFlow() {
  return (
    <ol className={styles.privacy} aria-label="Privacy and access, three steps">
      {PRIVACY_FLOW.map((s) => (
        <li key={s.n} className={styles.privacyStep}>
          <div className={styles.privacyText}>
            <h3>
              <span className={`num ${s.status === "occupied" ? "num--red" : ""}`}>{s.n}</span>
              {s.title}
            </h3>
            <p>{s.body}</p>
            <StatusPill status={s.status} />
          </div>
          <PodPictogram status={s.status} door={s.n === 1 ? 1 : 0} glass={s.n === 1 ? 0.3 : 1} className={styles.privacyPic} size={78} />
        </li>
      ))}
    </ol>
  );
}
