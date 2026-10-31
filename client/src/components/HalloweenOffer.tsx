import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Sparkles, Phone, PlaneTakeoff } from "lucide-react";
import { PROMOTION_END, PROMOTION_DEADLINE_LABEL, promotionActiveAt } from "@/lib/promotion";

const PHONE = "+16175280206";
export const PROMOTION_DESTINATIONS = ["Jamaica", "Caribbean", "South America", "Las Vegas"] as const;
type PromotionDestination = typeof PROMOTION_DESTINATIONS[number];

export function promotionInquiry(destination: PromotionDestination) {
  return `Hi Vaca Travels! I’m interested in your ${destination} limited-time flight-and-resort package: 50% off, with complimentary flights and resort stays for the 3rd and 4th guests. Please send package pricing, travel dates, availability, and full booking terms.`;
}

export default function HalloweenOffer() {
  const [active, setActive] = useState(() => promotionActiveAt(Date.now()));
  const [destination, setDestination] = useState<PromotionDestination>("Jamaica");

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const update = () => {
      if (timer) clearTimeout(timer);
      const now = Date.now();
      setActive(promotionActiveAt(now));
      if (now < PROMOTION_END) timer = setTimeout(update, Math.min(30_000, PROMOTION_END - now));
    };
    update();
    document.addEventListener("visibilitychange", update);
    window.addEventListener("pageshow", update);
    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("pageshow", update);
    };
  }, []);

  if (!active) return null;

  return (
    <article id="halloween-offer" className="halloween-offer mb-20 grid overflow-hidden lg:grid-cols-[0.85fr_1.15fr]" aria-labelledby="halloween-offer-title">
      <div className="relative min-h-[290px] lg:min-h-[540px]">
        <img src="/manus-storage/resort-escape_a4ef6e8c.jpg" alt="Illustrative tropical beachfront resort setting for limited-time flight-and-resort offers" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--promotion-surface)]/90 via-[var(--promotion-surface)]/15 to-transparent" />
        <div className="absolute bottom-8 left-8 right-8 text-white">
          <span className="inline-flex items-center gap-2 border border-white/30 bg-[var(--promotion-surface)]/60 px-4 py-2 text-[0.64rem] font-semibold uppercase tracking-[0.18em]"><PlaneTakeoff className="size-4" aria-hidden="true" /> Flight + resort packages</span>
          <p className="mt-5 font-display text-5xl leading-tight">Four ways to get away.</p>
          <p className="mt-4 text-sm leading-6 text-white/80">Jamaica · Caribbean · South America · Las Vegas</p>
        </div>
      </div>
      <div className="relative bg-[var(--promotion-surface)] p-7 text-[#fff5e7] sm:p-10 lg:p-12">
        <p className="flex items-center gap-2 text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-[var(--promotion-accent)]"><Sparkles className="size-4" aria-hidden="true" /> Vaca Travels limited-time deal</p>
        <h2 id="halloween-offer-title" className="mt-6 font-display text-5xl leading-[1.05] tracking-[-0.035em] sm:text-6xl">Your next escape.<br /><span className="italic text-[var(--promotion-accent)]">50% off.</span></h2>
        <p className="mt-6 max-w-xl text-base leading-7 text-white/80">Choose Jamaica, the Caribbean, South America, or Las Vegas for your flight-and-resort offer.</p>
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Choose your promotion destination">
          {PROMOTION_DESTINATIONS.map(place => (
            <button key={place} type="button" onClick={() => setDestination(place)} aria-pressed={destination === place} className={`min-h-11 rounded-md border px-4 py-2 text-xs font-semibold transition-colors ${destination === place ? "border-[var(--promotion-accent)] bg-[var(--promotion-accent)] text-[var(--promotion-surface)]" : "border-white/25 bg-white/5 text-white/80 hover:border-[var(--promotion-accent)] hover:text-white"}`}>
              {place}
            </button>
          ))}
        </div>
        <p className="mt-5 text-sm leading-6 text-white/80" aria-live="polite">Enjoy 50% off your {destination} flight-and-resort package.</p>
        <div className="mt-7 border-y border-white/20 py-6">
          <p className="flex items-start gap-3 font-semibold leading-6"><Check className="mt-1 size-4 shrink-0 text-[var(--promotion-accent)]" aria-hidden="true" /> 3rd &amp; 4th guests free</p>
          <p className="mt-3 text-sm leading-6 text-white/75">Complimentary flights and resort stays for the 3rd and 4th guests.</p>
        </div>
        <p className="mt-6 text-xs font-semibold leading-6 text-[var(--promotion-accent)]"><time dateTime="2026-11-10T23:59:00-05:00">{PROMOTION_DEADLINE_LABEL}</time><span className="block font-normal text-white/60">Expires entering Wednesday, November 11.</span></p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a href={`sms:${PHONE}?&body=${encodeURIComponent(promotionInquiry(destination))}`} className="button-accent justify-center">Request this {destination} deal <ArrowUpRight className="size-4" aria-hidden="true" /></a>
          <a href={`tel:${PHONE}`} className="button-secondary-light justify-center"><Phone className="size-4" aria-hidden="true" /> 617-528-0206</a>
        </div>
        <p className="mt-5 text-[0.68rem] leading-5 text-white/55">Agency promotion from Vaca Travels &amp; Getaways LLC. Subject to availability. Contact us for package pricing, eligible travel dates, and full booking terms before booking. Resort image is illustrative.</p>
      </div>
    </article>
  );
}
