import PricingPlansSection from "@/components/pricing/PricingPlansSection";

export default function PricingSection() {
  return (
    <div>
      {/* Dark band: the plan controls and card tops overlap its bottom padding.
          z-2 keeps it above the plans section's background, as on /pricing. */}
      <div
        className="relative z-2 w-full px-6 pt-16 pb-[150px] text-center md:pt-20"
        style={{
          background:
            "linear-gradient(120deg, rgba(255,255,255,0.05) 0%, transparent 35%), linear-gradient(135deg, #232C5C 0%, #1B2246 55%, #141A38 100%)",
        }}
      >
        <h2
          className="mb-4 font-bold leading-[1.15] tracking-tight text-white"
          style={{ fontSize: "clamp(24px,3.2vw,36px)" }}
        >
          Scale when communication needs structure
        </h2>
        <p className="mx-auto max-w-[640px] text-[15px] leading-[1.75] text-[#C3CAEA]">
          Free for individuals and small groups. Pro for power users. Team, Business
          and Enterprise plans for organizations that need governance.
        </p>
      </div>

      <PricingPlansSection defaultBilling="monthly" compareHref="/pricing#comparison" />
    </div>
  );
}
