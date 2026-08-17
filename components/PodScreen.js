import Icon from "./Icons";
import styles from "./PodScreen.module.css";

// A stylised version of the pod's own interior screen — the device-frame
// treatment used wherever the site shows what the pod says or shows.
export default function PodScreen({
  eyebrow,
  text,
  icon,
  step,
  total,
  speaking = false,
  status = "occupied",
  compact = false,
  children,
  footer,
  className = "",
  ariaLive = "polite",
}) {
  const pct = step && total ? Math.round((step / total) * 100) : null;
  return (
    <div className={`${styles.frame} ${compact ? styles.compact : ""} ${className}`}>
      <div className={styles.bezelTop}>
        <span className={`${styles.dot} ${status === "occupied" ? styles.dotRed : styles.dotGreen}`} aria-hidden="true" />
        <span className={styles.brand}>Corpus · pod screen</span>
        <span className={`${styles.speaker} ${speaking ? styles.speaking : ""}`} aria-hidden="true">
          <Icon name="speaker" className={styles.speakerIcon} />
          <i />
          <i />
          <i />
        </span>
      </div>
      <div className={styles.screen}>
        <div className={styles.head}>
          {eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : null}
          {step && total ? (
            <span className={styles.stepCount}>
              {step} <span aria-hidden="true">/</span>
              <span className="visually-hidden">of</span> {total}
            </span>
          ) : null}
        </div>
        <div className={styles.body} aria-live={ariaLive}>
          <p className={styles.say}>{text}</p>
          {icon ? (
            <span className={styles.glyph} aria-hidden="true">
              <Icon name={icon} className={styles.glyphIcon} />
            </span>
          ) : null}
        </div>
        {children ? <div className={styles.extra}>{children}</div> : null}
        {pct !== null ? (
          <div className={styles.progress} aria-hidden="true">
            <div className={styles.progressFill} style={{ width: `${pct}%` }} />
          </div>
        ) : null}
        {footer ? <div className={styles.footer}>{footer}</div> : null}
      </div>
    </div>
  );
}
