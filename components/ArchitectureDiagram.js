import { ARCHITECTURE, OPTIONAL_CONNECTIVITY } from "@/lib/content";
import Icon from "./Icons";
import styles from "./Sections.module.css";

// The core offline loop (left → right) with the optional connectivity block
// visibly separated below it, exactly the way the reference draws it.
export default function ArchitectureDiagram() {
  return (
    <div className={styles.arch}>
      <div className={styles.archLoopLabel}>Core loop · 100% offline · runs with zero signal</div>
      <ol className={styles.archRow} aria-label="Offline pipeline: sensors to edge computer to results engine to local store">
        {ARCHITECTURE.map((n) => (
          <li key={n.id} className={`${styles.archNode} ${styles.archCore}`}>
            <Icon name={n.icon} className={styles.archIcon} />
            <h3>{n.title}</h3>
            <span className={styles.archSub}>{n.sub}</span>
            <ul className={styles.archList}>
              {n.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <div className={styles.archOptional} aria-label="Optional connectivity, for maintenance only">
        <div className={styles.archOptHead}>
          <Icon name="cloudOff" className={styles.archIcon} style={{ color: "var(--text-3)" }} />
          <h3>{OPTIONAL_CONNECTIVITY.title}</h3>
          <span className={styles.archSub}>{OPTIONAL_CONNECTIVITY.sub}</span>
          <span className="pill pill--red">
            <i aria-hidden="true" />
            {OPTIONAL_CONNECTIVITY.warning}
          </span>
        </div>
        <ul className={styles.archOptItems}>
          {OPTIONAL_CONNECTIVITY.items.map((it) => (
            <li key={it.title} className={styles.archOptItem}>
              <Icon name={it.icon} />
              {it.title}
            </li>
          ))}
        </ul>
        <p className={styles.archNote}>
          Connectivity is opt-in and used only for maintenance. If a pod is offline for a year it still runs sessions
          exactly as it did on day one. Nothing about a session ever leaves the pod.
        </p>
      </div>
    </div>
  );
}
