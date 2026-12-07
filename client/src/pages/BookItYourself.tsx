import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { EXPEDITIONS_PARTNER_URL } from "@shared/booking";
import MembershipPlans from "@/components/MembershipPlans";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Compass,
  Globe2,
  Ghost,
  Loader2,
  LockKeyhole,
  LogOut,
  Mail,
  Map,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  ShipWheel,
} from "lucide-react";

const PHONE_DISPLAY = "617-528-0206";
const PHONE_LINK = "+16175280206";
const EMAIL = "Vtng25@vacatravelgetawaysllc.com";

function smsLink(message: string) {
  return `sms:${PHONE_LINK}?&body=${encodeURIComponent(message)}`;
}

export default function BookItYourself() {
  const { user, loading: authLoading, isAuthenticated, logout } = useAuth();

  return (
    <div className="luxury-site booking-page min-h-screen overflow-x-hidden bg-[#f8f3e8] text-[#123d37]">
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-white px-5 py-3 text-sm font-bold text-[#0c403b] shadow-xl transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      <div className="bg-[#0d131f] text-white">
        <div className="container flex min-h-10 items-center justify-between gap-4 py-2 text-[0.64rem] font-bold uppercase tracking-[0.14em] sm:text-xs">
          <span className="hidden items-center gap-2 text-white/65 sm:flex">
            <Compass className="size-3.5 text-[#a8cdc1]" />
            Book it yourself
          </span>
          <a href="/" className="mx-auto inline-flex items-center gap-2 text-[#e7cfa5] transition-colors hover:text-white sm:mx-0">
            <ArrowLeft className="size-3.5" /> Back to Vaca Travels
          </a>
        </div>
      </div>

      <header className="border-b border-[#0c403b]/10 bg-[#f8f3e8]/95 backdrop-blur-xl">
        <div className="container flex min-h-[82px] items-center justify-between gap-5 py-3">
          <a href="/" className="group flex min-w-0 items-center gap-3" aria-label="Vaca Travels & Getaways LLC home">
            <img
              src="/manus-storage/vaca-logo-monogram_51136280.png"
              alt="Vaca Travels & Getaways LLC logo"
              className="size-11 shrink-0 rounded-[0.65rem] object-cover shadow-sm transition-transform duration-200 group-hover:-rotate-3"
            />
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-display text-base font-semibold text-[#0c403b] sm:text-lg">Vaca Travels & Getaways LLC</span>
              <span className="mt-1 block text-[0.48rem] font-bold uppercase tracking-[0.23em] text-[#856841] sm:text-[0.52rem]">Book it yourself</span>
            </span>
          </a>

          <div className="flex items-center gap-2 sm:gap-3">
            {authLoading ? (
              <span className="grid size-11 place-items-center text-[#0c403b]/50" aria-label="Checking account">
                <Loader2 className="size-4 animate-spin" />
              </span>
            ) : isAuthenticated ? (
              <>
                <span className="hidden max-w-[170px] truncate text-sm font-semibold text-[#496366] lg:block">{user?.name || user?.email || "Traveler"}</span>
                <a href="/member" className="button-outline hidden sm:inline-flex">
                  <Compass className="size-4" /> My planner
                </a>
                <button type="button" onClick={() => void logout()} className="grid size-11 place-items-center rounded-full border border-[#0c403b]/15 text-[#0c403b] transition hover:bg-white" aria-label="Sign out">
                  <LogOut className="size-4" />
                </button>
              </>
            ) : (
              <button type="button" onClick={startLogin} className="button-outline">
                <LockKeyhole className="size-4" /> Sign in
              </button>
            )}
            <a href={`tel:${PHONE_LINK}`} className="button-primary hidden md:inline-flex">
              <Phone className="size-4" /> {PHONE_DISPLAY}
            </a>
          </div>
        </div>
        <nav className="container flex items-center justify-center gap-5 pb-4 text-sm font-semibold text-[#234c4f]" aria-label="Primary navigation">
          <a href="/book-it-yourself" className="whitespace-nowrap transition-colors hover:text-[#c06e43]">Book it yourself</a>
          <a href="/sports-concerts-shows" className="whitespace-nowrap transition-colors hover:text-[#c06e43]">Sports &amp; Shows</a>
        </nav>
      </header>

      <main id="main-content">
        <section className="luxury-expedition-hero relative isolate min-h-[690px] overflow-hidden bg-[#0d2430]">
          <Ghost aria-hidden="true" className="halloween-decoration" strokeWidth={1.2} />
          <img
            src="/manus-storage/expedition-hero_a68201ff.jpg"
            alt="An expedition ship sailing through a glacier-lined polar fjord"
            className="absolute inset-0 h-full w-full object-cover object-[68%_center]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,25,34,0.98)_0%,rgba(7,25,34,0.9)_38%,rgba(7,25,34,0.3)_70%,rgba(7,25,34,0.08)_100%)]" />
          <div className="hero-grain absolute inset-0 opacity-20" />
          <div className="container relative flex min-h-[690px] items-center py-20">
            <div className="max-w-3xl text-white">
              <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.23em] text-[#8ed5de]">
                <span className="h-px w-10 bg-[#8ed5de]" />
                National Geographic–Lindblad Expeditions
              </p>
              <h1 className="mt-7 max-w-[760px] font-display text-[clamp(3.7rem,7.6vw,7.3rem)] font-medium leading-[0.84] tracking-[-0.055em]">
                Adventure is yours to <span className="italic text-[#e7cfa5]">book.</span>
              </h1>
              <p className="mt-8 max-w-xl text-base leading-7 text-white/76 sm:text-lg sm:leading-8">
                Browse expedition cruises, compare itineraries, check dates and rates, and reserve directly through our partner booking experience.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a href={EXPEDITIONS_PARTNER_URL} target="_blank" rel="noopener noreferrer" className="button-accent" data-booking-link>
                  Explore & book expeditions <ArrowUpRight className="size-4" />
                </a>
                <a href={smsLink("Hi Vaca Travels! I’d like help choosing a National Geographic–Lindblad expedition.")} className="button-secondary-light">
                  <MessageCircle className="size-4" /> Ask us first
                </a>
              </div>
              <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-white/52">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
                No subscription or sign-in is required to browse and book. Travel purchases are paid directly to the partner.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-[#e7cfa5] py-4 text-[#0c403b]" aria-label="Planner benefits summary">
          <div className="container flex flex-wrap items-center justify-center gap-x-9 gap-y-2 text-[0.66rem] font-extrabold uppercase tracking-[0.18em] sm:gap-x-14 sm:text-xs">
            {[
              [Search, "Browse voyages"],
              [CalendarDays, "Compare dates"],
              [ShipWheel, "Choose your ship"],
              [Check, "Book directly"],
            ].map(([Icon, label]) => {
              const ItemIcon = Icon as typeof Search;
              return (
                <span key={label as string} className="flex items-center gap-2.5">
                  <ItemIcon className="size-4" strokeWidth={1.8} /> {label as string}
                </span>
              );
            })}
          </div>
        </section>

        <section id="planner" className="section-pad scroll-mt-8 bg-[#eee2cb]">
          <div className="container grid items-center gap-10 lg:grid-cols-[1fr_0.65fr]">
            <div>
              <p className="eyebrow">Your own space to plan</p>
              <h2 className="section-title mt-5">Keep the details. <span className="italic text-[#947047]">Enjoy the journey.</span></h2>
              <p className="mt-6 max-w-2xl text-base leading-7 text-[#496366]">Keep trips and private planning notes in your personal planner. Sign-in protects your saved information; an active membership or trial enables saving and editing. Your existing records remain viewable after membership ends. Expedition booking does not require sign-in or membership.</p>
            </div>
            <div className="booking-planner-card rounded-[1.5rem] bg-[#0c403b] p-8 text-white sm:p-10">
              <Compass className="size-8 text-[#e7cfa5]" strokeWidth={1.2} />
              <h3 className="mt-7 font-display text-4xl">Your travel planner</h3>
              <p className="mt-4 text-sm leading-6 text-white/70">Saved journeys and ideas, together in one private place.</p>
              {isAuthenticated ? (
                <a href="/member" className="button-accent mt-7 w-full">My saved trips <ArrowUpRight className="size-4" /></a>
              ) : (
                <button type="button" onClick={startLogin} disabled={authLoading} className="button-accent mt-7 w-full"><LockKeyhole className="size-4" /> Sign in to view saved trips</button>
              )}
            </div>
          </div>
        </section>

        <MembershipPlans />

        <section className="section-pad bg-[#f8f3e8]">
          <div className="container">
            <div className="mx-auto max-w-3xl text-center">
              <p className="eyebrow justify-center before:hidden">Your trip, your pace</p>
              <h2 className="section-title mt-5">Three simple steps to <span className="italic text-[#947047]">go farther.</span></h2>
            </div>
            <div className="mt-14 grid gap-5 lg:grid-cols-3">
              {[
                { number: "01", icon: Globe2, title: "Find your destination", description: "Explore Antarctica, Alaska, the Galápagos, Iceland, the South Pacific, and more extraordinary places." },
                { number: "02", icon: Map, title: "Compare the journey", description: "Review itineraries, ships, departure dates, trip lengths, current rates, and special offers in one place." },
                { number: "03", icon: ShieldCheck, title: "Reserve with confidence", description: "Complete your booking directly, or pause and contact Vaca Travels when you want personal guidance." },
              ].map(({ number, icon: Icon, title, description }) => (
                <article key={number} className="rounded-[1.35rem] border border-[#0c403b]/10 bg-white/55 p-7 shadow-[0_16px_45px_rgba(18,61,64,0.06)] sm:p-9">
                  <div className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-full bg-[#0c403b] text-[#e7cfa5]"><Icon className="size-5" strokeWidth={1.7} /></span>
                    <span className="font-display text-4xl italic text-[#947047]">{number}</span>
                  </div>
                  <h3 className="mt-9 font-display text-3xl font-semibold leading-none tracking-[-0.025em]">{title}</h3>
                  <p className="mt-4 text-sm leading-6 text-[#5a6e70]">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#0c403b] py-24 text-white">
          <div className="container grid items-center gap-10 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#e7cfa5]">Prefer a human touch?</p>
              <h2 className="mt-5 max-w-4xl font-display text-5xl font-medium leading-[0.95] tracking-[-0.04em] sm:text-6xl">You never have to plan alone.</h2>
              <p className="mt-5 max-w-2xl text-base leading-7 text-white/67">If expedition choices feel overwhelming, call, text, or email Vaca Travels & Getaways LLC.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <a href={`tel:${PHONE_LINK}`} className="button-accent justify-center"><Phone className="size-4" /> Call {PHONE_DISPLAY}</a>
              <a href={`mailto:${EMAIL}?subject=${encodeURIComponent("Expedition booking help")}`} className="button-secondary-light justify-center"><Mail className="size-4" /> Email for guidance</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#062f2a] pb-8 pt-14 text-white">
        <div className="container">
          <div className="grid gap-10 border-b border-white/12 pb-12 md:grid-cols-[1.2fr_0.8fr]">
            <div>
              <a href="/" aria-label="Vaca Travels & Getaways LLC home" className="inline-block overflow-hidden rounded-xl">
                <img src="/manus-storage/vaca-logo-lockup_77f5c24d.png" alt="Vaca Travels & Getaways LLC" className="h-auto w-[240px] bg-[#0d131f] object-contain" />
              </a>
              <p className="mt-6 max-w-md text-sm leading-6 text-white/58">Book independently when you want to, and reach a real travel professional when you need one.</p>
              <div className="mt-8">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e7cfa5]">Explore</p>
                <nav className="mt-6 flex flex-col gap-3 text-sm text-white/65" aria-label="Footer navigation">
                  <a href="/book-it-yourself" className="transition-colors hover:text-white">Book it yourself</a>
                  <a href="/sports-concerts-shows" className="transition-colors hover:text-white">Sports, Concerts &amp; Shows</a>
                </nav>
              </div>
            </div>
            <div className="md:justify-self-end">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e7cfa5]">Contact</p>
              <div className="mt-6 flex flex-col gap-4 text-sm text-white/68">
                <a href={`tel:${PHONE_LINK}`} className="flex items-center gap-3 hover:text-white"><Phone className="size-4 text-[#e7cfa5]" /> {PHONE_DISPLAY}</a>
                <a href={smsLink("Hi Vaca Travels! I have an expedition question.")} className="flex items-center gap-3 hover:text-white"><MessageCircle className="size-4 text-[#e7cfa5]" /> Text our travel desk</a>
                <a href={`mailto:${EMAIL}`} className="flex items-center gap-3 break-all hover:text-white"><Mail className="size-4 shrink-0 text-[#e7cfa5]" /> {EMAIL}</a>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-3 pt-7 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
            <div><p>© {new Date().getFullYear()} Vaca Travels & Getaways LLC.</p><p className="mt-1">IA Seller of Travel Registration No. 784922</p></div>
            <div className="flex flex-wrap gap-4"><a href="/privacy-policy" className="hover:text-white">Privacy</a><a href="/subscription-policy" className="hover:text-white">Subscriptions</a><a href="/cancellation-policy" className="hover:text-white">Cancellation</a><a href="/refund-policy" className="hover:text-white">Refunds</a></div>
          </div>
        </div>
      </footer>
    </div>
  );
}
