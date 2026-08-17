import { SPECS } from "@/lib/content";
import styles from "./Sections.module.css";

export default function SpecSheet() {
  return (
    <dl className={styles.specs}>
      {SPECS.map((s) => (
        <div key={s.label} className={styles.specRow}>
          <dt>{s.label}</dt>
          <dd>{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
