import { useEffect, useState } from "react";
import { ArrowUpRight, Mail, Phone, Sparkles } from "lucide-react";
import {
  BLACK_FRIDAY_START,
  BLACK_FRIDAY_END,
  BLACK_FRIDAY_DEADLINE_LABEL,
  blackFridayActiveAt,
} from "@/lib/blackFridayPromotion";

const PHONE = "+16175280206";
const EMAIL = "Vtng25@vacatravelgetawaysllc.com";

export function blackFridayInquiry() {
  return "Hi Vaca Travels! I’m interested in your agency’s own Black Friday promotion: 50% off everything—flights, cruises, resorts, hotels, car rentals, and your other current travel services. Please send pricing, availability, and full promotion and booking terms before I book. I understand supplier bookings do not automatically receive this agency discount.";
}

export default function BlackFridayOffer() {
  const [active, setActive] = useState(() => blackFridayActiveAt(Date.now()));

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const update = () => {
      if (timer !== undefined) clearTimeout(timer);
      const now = Date.now();
      setActive(blackFridayActiveAt(now));
      if (now < BLACK_FRIDAY_END) {
        const nextBoundary = now < BLACK_FRIDAY_START ? BLACK_FRIDAY_START : BLACK_FRIDAY_END;
        timer = setTimeout(update, Math.min(30_000, nextBoundary - now));
      }
    };
    update();
    document.addEventListener("visibilitychange", update);
    window.addEventListener("pageshow", update);
    return () => {
      if (timer !== undefined) clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("pageshow", update);
    };
  }, []);

  if (!active) return null;

  return (
    <section
      id="black-friday-offer"
      className="black-friday-offer mb-16 grid overflow-hidden rounded-[0.8rem] border border-[#e7cfa5]/30 bg-[#0c403b] text-[#fff5e7] shadow-[0_24px_65px_#123d371a] sm:mb-20 lg:grid-cols-[0.8fr_1.2fr]"
      aria-labelledby="black-friday-offer-title"
    >
      <div className="relative min-h-[260px] lg:min-h-[560px]">
        <img
          src="/manus-storage/cruise-escape_0cd57bc2.jpg"
          alt="Illustrative ocean cruise ship on clear tropical water"
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c403b]/95 via-[#0c403b]/20 to-transparent" />
        <div className="absolute bottom-7 left-7 right-7 sm:bottom-10 sm:left-10 sm:right-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e7cfa5]">Black Friday · Vaca Travels</p>
          <p className="mt-4 font-display text-4xl leading-tight sm:text-5xl">Your next chapter,<br />somewhere beautiful.</p>
        </div>
      </div>

      <div className="min-w-0 p-7 sm:p-10 lg:p-12">
        <p className="flex items-start gap-2 text-xs font-semibold uppercase leading-6 tracking-[0.16em] text-[#e7cfa5]">
          <Sparkles className="mt-1 size-4 shrink-0" aria-hidden="true" />
          Vaca Travels &amp; Getaways LLC · Black Friday agency promotion
        </p>
        <h2 id="black-friday-offer-title" className="mt-5 font-display text-4xl leading-[1.05] tracking-[-0.035em] sm:text-6xl lg:text-5xl xl:text-6xl">50% off everything.</h2>
        <p className="mt-6 text-base leading-7 text-white/85">
          Our agency’s own Black Friday promotion: 50% off everything—flights, cruises, resorts, hotels, car rentals, and our other current travel services.
        </p>
        <div className="mt-6 border-y border-[#e7cfa5]/25 py-5">
          <p className="text-sm leading-6 text-white/85">
            Inquire with Vaca Travels &amp; Getaways LLC for pricing, availability, and full promotion and booking terms before booking. This is an agency promotion, not a universal supplier discount. Supplier bookings do not automatically receive this agency discount.
          </p>
        </div>
        <p className="mt-6 text-sm font-semibold leading-6 text-[#e7cfa5]">
          <time dateTime="2026-12-01T23:59:00-05:00">{BLACK_FRIDAY_DEADLINE_LABEL}</time>
          <span className="block font-normal text-white/75">Available starting November 5, 2026. Expires entering Wednesday, December 2, at 12:00 a.m. Eastern Standard Time.</span>
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a href={`sms:${PHONE}?&body=${encodeURIComponent(blackFridayInquiry())}`} className="button-accent justify-center px-4 text-center">
            Inquire about Black Friday <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
          </a>
          <a href={`tel:${PHONE}`} className="button-secondary-light justify-center">
            <Phone className="size-4 shrink-0" aria-hidden="true" /> 617-528-0206
          </a>
        </div>
        <a
          href={`mailto:${EMAIL}?subject=${encodeURIComponent("Black Friday agency promotion inquiry")}&body=${encodeURIComponent(blackFridayInquiry())}`}
          className="mt-5 inline-flex max-w-full items-start gap-2 text-xs leading-6 text-[#e7cfa5] underline underline-offset-4 hover:text-white"
        >
          <Mail className="mt-1 size-4 shrink-0" aria-hidden="true" /><span className="break-all">{EMAIL}</span>
        </a>
        <p className="mt-3 text-xs leading-6 text-white/70">Separate from our four-destination limited-time offer. Cruise image is illustrative.</p>
        <a href="https://vacatravel.xyz" className="mt-2 inline-block text-xs leading-6 text-white/75 underline underline-offset-4 hover:text-[#e7cfa5]">https://vacatravel.xyz</a>
      </div>
    </section>
  );
}
