import { connection } from "next/server";
import { Suspense } from "react";
import { paymentMethods } from "@/lib/payments/config";
import CheckoutContent from "./Checkout";

export default async function CheckoutPage() {
  await connection();
  return (
    <Suspense fallback={<p className="py-24 text-center">Loading checkout...</p>}>
      <CheckoutContent methods={paymentMethods()} />
    </Suspense>
  );
}
