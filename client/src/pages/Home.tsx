import { useEffect, useState } from "react";
import {
  Anchor,
  ArrowRight,
  ArrowUpRight,
  CarFront,
  Check,
  Compass,
  Facebook,
  Headphones,
  Hotel,
  Mail,
  MapPinned,
  Menu,
  MessageCircle,
  Phone,
  PlaneTakeoff,
  ShieldCheck,
  Sparkles,
  X,
  Youtube,
} from "lucide-react";

const PHONE_DISPLAY = "617-528-0206";
const PHONE_LINK = "+16175280206";
const EMAIL = "Vtng25@vacatravelgetawaysllc.com";

const escapes = [
  {
    eyebrow: "Barefoot luxury",
    title: "Island escapes",
    description:
      "Turquoise water, secluded beaches, and unhurried days—curated around how you want to feel.",
    image: "/manus-storage/exuma-escape_b32bf76f.jpg",
    position: "center",
    sms: "Hi Vaca Travels! I’d love help planning an island escape.",
  },
  {
    eyebrow: "Unpack once",
    title: "Ocean cruises",
    description:
      "Wake up somewhere new with the right ship, sailing, cabin, and shore experiences for your style.",
    image: "/manus-storage/cruise-escape_0cd57bc2.jpg",
    position: "center",
    sms: "Hi Vaca Travels! I’d love help finding the right cruise.",
  },
  {
    eyebrow: "Everything considered",
    title: "Resort retreats",
    description:
      "From intimate hideaways to all-inclusive ease, discover a stay that makes every day feel effortless.",
    image: "/manus-storage/resort-escape_a4ef6e8c.jpg",
    position: "center",
    sms: "Hi Vaca Travels! I’d love help choosing a resort getaway.",
  },
];

const services = [
  {
    icon: PlaneTakeoff,
    title: "Flights",
    description: "Smart routing and flight options that fit your schedule and priorities.",
  },
  {
    icon: Hotel,
    title: "Hotels & resorts",
    description: "Handpicked stays ranging from boutique hotels to all-inclusive resorts.",
  },
  {
    icon: Anchor,
    title: "Cruises",
    description: "The right ship, itinerary, cabin, and excursions for your kind of vacation.",
  },
  {
    icon: CarFront,
    title: "Car rentals",
    description: "Reliable ground transportation so your trip keeps moving smoothly.",
  },
];

const steps = [
  {
    number: "01",
    title: "Tell us what you’re dreaming of",
    description: "Share your destination, dates, travelers, budget, and must-haves by phone, text, or email.",
  },
  {
    number: "02",
    title: "Receive tailored options",
    description: "We narrow the possibilities and present thoughtful choices built around your priorities.",
  },
  {
    number: "03",
    title: "Travel with real support",
    description: "From booking details to departure day, you have a travel professional in your corner.",
  },
];

function smsLink(message: string) {
  return `sms:${PHONE_LINK}?&body=${encodeURIComponent(message)}`;
}

