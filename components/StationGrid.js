import { STATIONS } from "@/lib/content";
import Icon from "./Icons";
import Photo from "./Photo";
import styles from "./Sections.module.css";

const ICONS = { temp: "thermometer", bp: "cuff", spo2: "finger", steth: "steth", skin: "wound", thermal: "thermal", scale: "scale" };

// The seven fixed stations. `full` (device page) adds the description +
// photo slot; the compact version (home) is a quick strip.
export default function StationGrid({ full = false, activeId = null }) {
  return (
    <ol className={`${styles.stations} ${full ? styles.stationsFull : ""}`} aria-label="The seven medical stations">
      {STATIONS.map((s) => (
        <li key={s.id} id={`station-${s.id}`} className={`${styles.station} ${activeId === s.id ? styles.stationOn : ""}`}>
          {full ? (
            <span className={styles.stationNumCol}>
              <span className="num num--solid">{s.n}</span>
            </span>
          ) : null}
          <div className={styles.stationHead}>
            {!full ? <span className="num">{s.n}</span> : null}
            <Icon name={ICONS[s.id]} className={styles.stationIcon} />
          </div>
          <div>
            <h3>{s.name}</h3>
            <span className={styles.stationHow}>{s.how}</span>
          </div>
          {full ? <p className={styles.stationBody}>{s.body}</p> : null}
          <ul className={styles.stationList}>
            {s.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          {full ? (
            <Photo name={`station-${s.id}.jpg`} caption={`${s.name} module`} ratio="16 / 8" className={styles.stationPhoto} />
          ) : null}
        </li>
      ))}
    </ol>
  );
}
