"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

function Inner({ children }) {
  const params = useSearchParams();
  if (!params.get("canceled")) return null;
  return (
    <p className="form-status" role="status" style={{ marginBottom: "1rem" }}>
      {children || "Checkout was cancelled. Nothing was charged."}
    </p>
  );
}

// Shows a one-line note when Stripe sends someone back with ?canceled=1.
export default function CanceledNotice({ children }) {
  return (
    <Suspense fallback={null}>
      <Inner>{children}</Inner>
    </Suspense>
  );
}
