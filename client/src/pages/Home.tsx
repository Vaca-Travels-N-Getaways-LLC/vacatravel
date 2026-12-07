import { useEffect, useState } from "react";
import BlackFridayOffer from "@/components/BlackFridayOffer";
import HalloweenOffer from "@/components/HalloweenOffer";
import NewsletterSignup from "@/components/NewsletterSignup";
import {
  Anchor,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CarFront,
  Check,
  ExternalLink,
  Facebook,
  Globe2,
  Ghost,
  Headphones,
  Hotel,
  Laptop,
  Mail,
  MapPinned,
  Menu,
  MessageCircle,
  Phone,
  PlaneTakeoff,
  ShieldCheck,
  ShipWheel,
  Sparkles,
  Ticket,
  UsersRound,
  X,
  Youtube,
} from "lucide-react";

const PHONE_DISPLAY = "617-528-0206";
const PHONE_LINK = "+16175280206";
const EMAIL = "Vtng25@vacatravelgetawaysllc.com";

const featuredOffers = [
  {
    eyebrow: "Virgin Voyages",
    title: "Set sail differently",
    description: "Explore adult-by-design sailings, oceanfront escapes, and memorable ports around the world.",
    url: "https://virginvoyages.dll1.com/vaca-travels-getaways/landing/virgin-voyages/virgin-us-jul-2026/1/?utm_source=facebook&utm_medium=branchup&utm_campaign=virgin-us-jul-2026",
    icon: Anchor,
    theme: "bg-[#0d171e] text-white",
    accent: "text-[#73d4d8]",
  },
  {
    eyebrow: "British Virgin Islands",
    title: "Feel the BVI love",
    description: "Discover more than 60 islands and cays made for sailing, romance, family adventures, and blue-water days.",
    url: "https://britishvirginislands.dll1.com/vaca-travels-getaways/landing/the-british-virgin-islands-tourist-board/bvi-jul-2026/2/?utm_source=facebook&utm_medium=branchup&utm_campaign=bvi-jul-2026",
    icon: Globe2,
    theme: "bg-[#d9eee9] text-[#0c403b]",
    accent: "text-[#16858a]",
  },
  {
    eyebrow: "Las Vegas",
    title: "Entertainment, elevated",
    description: "Go beyond the expected with world-class dining, sports, shows, celebrations, and desert adventure.",
    url: "https://lasvegasconvention.dll1.com/vaca-travels-getaways/landing/las-vegas-convention-visitors/vegas-jul-2026/0/?utm_source=facebook&utm_medium=branchup&utm_campaign=vegas-jul-2026",
    icon: Sparkles,
    theme: "bg-[#194f49] text-white",
    accent: "text-[#e1cda6]",
  },
  {
    eyebrow: "Jamaica",
    title: "Jet away to Jamaica",
    description: "Come for the beaches and waterfalls; stay for the culture, flavor, music, warmth, and unmistakable island spirit.",
    url: "https://jamaicatouristboard.dll1.com/vaca-travels-getaways/landing/jamaica-tourist-board/jtb-jul-2026/1/?utm_source=facebook&utm_medium=branchup&utm_campaign=jamaica-jul-2026",
    icon: MapPinned,
    theme: "bg-[#dfebe2] text-[#0c403b]",
    accent: "text-[#3e784d]",
  },
  {
    eyebrow: "CIE Tours",
    title: "Stories across Europe",
    description: "Experience Ireland, Scotland, Britain, Iceland, Italy, and Spain through expert-led, thoughtfully arranged journeys.",
    url: "https://cietours.dll1.com/vaca-travels-getaways/landing/c-i-e-tours/cie-tours-us-jul-2026/0/?utm_source=facebook&utm_medium=branchup&utm_campaign=cie-tours-us-jul-2026",
    icon: UsersRound,
    theme: "bg-[#e9e1cf] text-[#0c403b]",
    accent: "text-[#3d735d]",
  },
  {
    eyebrow: "Explora Journeys",
    title: "Ocean living, reimagined",
    description: "Enter a refined world of oceanfront suites, thoughtful hospitality, and unhurried journeys aboard Explora III.",
    url: "https://explorajourneys.dll1.com/vaca-travels-getaways/external/explora-journeys/explora-us-jul-2026/1/?utm_source=facebook&utm_medium=branchup&utm_campaign=explora-us-jul-2026-cobranded",
    icon: ShipWheel,
    theme: "bg-[#0c3e3a] text-white",
    accent: "text-[#e1cda6]",
  },
];

