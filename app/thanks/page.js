import Link from "next/link";
import Icon from "@/components/Icons";

export const metadata = { title: "Thank you", robots: { index: false } };

const COPY = {
  reserve: {
    title: "Your place is reserved.",
    body: "Thank you. Your deposit holds a pod in the first production batch. We'll write to the email you gave Stripe within a few days to talk about your site, timing and what the pod needs to survive there.",
  },
  donate: {
    title: "Thank you. That goes straight into a pod.",
    body: "Your donation pays for hardware, field deployment and clinical validation. Stripe will email your receipt. If you'd like to be kept up to date, the contact page is the place.",
  },
  default: {
    title: "Thank you.",
    body: "Your payment went through. Stripe will email a receipt.",
  },
};

export default function ThanksPage({ searchParams }) {
  const kind = searchParams?.kind;
  const c = COPY[kind] || COPY.default;
  return (
    <div className="wrap" style={{ paddingTop: "clamp(2rem, 6vw, 4.5rem)", paddingBottom: "clamp(3rem, 8vw, 6rem)", maxWidth: "48rem" }}>
      <span className="pill pill--green">
        <i aria-hidden="true" />
        Payment confirmed
      </span>
      <h1 style={{ marginTop: "1rem" }}>{c.title}</h1>
      <p className="lead" style={{ marginTop: "1rem" }}>
        {c.body}
      </p>
      <div className="btn-row" style={{ marginTop: "2rem" }}>
        <Link href="/" className="btn btn-primary">
          Back to the site
        </Link>
        <Link href="/model" className="btn btn-outline">
          Talk to the model <Icon name="arrowRight" />
        </Link>
      </div>
    </div>
  );
}
