import React from "react";

export default function RefundPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="atelier-card rounded-3xl p-8 sm:p-12 space-y-6 text-sm text-[#b8afa2] leading-relaxed">
        <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
          Customer Satisfaction
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#f5efe6]">
          Returns &amp; Refund Policy
        </h1>
        <p className="text-xs text-[#7d7468]">
          Transparent Resolution Guidelines
        </p>

        <section className="space-y-3 pt-4 border-t border-white/[0.08]">
          <h2 className="font-serif text-lg font-semibold text-[#f5efe6]">1. 14-Day Unopened Return Window</h2>
          <p>
            You may return any unopened supplement product in its original packaging with the factory neck seal intact within 14 days of physical delivery for a full product refund or exchange.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-lg font-semibold text-[#f5efe6]">2. Damaged or Defective Items</h2>
          <p>
            If your package arrives with a compromised safety seal, cracked container, or incorrect variant, please photograph the parcel and notify us within 48 hours via email at <strong className="text-[#e7be82]">kragorganic@gmail.com</strong> or WhatsApp/Hotline at <strong className="text-[#e7be82]">+977 9816840755</strong>. We will arrange a free immediate replacement dispatch.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-lg font-semibold text-[#f5efe6]">3. Refund Processing Time</h2>
          <p>
            Approved refunds will be credited back via the original payment method (eSewa or Khalti balance) within 3 to 5 business days, or via direct bank transfer for Cash on Delivery orders upon parcel return inspection.
          </p>
        </section>
      </div>
    </div>
  );
}
