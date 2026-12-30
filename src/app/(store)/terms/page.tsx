import React from "react";

export default function TermsOfServicePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="atelier-card rounded-3xl p-8 sm:p-12 space-y-6 text-sm text-[#b8afa2] leading-relaxed">
        <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
          Terms &amp; Disclaimers
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#f5efe6]">
          Terms of Service
        </h1>
        <p className="text-xs text-[#7d7468]">
          Effective Date: October 2026
        </p>

        <section className="space-y-3 pt-4 border-t border-white/[0.08]">
          <h2 className="font-serif text-lg font-semibold text-[#f5efe6]">1. Store Platform Purpose</h2>
          <p>
            Krag Organic provides nutritional sports supplements, grass-fed proteins, and wellness formulations. All products are intended solely for athletic training and dietary support.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-lg font-semibold text-[#f5efe6]">2. Medical &amp; Health Disclaimer</h2>
          <p>
            Content on this website is for informational and educational purposes only. Products sold here are not intended to diagnose, treat, cure, or prevent any disease. Always consult a qualified medical physician or registered sports dietitian before beginning any new supplementation protocol, particularly if you are pregnant, nursing, or have a pre-existing medical condition.
          </p>
          <p className="text-xs text-[#7d7468] italic">
            Nutritional information is provisional. Check the product label for ingredients and allergen information.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-lg font-semibold text-[#f5efe6]">3. Order Acceptance &amp; Pricing</h2>
          <p>
            Prices are listed in Nepalese Rupees (NPR). Krag Organic reserves the right to decline or cancel orders resulting from inadvertent typographical errors or inventory stock discrepancies.
          </p>
        </section>
      </div>
    </div>
  );
}