const escapes = [
  {
    eyebrow: "Barefoot luxury",
    title: "Island escapes",
    description:
      "Turquoise water, secluded beaches, and unhurried days—curated around how you want to feel.",
    image: "/manus-storage/exuma-escape_b32bf76f.jpg",
    alt: "Turquoise water and sandy shoreline for an island escape",
    position: "center",
    sms: "Hi Vaca Travels! I’d love help planning an island escape.",
  },
  {
    eyebrow: "Unpack once",
    title: "Ocean cruises",
    description:
      "Wake up somewhere new with the right ship, sailing, cabin, and shore experiences for your style.",
    image: "/manus-storage/cruise-escape_0cd57bc2.jpg",
    alt: "Ocean cruise ship on clear tropical water",
    position: "center",
    sms: "Hi Vaca Travels! I’d love help finding the right cruise.",
  },
  {
    eyebrow: "Everything considered",
    title: "Resort retreats",
    description:
      "From intimate hideaways to all-inclusive ease, discover a stay that makes every day feel effortless.",
    image: "/manus-storage/resort-escape_a4ef6e8c.jpg",
    alt: "Tropical resort retreat beside the sea",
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
      <img
        src="/manus-storage/vaca-logo-monogram_51136280.png"
        alt="Vaca Travels & Getaways LLC logo"
        className="size-11 rounded-[0.65rem] object-cover shadow-sm transition-transform duration-200 group-hover:-rotate-3"
      />
      <span className="max-w-[205px] leading-tight sm:max-w-none">
        <span className={`block font-display text-[1.02rem] font-semibold tracking-[-0.015em] sm:text-[1.12rem] ${light ? "text-white" : "text-[#0c403b]"}`}>
          Vaca Travels & Getaways LLC
        </span>
        <span className={`mt-1 block text-[0.5rem] font-bold uppercase tracking-[0.25em] ${light ? "text-white/55" : "text-[#856841]"}`}>
          Personalized travel planning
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
    <div id="top" className="luxury-site home-page min-h-screen overflow-x-hidden bg-[#f8f3e8] text-[#123d37]">
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-white px-5 py-3 text-sm font-bold text-[#0c403b] shadow-xl transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      <div className="bg-[#0c403b] text-white">
        <div className="container flex min-h-10 items-center justify-between gap-4 py-2 text-[0.65rem] font-bold uppercase tracking-[0.14em] sm:text-xs">
          <span className="hidden items-center gap-3 text-white/75 sm:flex">
            <Sparkles className="size-3.5 text-[#e7cfa5]" />
            Personalized travel planning, one unforgettable getaway at a time
          </span>
          <a href="#become-agent" className="mx-auto inline-flex items-center gap-2 text-[#e7cfa5] transition-colors hover:text-white sm:mx-0">
            Become a travel agent
            <ArrowRight className="size-3.5" />
          </a>
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 border-b transition-all duration-200 ${
          scrolled
            ? "border-[#0c403b]/10 bg-[#f8f3e8]/95 shadow-[0_10px_35px_rgba(18,61,64,0.08)] backdrop-blur-xl"
            : "border-transparent bg-[#f8f3e8]"
        }`}
      >
        <div className="container flex min-h-[76px] flex-wrap items-center justify-between lg:gap-y-3 lg:py-3 xl:flex-nowrap xl:gap-y-0 xl:py-0">
          <BrandMark />

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
            {[
              ["Offers", "#offers"],
              ["Services", "#services"],
              ["Book it yourself", "/book-it-yourself"],
              ["Sports & Shows", "/sports-concerts-shows"],
              ["Become an agent", "#become-agent"],
              ["About", "#about"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="whitespace-nowrap text-sm font-semibold text-[#234c4f] transition-colors hover:text-[#c06e43]"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="hidden shrink-0 items-center gap-3 lg:ml-auto lg:flex xl:ml-0">
            <a
              href={`tel:${PHONE_LINK}`}
              className="inline-flex min-h-11 whitespace-nowrap items-center gap-2 rounded-full border border-[#0c403b]/15 px-5 text-sm font-bold text-[#0c403b] transition-colors hover:border-[#0c403b] hover:bg-white"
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
            className="grid size-11 place-items-center rounded-full border border-[#0c403b]/15 text-[#0c403b] lg:hidden"
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
          >
            <Menu className="size-5" />
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-[90] overflow-y-auto bg-[#0c403b] text-white lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="flex min-h-full flex-col gap-6 px-3 py-6 min-[360px]:px-6">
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
                ["Featured offers", "#offers"],
                ["Services", "#services"],
                ["Book it yourself", "/book-it-yourself"],
                ["Sports & Shows", "/sports-concerts-shows"],
                ["Become an agent", "#become-agent"],
                ["About", "#about"],
              ].map(([label, href], index) => (
                <a
                  key={href}
                  href={href}
                  onClick={closeMenu}
                  className="flex items-center justify-between border-b border-white/15 py-4 font-display text-4xl"
                >
                  <span>{label}</span>
                  <span className="text-sm font-sans text-[#e7cfa5]">0{index + 1}</span>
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
        <section className="luxury-hero relative isolate min-h-[720px] overflow-hidden bg-[#0c403b] lg:min-h-[760px]">
          <Ghost aria-hidden="true" className="halloween-decoration" strokeWidth={1.2} />
          <img
            src="/manus-storage/hero-coastal_ceb3039b.jpg"
            alt="A peaceful tropical beach with clear blue water and a couple walking along the shore"
            className="absolute inset-0 h-full w-full object-cover object-[66%_center]"
          />
          <div className="luxury-hero-shade absolute inset-0 bg-[linear-gradient(90deg,rgba(7,41,44,0.98)_0%,rgba(7,41,44,0.88)_36%,rgba(7,41,44,0.25)_68%,rgba(7,41,44,0.05)_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(7,41,44,0.5)_0%,transparent_38%)] lg:hidden" />
          <div className="hero-grain absolute inset-0 opacity-20" />

          <div className="container relative flex min-h-[720px] items-center py-20 lg:min-h-[760px]">
            <div className="max-w-3xl text-white">
              <div className="mb-7 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.24em] text-[#e7cfa5]">
                <span className="h-px w-10 bg-[#e7cfa5]" />
                Your journey, thoughtfully arranged
              </div>
              <h1 className="max-w-[720px] font-display text-[clamp(3.8rem,8vw,7.6rem)] font-medium leading-[0.83] tracking-[-0.055em]">
                Go where life feels <span className="font-normal italic text-[#e7cfa5]">lighter.</span>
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
                    <span className="grid size-5 place-items-center rounded-full bg-white/10 text-[#e7cfa5]">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 right-0 hidden border-l border-t border-white/15 bg-[#0b3134]/82 px-8 py-6 text-white backdrop-blur-md xl:block">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.22em] text-[#e7cfa5]">Vaca Travels & Getaways</p>
            <p className="mt-2 max-w-[260px] font-display text-xl leading-snug">Your time away should feel effortless before it even begins.</p>
          </div>
        </section>

        <section className="bg-[#e7cfa5] py-4 text-[#0c403b]" aria-label="Travel services overview">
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
                  {index > 0 && <span className="mr-4 hidden text-[#0c403b]/35 sm:inline">•</span>}
                  <TravelIcon className="size-4" strokeWidth={1.8} />
                  {label as string}
                </span>
              );
            })}
          </div>
        </section>

        <section id="offers" className="section-pad bg-[#eee2cb]">
          <div className="container">
            <BlackFridayOffer />
            <HalloweenOffer />
            <div className="grid items-end gap-8 lg:grid-cols-[1fr_0.72fr]">
              <div>
                <p className="eyebrow">Featured travel inspiration</p>
                <h2 className="section-title mt-4 max-w-4xl">A world of possibilities, <span className="italic text-[#947047]">one click away.</span></h2>
              </div>
              <div className="lg:justify-self-end">
                <p className="max-w-xl text-base leading-7 text-[#496366]">
                  Explore these hand-selected destination and cruise pages, then connect with Vaca Travels & Getaways LLC to turn inspiration into a trip built for you.
                </p>
                <p className="mt-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#8a6b55]">
                  <ExternalLink className="size-3.5" /> Links open in a new window
                </p>
              </div>
            </div>

            <div className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {featuredOffers.map(({ eyebrow, title, description, url, icon: Icon, theme, accent }, index) => (
                <a
                  key={title}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className={`group relative flex min-h-[320px] flex-col overflow-hidden rounded-[1.35rem] p-7 shadow-[0_16px_45px_rgba(18,61,64,0.08)] transition-transform duration-200 hover:-translate-y-1 sm:p-8 ${theme}`}
                >
                  <div className="absolute -right-16 -top-16 size-44 rounded-full border border-current opacity-10 transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute -right-8 -top-8 size-28 rounded-full border border-current opacity-10" />
                  <div className="relative flex items-start justify-between">
                    <span className={`grid size-12 place-items-center rounded-full border border-current/15 bg-white/10 ${accent}`}>
                      <Icon className="size-5" strokeWidth={1.7} />
                    </span>
                    <span className="font-display text-2xl italic opacity-35">0{index + 1}</span>
                  </div>
                  <div className="relative mt-auto pt-12">
                    <p className={`text-[0.65rem] font-extrabold uppercase tracking-[0.22em] ${accent}`}>{eyebrow}</p>
                    <h3 className="mt-3 max-w-sm font-display text-[2.1rem] font-semibold leading-[0.95] tracking-[-0.03em]">{title}</h3>
                    <p className="mt-4 max-w-md text-sm leading-6 opacity-68">{description}</p>
                    <span className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold">
                      Explore this offer
                      <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section id="escapes" className="section-pad bg-[#f8f3e8]">
          <div className="container">
            <div className="grid items-end gap-8 lg:grid-cols-[1fr_0.72fr]">
              <div>
                <p className="eyebrow">Find your kind of away</p>
                <h2 className="section-title mt-4 max-w-3xl">Not just a trip. The right trip <span className="italic text-[#947047]">for you.</span></h2>
              </div>
              <p className="max-w-xl text-base leading-7 text-[#496366] lg:justify-self-end">
                Whether you’re craving blue water, new flavors, family time, or pure quiet, we turn your wishlist into a journey that feels personal from start to finish.
              </p>
            </div>

            <div className="mt-14 grid gap-5 md:grid-cols-3">
              {escapes.map((escape, index) => (
                <article
                  key={escape.title}
                  className="group relative isolate min-h-[520px] overflow-hidden rounded-[1.4rem] bg-[#0c403b] shadow-[0_18px_55px_rgba(18,61,64,0.13)]"
                  style={{ animationDelay: `${index * 70}ms` }}
                >
                  <img
                    src={escape.image}
                    alt={escape.alt}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
                    style={{ objectPosition: escape.position }}
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgba(6,35,38,0.9)_100%)]" />
                  <div className="absolute inset-x-0 bottom-0 p-7 text-white sm:p-8">
                    <p className="text-[0.65rem] font-bold uppercase tracking-[0.22em] text-[#e7cfa5]">{escape.eyebrow}</p>
                    <h3 className="mt-3 font-display text-4xl font-medium tracking-[-0.03em]">{escape.title}</h3>
                    <p className="mt-3 max-w-sm text-sm leading-6 text-white/75">{escape.description}</p>
                    <a
                      href={smsLink(escape.sms)}
                      className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-white transition-colors hover:text-[#e7cfa5]"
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

        <section id="services" className="relative overflow-hidden bg-[#0c403b] py-24 text-white sm:py-32">
          <div className="absolute -right-44 -top-44 size-[420px] rounded-full border border-[#e7cfa5]/15" />
          <div className="absolute -right-24 -top-24 size-[260px] rounded-full border border-[#e7cfa5]/15" />
          <div className="container relative">
            <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
              <div>
                <p className="eyebrow text-[#e7cfa5] before:bg-[#e7cfa5]">One call, every detail</p>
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
                  <article key={title} className="group bg-[#154b43] p-7 transition-colors duration-200 hover:bg-[#1b584e] sm:p-9">
                    <div className="grid size-12 place-items-center rounded-full bg-[#e7cfa5] text-[#0c403b] transition-transform duration-200 group-hover:-rotate-6">
                      <Icon className="size-5" strokeWidth={1.8} />
                    </div>
                    <h3 className="mt-8 font-display text-2xl font-medium">{title}</h3>
                    <p className="mt-3 text-sm leading-6 text-white/65">{description}</p>
                  </article>
                ))}
                <article className="group bg-[#154b43] p-7 transition-colors duration-200 hover:bg-[#1b584e] sm:col-span-2 sm:p-9" aria-labelledby="sports-ticket-card-title">
                  <div className="grid size-12 place-items-center rounded-full bg-[#e7cfa5] text-[#0c403b] transition-transform duration-200 group-hover:-rotate-6">
                    <Ticket aria-hidden="true" className="size-5" strokeWidth={1.8} />
                  </div>
                  <h3 id="sports-ticket-card-title" className="mt-8 font-display text-2xl font-medium">Sports, Concerts &amp; Shows</h3>
                  <p className="mt-3 text-sm leading-6 text-white/65">Browse sports, concert and show tickets through TicketsForClients.com. No Vaca Travels sign-in required.</p>
                  <a
                    href="https://ticketsforclients.com/?user=VacaTravelsandGetawaysGuest"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#e7cfa5] transition-colors hover:text-white"
                  >
                    Browse tickets
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </a>
                </article>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="section-pad bg-[#eee2cb]">
          <div className="container">
            <div className="mx-auto max-w-3xl text-center">
              <p className="eyebrow justify-center before:hidden">Simple by design</p>
              <h2 className="section-title mt-4">From “someday” to <span className="italic text-[#947047]">booked.</span></h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#496366]">
                You bring the dream. We bring the research, recommendations, and human support that make it feel possible.
              </p>
            </div>

            <div className="mt-14 grid gap-5 lg:grid-cols-3">
              {steps.map((step) => (
                <article key={step.number} className="rounded-[1.35rem] border border-[#0c403b]/10 bg-[#f8f3e8] p-7 shadow-[0_16px_45px_rgba(18,61,64,0.06)] sm:p-9">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-4xl italic text-[#947047]">{step.number}</span>
                    <span className="h-px w-14 bg-[#0c403b]/15" />
                  </div>
                  <h3 className="mt-9 max-w-xs font-display text-2xl font-semibold leading-tight tracking-[-0.025em]">{step.title}</h3>
                  <p className="mt-4 text-sm leading-6 text-[#5a6e70]">{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="become-agent" className="relative overflow-hidden bg-[#0d131f] py-24 text-white sm:py-32">
          <div className="absolute -right-32 -top-32 size-[440px] rounded-full border border-[#a8cdc1]/15" />
          <div className="absolute -right-12 -top-12 size-[260px] rounded-full border border-[#d2b880]/15" />
          <div className="container relative grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <div className="relative mx-auto w-full max-w-[440px]">
              <div className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#0d131f] shadow-[0_30px_80px_rgba(0,0,0,0.28)]">
                <img
                  src="/manus-storage/vaca-logo-lockup_77f5c24d.png"
                  alt="Vaca Travels & Getaways LLC"
                  className="h-auto w-full object-contain"
                />
              </div>
              <div className="absolute -bottom-6 -right-3 rounded-2xl border border-white/10 bg-[#172231] px-5 py-4 shadow-xl sm:-right-8">
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[#a8cdc1]">Start the conversation</p>
                <p className="mt-1 font-display text-xl">No pressure. Real answers.</p>
              </div>
            </div>

            <div>
              <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.23em] text-[#a8cdc1]">
                <span className="h-px w-10 bg-[#a8cdc1]" />
                Become a travel agent
              </p>
              <h2 className="mt-6 max-w-3xl font-display text-5xl font-medium leading-[0.92] tracking-[-0.045em] sm:text-6xl lg:text-7xl">
                Love travel? Explore where it could <span className="italic text-[#d2b880]">take you.</span>
              </h2>
              <p className="mt-7 max-w-2xl text-base leading-7 text-white/67">
                Interested in building a path in travel? Connect directly with Vaca Travels & Getaways LLC to learn about current opportunities, ask questions, and understand the next steps before deciding whether it’s right for you.
              </p>

              <div className="mt-9 grid gap-4 sm:grid-cols-3">
                {[
                  [BriefcaseBusiness, "Explore the opportunity"],
                  [Laptop, "Ask real questions"],
                  [UsersRound, "Get clear next steps"],
                ].map(([Icon, label]) => {
                  const AgentIcon = Icon as typeof BriefcaseBusiness;
                  return (
                    <div key={label as string} className="rounded-xl border border-white/10 bg-white/[0.045] p-4">
                      <AgentIcon className="size-5 text-[#a8cdc1]" strokeWidth={1.7} />
                      <p className="mt-4 text-xs font-bold leading-5 text-white/78">{label as string}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a
                  href={smsLink("Hi Vaca Travels! I’m interested in becoming a travel agent. Please send me more information about the opportunity and next steps.")}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#a8cdc1] px-6 text-sm font-extrabold text-[#0d131f] transition hover:bg-[#c9e2d9] active:scale-[0.97]"
                >
                  <MessageCircle className="size-4" />
                  Ask about becoming an agent
                </a>
                <a
                  href={`mailto:${EMAIL}?subject=${encodeURIComponent("Become a Travel Agent Inquiry")}`}
                  className="button-secondary-light"
                >
                  <Mail className="size-4" />
                  Email recruitment inquiry
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="section-pad relative overflow-hidden bg-[#f8f3e8]">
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
                <div className="absolute -bottom-7 -right-4 max-w-[250px] rounded-[1.1rem] bg-[#947047] p-6 text-white shadow-2xl sm:-right-8 sm:p-7">
                  <Headphones className="size-6 text-[#e7cfa5]" strokeWidth={1.6} />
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
                      <div key={title as string} className="flex gap-4 border-t border-[#0c403b]/12 pt-5">
                        <BenefitIcon className="mt-0.5 size-5 shrink-0 text-[#947047]" strokeWidth={1.8} />
                        <div>
                          <h3 className="font-bold text-[#0c403b]">{title as string}</h3>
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

        <section id="contact" className="relative overflow-hidden bg-[#947047] py-20 text-white sm:py-24">
          <div className="absolute -left-24 -top-28 size-72 rounded-full border border-white/15" />
          <div className="absolute -left-12 -top-16 size-48 rounded-full border border-white/15" />
          <div className="container relative grid items-center gap-10 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#eeddbc]">Your next favorite memory starts here</p>
              <h2 className="mt-5 max-w-4xl font-display text-5xl font-medium leading-[0.95] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
                Ready when you are.
              </h2>
              <p className="mt-5 max-w-2xl text-base leading-7 text-white/75">
                Call or text to start a no-pressure conversation about where you’d love to go next.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <a href={`tel:${PHONE_LINK}`} className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[#f8e8c9] px-7 text-sm font-extrabold text-[#0c403b] transition hover:bg-white active:scale-[0.97]">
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

      <footer className="bg-[#062f2a] pb-8 pt-16 text-white">
        <div className="container">
          <div className="grid gap-12 border-b border-white/12 pb-14 md:grid-cols-[1.25fr_0.75fr_1fr]">
            <div>
              <a href="#top" aria-label="Vaca Travels & Getaways LLC home" className="inline-block overflow-hidden rounded-xl">
                <img
                  src="/manus-storage/vaca-logo-lockup_77f5c24d.png"
                  alt="Vaca Travels & Getaways LLC"
                  className="h-auto w-[250px] bg-[#0d131f] object-contain"
                />
              </a>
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
                      className="grid size-10 place-items-center rounded-full border border-white/15 text-white/70 transition hover:border-[#e7cfa5] hover:text-[#e7cfa5]"
                    >
                      <SocialIcon className="size-4" />
                    </a>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e7cfa5]">Explore</p>
              <nav className="mt-6 flex flex-col gap-3 text-sm text-white/65" aria-label="Footer navigation">
                <a href="#offers" className="transition-colors hover:text-white">Featured offers</a>
                <a href="#escapes" className="transition-colors hover:text-white">Escapes</a>
                <a href="#services" className="transition-colors hover:text-white">Services</a>
                <a href="/book-it-yourself" className="transition-colors hover:text-white">Book it yourself</a>
                <a href="/sports-concerts-shows" className="transition-colors hover:text-white">Sports, Concerts &amp; Shows</a>
                <a href="/policies" className="transition-colors hover:text-white">Customer policies</a>
                <a href="#how-it-works" className="transition-colors hover:text-white">How it works</a>
                <a href="#become-agent" className="transition-colors hover:text-white">Become a travel agent</a>
                <a href="#about" className="transition-colors hover:text-white">About us</a>
              </nav>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e7cfa5]">Get in touch</p>
              <div className="mt-6 flex flex-col gap-4 text-sm">
                <a href={`tel:${PHONE_LINK}`} className="flex items-center gap-3 text-white/72 transition-colors hover:text-white">
                  <Phone className="size-4 text-[#e7cfa5]" /> {PHONE_DISPLAY}
                </a>
                <a href={smsLink("Hi Vaca Travels! I have a travel question.")} className="flex items-center gap-3 text-white/72 transition-colors hover:text-white">
                  <MessageCircle className="size-4 text-[#e7cfa5]" /> Text our travel desk
                </a>
                <a href={`mailto:${EMAIL}`} className="flex items-start gap-3 break-all text-white/72 transition-colors hover:text-white">
                  <Mail className="mt-0.5 size-4 shrink-0 text-[#e7cfa5]" /> {EMAIL}
                </a>
                <NewsletterSignup />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 pt-7 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p>© {new Date().getFullYear()} Vaca Travels & Getaways LLC. All rights reserved.</p>
              <p className="mt-1">IA Seller of Travel Registration No. 784922</p>
            </div>
            <p>Travel availability and pricing are subject to change until confirmed.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
