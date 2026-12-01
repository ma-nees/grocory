import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutView } from "@/components/dovan/checkout-view";
import { pageMetadata } from "@/lib/dovan/meta";

export const metadata: Metadata = pageMetadata(
  "Checkout",
  "Complete your Dovan demo order with a delivery address, convenient slot, and payment preference.",
);

export default function CheckoutPage() {
  return (
    <Suspense fallback={<main className="container-dovan pt-6" />}>
      <CheckoutView />
    </Suspense>
  );
}