function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <a href="#top" className="group flex items-center gap-3" aria-label="Vaca Travels & Getaways home">
      <span
        className={`grid size-10 place-items-center rounded-full border transition-transform duration-200 group-hover:-rotate-6 ${
          light ? "border-white/30 bg-white/10 text-white" : "border-[#0f5d62]/20 bg-[#e7f3ef] text-[#0f5d62]"
        }`}
      >
        <Compass className="size-5" strokeWidth={1.7} />
      </span>
      <span className="leading-none">
        <span className={`block font-display text-[1.28rem] font-semibold tracking-[-0.02em] ${light ? "text-white" : "text-[#123d40]"}`}>
          Vaca Travels
        </span>
        <span className={`mt-1 block text-[0.56rem] font-bold uppercase tracking-[0.28em] ${light ? "text-white/60" : "text-[#8b6545]"}`}>
          & Getaways LLC
        </span>
      </span>
    </a>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div id="top" className="min-h-screen overflow-x-hidden bg-[#f7f3ea] text-[#17383a]">
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-white px-5 py-3 text-sm font-bold text-[#123d40] shadow-xl transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      <div className="bg-[#123d40] text-white">
        <div className="container flex min-h-10 items-center justify-center gap-3 py-2 text-center text-[0.7rem] font-bold uppercase tracking-[0.16em] sm:text-xs">
          <Sparkles className="hidden size-3.5 text-[#f1c98d] sm:block" />
          Personalized travel planning, one unforgettable getaway at a time
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 border-b transition-all duration-200 ${
          scrolled
            ? "border-[#123d40]/10 bg-[#f7f3ea]/95 shadow-[0_10px_35px_rgba(18,61,64,0.08)] backdrop-blur-xl"
            : "border-transparent bg-[#f7f3ea]"
        }`}
      >
        <div className="container flex h-[76px] items-center justify-between">
          <BrandMark />

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
            {[
              ["Escapes", "#escapes"],
              ["Services", "#services"],
              ["How it works", "#how-it-works"],
              ["About", "#about"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="text-sm font-semibold text-[#234c4f] transition-colors hover:text-[#c06e43]"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <a
              href={`tel:${PHONE_LINK}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#123d40]/15 px-5 text-sm font-bold text-[#123d40] transition-colors hover:border-[#123d40] hover:bg-white"
            >
              <Phone className="size-4" />
              {PHONE_DISPLAY}
            </a>
            <a
              href={smsLink("Hi Vaca Travels! I’m ready to start planning a trip.")}
              className="button-primary"
            >
              Start planning
              <ArrowUpRight className="size-4" />
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="grid size-11 place-items-center rounded-full border border-[#123d40]/15 text-[#123d40] lg:hidden"
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
          >
            <Menu className="size-5" />
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-[90] bg-[#123d40] text-white lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="flex h-full flex-col px-6 py-6">
            <div className="flex items-center justify-between">
              <BrandMark light />
              <button
                type="button"
                onClick={closeMenu}
                className="grid size-11 place-items-center rounded-full border border-white/20"
                aria-label="Close navigation menu"
              >
                <X className="size-5" />
              </button>
            </div>
            <nav className="my-auto flex flex-col gap-4" aria-label="Mobile navigation">
              {[
                ["Escapes", "#escapes"],
                ["Services", "#services"],
                ["How it works", "#how-it-works"],
                ["About", "#about"],
              ].map(([label, href], index) => (
                <a
                  key={href}
                  href={href}
                  onClick={closeMenu}
                  className="flex items-center justify-between border-b border-white/15 py-4 font-display text-4xl"
                >
                  <span>{label}</span>
                  <span className="text-sm font-sans text-[#f1c98d]">0{index + 1}</span>
                </a>
              ))}
            </nav>
            <div className="grid grid-cols-2 gap-3">
              <a href={`tel:${PHONE_LINK}`} className="button-secondary-light justify-center">
                <Phone className="size-4" /> Call
              </a>
              <a href={smsLink("Hi Vaca Travels! I’m ready to start planning a trip.")} className="button-accent justify-center">
                <MessageCircle className="size-4" /> Text us
              </a>
            </div>
          </div>
        </div>
      )}

      <main id="main-content">
        <section className="relative isolate min-h-[720px] overflow-hidden bg-[#123d40] lg:min-h-[760px]">
          <img
            src="/manus-storage/hero-coastal_ceb3039b.jpg"
            alt="A peaceful tropical beach with clear blue water and a couple walking along the shore"
            className="absolute inset-0 h-full w-full object-cover object-[66%_center]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,41,44,0.98)_0%,rgba(7,41,44,0.88)_36%,rgba(7,41,44,0.25)_68%,rgba(7,41,44,0.05)_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(7,41,44,0.5)_0%,transparent_38%)] lg:hidden" />
          <div className="hero-grain absolute inset-0 opacity-20" />

          <div className="container relative flex min-h-[720px] items-center py-20 lg:min-h-[760px]">
            <div className="max-w-3xl text-white">
              <div className="mb-7 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.24em] text-[#f1c98d]">
                <span className="h-px w-10 bg-[#f1c98d]" />
                Your journey, thoughtfully arranged
              </div>
              <h1 className="max-w-[720px] font-display text-[clamp(3.8rem,8vw,7.6rem)] font-medium leading-[0.83] tracking-[-0.055em]">
                Go where life feels <span className="font-normal italic text-[#f1c98d]">lighter.</span>
              </h1>
              <p className="mt-8 max-w-xl text-base leading-7 text-white/78 sm:text-lg sm:leading-8">
                Personalized vacations, cruises, resorts, flights, and more—planned with care by a real travel professional who listens first.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a href={smsLink("Hi Vaca Travels! I’m ready to start planning a trip.")} className="button-accent">
                  Plan my getaway
                  <ArrowRight className="size-4" />
                </a>
                <a href={`tel:${PHONE_LINK}`} className="button-secondary-light">
                  <Phone className="size-4" />
                  Call {PHONE_DISPLAY}
                </a>
              </div>
              <div className="mt-11 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold uppercase tracking-[0.12em] text-white/65">
                {["Personal service", "Tailored options", "Real support"].map((item) => (
                  <span key={item} className="flex items-center gap-2">
                    <span className="grid size-5 place-items-center rounded-full bg-white/10 text-[#f1c98d]">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 right-0 hidden border-l border-t border-white/15 bg-[#0b3134]/82 px-8 py-6 text-white backdrop-blur-md xl:block">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.22em] text-[#f1c98d]">Vaca Travels & Getaways</p>
            <p className="mt-2 max-w-[260px] font-display text-xl leading-snug">Your time away should feel effortless before it even begins.</p>
          </div>
        </section>

        <section className="bg-[#f1c98d] py-4 text-[#123d40]" aria-label="Travel services overview">
          <div className="container flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-[0.68rem] font-extrabold uppercase tracking-[0.2em] sm:gap-x-12 sm:text-xs">
            {[
              [PlaneTakeoff, "Flights"],
              [Hotel, "Resorts"],
              [Anchor, "Cruises"],
              [CarFront, "Car rentals"],
            ].map(([Icon, label], index) => {
              const TravelIcon = Icon as typeof PlaneTakeoff;
              return (
                <span key={label as string} className="flex items-center gap-2.5">
                  {index > 0 && <span className="mr-4 hidden text-[#123d40]/35 sm:inline">•</span>}
                  <TravelIcon className="size-4" strokeWidth={1.8} />
                  {label as string}
                </span>
              );
            })}
          </div>
        </section>

        <section id="escapes" className="section-pad bg-[#f7f3ea]">
          <div className="container">
            <div className="grid items-end gap-8 lg:grid-cols-[1fr_0.72fr]">
              <div>
                <p className="eyebrow">Find your kind of away</p>
                <h2 className="section-title mt-4 max-w-3xl">Not just a trip. The right trip <span className="italic text-[#b8623e]">for you.</span></h2>
              </div>
              <p className="max-w-xl text-base leading-7 text-[#496366] lg:justify-self-end">
                Whether you’re craving blue water, new flavors, family time, or pure quiet, we turn your wishlist into a journey that feels personal from start to finish.
              </p>
            </div>

            <div className="mt-14 grid gap-5 md:grid-cols-3">
              {escapes.map((escape, index) => (
                <article
                  key={escape.title}
                  className="group relative isolate min-h-[520px] overflow-hidden rounded-[1.4rem] bg-[#123d40] shadow-[0_18px_55px_rgba(18,61,64,0.13)]"
                  style={{ animationDelay: `${index * 70}ms` }}
                >
                  <img
                    src={escape.image}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
                    style={{ objectPosition: escape.position }}
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgba(6,35,38,0.9)_100%)]" />
                  <div className="absolute inset-x-0 bottom-0 p-7 text-white sm:p-8">
                    <p className="text-[0.65rem] font-bold uppercase tracking-[0.22em] text-[#f1c98d]">{escape.eyebrow}</p>
                    <h3 className="mt-3 font-display text-4xl font-medium tracking-[-0.03em]">{escape.title}</h3>
                    <p className="mt-3 max-w-sm text-sm leading-6 text-white/75">{escape.description}</p>
                    <a
                      href={smsLink(escape.sms)}
                      className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-white transition-colors hover:text-[#f1c98d]"
                    >
                      Ask about this trip
                      <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="services" className="relative overflow-hidden bg-[#123d40] py-24 text-white sm:py-32">
          <div className="absolute -right-44 -top-44 size-[420px] rounded-full border border-[#f1c98d]/15" />
          <div className="absolute -right-24 -top-24 size-[260px] rounded-full border border-[#f1c98d]/15" />
          <div className="container relative">
            <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
              <div>
                <p className="eyebrow text-[#f1c98d] before:bg-[#f1c98d]">One call, every detail</p>
                <h2 className="mt-5 max-w-xl font-display text-5xl font-medium leading-[0.98] tracking-[-0.04em] sm:text-6xl">
                  Travel planning that connects all the pieces.
                </h2>
                <p className="mt-7 max-w-lg text-base leading-7 text-white/68">
                  Skip the endless tabs and second-guessing. We help coordinate the major parts of your getaway so your choices work together.
                </p>
                <a href={`tel:${PHONE_LINK}`} className="button-accent mt-9">
                  Talk to a travel professional
                  <Phone className="size-4" />
                </a>
              </div>

              <div className="grid gap-px overflow-hidden rounded-[1.4rem] bg-white/10 sm:grid-cols-2">
                {services.map(({ icon: Icon, title, description }) => (
                  <article key={title} className="group bg-[#17474a] p-7 transition-colors duration-200 hover:bg-[#1b5154] sm:p-9">
                    <div className="grid size-12 place-items-center rounded-full bg-[#f1c98d] text-[#123d40] transition-transform duration-200 group-hover:-rotate-6">
                      <Icon className="size-5" strokeWidth={1.8} />
                    </div>
                    <h3 className="mt-8 font-display text-2xl font-medium">{title}</h3>
                    <p className="mt-3 text-sm leading-6 text-white/65">{description}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="section-pad bg-[#ebe3d6]">
          <div className="container">
            <div className="mx-auto max-w-3xl text-center">
              <p className="eyebrow justify-center before:hidden">Simple by design</p>
              <h2 className="section-title mt-4">From “someday” to <span className="italic text-[#b8623e]">booked.</span></h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#496366]">
                You bring the dream. We bring the research, recommendations, and human support that make it feel possible.
              </p>
            </div>

            <div className="mt-14 grid gap-5 lg:grid-cols-3">
              {steps.map((step) => (
                <article key={step.number} className="rounded-[1.35rem] border border-[#123d40]/10 bg-[#f7f3ea] p-7 shadow-[0_16px_45px_rgba(18,61,64,0.06)] sm:p-9">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-4xl italic text-[#b8623e]">{step.number}</span>
                    <span className="h-px w-14 bg-[#123d40]/15" />
                  </div>
                  <h3 className="mt-9 max-w-xs font-display text-2xl font-semibold leading-tight tracking-[-0.025em]">{step.title}</h3>
                  <p className="mt-4 text-sm leading-6 text-[#5a6e70]">{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="about" className="section-pad relative overflow-hidden bg-[#f7f3ea]">
          <div className="container">
            <div className="grid items-center gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-20">
              <div className="relative mx-auto w-full max-w-[540px]">
                <div className="aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-[#d9c7ad]">
                  <img
                    src="/manus-storage/hero-coastal_ceb3039b.jpg"
                    alt="A quiet tropical shoreline ready for a restorative getaway"
                    className="h-full w-full object-cover object-[72%_center]"
                  />
                </div>
                <div className="absolute -bottom-7 -right-4 max-w-[250px] rounded-[1.1rem] bg-[#b8623e] p-6 text-white shadow-2xl sm:-right-8 sm:p-7">
                  <Headphones className="size-6 text-[#f1c98d]" strokeWidth={1.6} />
                  <p className="mt-5 font-display text-2xl leading-tight">Real help from a real person.</p>
                  <p className="mt-3 text-xs leading-5 text-white/75">Before, during, and after you book.</p>
                </div>
              </div>

              <div className="lg:pl-4">
                <p className="eyebrow">Why Vaca Travels</p>
                <h2 className="section-title mt-5 max-w-3xl">Your vacation is personal. Your planning should be, too.</h2>
                <p className="mt-7 max-w-2xl text-base leading-7 text-[#496366]">
                  Vaca Travels & Getaways LLC helps turn vacation ideas into thoughtfully arranged journeys. Instead of pushing one-size-fits-all packages, we start with your people, your pace, and what matters most to you.
                </p>
                <div className="mt-9 grid gap-5 sm:grid-cols-2">
                  {[
                    [MapPinned, "Built around you", "Recommendations shaped by your preferences—not a generic checklist."],
                    [ShieldCheck, "Details handled", "Clear options and careful coordination from inquiry through booking."],
                  ].map(([Icon, title, description]) => {
                    const BenefitIcon = Icon as typeof MapPinned;
                    return (
                      <div key={title as string} className="flex gap-4 border-t border-[#123d40]/12 pt-5">
                        <BenefitIcon className="mt-0.5 size-5 shrink-0 text-[#b8623e]" strokeWidth={1.8} />
                        <div>
                          <h3 className="font-bold text-[#123d40]">{title as string}</h3>
                          <p className="mt-2 text-sm leading-6 text-[#5a6e70]">{description as string}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-10 flex flex-wrap gap-3">
                  <a href={`tel:${PHONE_LINK}`} className="button-primary">
                    <Phone className="size-4" /> Call {PHONE_DISPLAY}
                  </a>
                  <a href={`mailto:${EMAIL}?subject=${encodeURIComponent("Travel planning inquiry")}`} className="button-outline">
                    <Mail className="size-4" /> Email us
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="relative overflow-hidden bg-[#b8623e] py-20 text-white sm:py-24">
          <div className="absolute -left-24 -top-28 size-72 rounded-full border border-white/15" />
          <div className="absolute -left-12 -top-16 size-48 rounded-full border border-white/15" />
          <div className="container relative grid items-center gap-10 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#f8d9a9]">Your next favorite memory starts here</p>
              <h2 className="mt-5 max-w-4xl font-display text-5xl font-medium leading-[0.95] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
                Ready when you are.
              </h2>
              <p className="mt-5 max-w-2xl text-base leading-7 text-white/75">
                Call or text to start a no-pressure conversation about where you’d love to go next.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <a href={`tel:${PHONE_LINK}`} className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[#f8e8c9] px-7 text-sm font-extrabold text-[#123d40] transition hover:bg-white active:scale-[0.97]">
                <Phone className="size-5" />
                Call {PHONE_DISPLAY}
              </a>
              <a href={smsLink("Hi Vaca Travels! I’m ready to plan my next getaway.")} className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full border border-white/30 px-7 text-sm font-extrabold text-white transition hover:bg-white/10 active:scale-[0.97]">
                <MessageCircle className="size-5" />
                Send a text
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#082f32] pb-8 pt-16 text-white">
        <div className="container">
          <div className="grid gap-12 border-b border-white/12 pb-14 md:grid-cols-[1.25fr_0.75fr_1fr]">
            <div>
              <BrandMark light />
              <p className="mt-6 max-w-sm text-sm leading-6 text-white/58">
                Personalized travel planning for vacations, cruises, resorts, flights, car rentals, and unforgettable getaways.
              </p>
              <div className="mt-7 flex gap-2">
                {[
                  [Facebook, "https://www.facebook.com/VTNG25/", "Facebook"],
                  [Youtube, "https://www.youtube.com/@vtngllc", "YouTube"],
                ].map(([Icon, href, label]) => {
                  const SocialIcon = Icon as typeof Facebook;
                  return (
                    <a
                      key={label as string}
                      href={href as string}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={label as string}
                      className="grid size-10 place-items-center rounded-full border border-white/15 text-white/70 transition hover:border-[#f1c98d] hover:text-[#f1c98d]"
                    >
                      <SocialIcon className="size-4" />
                    </a>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f1c98d]">Explore</p>
              <nav className="mt-6 flex flex-col gap-3 text-sm text-white/65" aria-label="Footer navigation">
                <a href="#escapes" className="transition-colors hover:text-white">Escapes</a>
                <a href="#services" className="transition-colors hover:text-white">Services</a>
                <a href="#how-it-works" className="transition-colors hover:text-white">How it works</a>
                <a href="#about" className="transition-colors hover:text-white">About us</a>
              </nav>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f1c98d]">Get in touch</p>
              <div className="mt-6 flex flex-col gap-4 text-sm">
                <a href={`tel:${PHONE_LINK}`} className="flex items-center gap-3 text-white/72 transition-colors hover:text-white">
                  <Phone className="size-4 text-[#f1c98d]" /> {PHONE_DISPLAY}
                </a>
                <a href={smsLink("Hi Vaca Travels! I have a travel question.")} className="flex items-center gap-3 text-white/72 transition-colors hover:text-white">
                  <MessageCircle className="size-4 text-[#f1c98d]" /> Text our travel desk
                </a>
                <a href={`mailto:${EMAIL}`} className="flex items-start gap-3 break-all text-white/72 transition-colors hover:text-white">
                  <Mail className="mt-0.5 size-4 shrink-0 text-[#f1c98d]" /> {EMAIL}
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 pt-7 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Vaca Travels & Getaways LLC. All rights reserved.</p>
            <p>Travel availability and pricing are subject to change until confirmed.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
