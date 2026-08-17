import { ENVIRONMENTS, DURABILITY, DESIGNED_FOR_PEOPLE, KEY_BENEFITS } from "@/lib/content";
import Icon from "./Icons";
import Photo from "./Photo";
import styles from "./Sections.module.css";

export function Environments({ photos = true }) {
  return (
    <ul className={`${styles.tiles} ${styles.tiles5}`} aria-label="Built for any environment">
      {ENVIRONMENTS.map((e) => (
        <li key={e.title} className={styles.tile}>
          <Icon name={e.icon} className={styles.tileIcon} />
          <h3>{e.title}</h3>
          {e.sub ? <span className={styles.tileSub}>{e.sub}</span> : null}
          {photos && e.photo ? <Photo name={e.photo} caption={`Pod in ${e.title.toLowerCase()} conditions`} ratio="4 / 3" className={styles.tilePhoto} /> : null}
        </li>
      ))}
    </ul>
  );
}

export function Durability() {
  return (
    <ul className={`${styles.tiles} ${styles.tiles4}`} aria-label="Durable and secure">
      {DURABILITY.map((d) => (
        <li key={d.title} className={styles.tile}>
          <Icon name={d.icon} className={styles.tileIcon} />
          <h3>{d.title}</h3>
          {d.sub ? <span className={styles.tileSub}>{d.sub}</span> : null}
        </li>
      ))}
    </ul>
  );
}

export function DesignedForPeople() {
  return (
    <ul className={`${styles.tiles} ${styles.tiles4}`} aria-label="Designed for people">
      {DESIGNED_FOR_PEOPLE.map((d) => (
        <li key={d.title} className={styles.tile}>
          <Icon name={d.icon} className={styles.tileIcon} />
          <h3>{d.title}</h3>
        </li>
      ))}
    </ul>
  );
}

export function KeyBenefits() {
  return (
    <ul className={styles.benefits} aria-label="Key benefits">
      {KEY_BENEFITS.map((b) => (
        <li key={b}>
          <Icon name="check" />
          {b}
        </li>
      ))}
    </ul>
  );
}
