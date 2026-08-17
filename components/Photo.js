import manifest from "@/lib/image-manifest.json";
import Icon from "./Icons";
import styles from "./Photo.module.css";

// Real-photo slot. If a file with this exact name exists in public/images/
// (checked at build time via lib/image-manifest.json), it renders the photo.
// Otherwise it renders a clearly labelled placeholder that says which file
// to add and what should be in it — never a silent grey box.
export default function Photo({ name, alt, caption, ratio = "16 / 10", className = "", sizes, priority }) {
  const exists = manifest.includes(name);
  if (exists) {
    return (
      <figure className={`${styles.figure} ${className}`} style={{ aspectRatio: ratio }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/images/${name}`} alt={alt || caption || ""} loading={priority ? "eager" : "lazy"} decoding="async" sizes={sizes} />
        {caption ? <figcaption className={styles.caption}>{caption}</figcaption> : null}
      </figure>
    );
  }
  return (
    <div className={`${styles.placeholder} ${className}`} style={{ aspectRatio: ratio }} role="img" aria-label={`Placeholder for a photo: ${caption || name}`}>
      <div className={styles.inner}>
        <Icon name="camera" className={styles.icon} />
        <span className={styles.file}>{name}</span>
        {caption ? <span className={styles.what}>{caption}</span> : null}
        <span className={styles.hint}>Real photo — drop into public/images/</span>
      </div>
    </div>
  );
}
