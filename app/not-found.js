import Link from "next/link";
import PodOutline from "@/components/PodOutline";

export default function NotFound() {
  return (
    <div className="wrap" style={{ paddingTop: "clamp(2rem, 6vw, 4.5rem)", paddingBottom: "clamp(3rem, 8vw, 6rem)", display: "grid", gap: "1.5rem", justifyItems: "start", maxWidth: "44rem" }}>
      <div style={{ width: "9rem" }}>
        <PodOutline status="occupied" />
      </div>
      <span className="pill pill--red">
        <i aria-hidden="true" />
        Not found
      </span>
      <h1>There’s no page here.</h1>
      <p className="lead">The pod says: go back one step and try again.</p>
      <Link href="/" className="btn btn-primary">
        Back to the start
      </Link>
    </div>
  );
}
