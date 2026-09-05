import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Compass,
  CreditCard,
  ExternalLink,
  Globe2,
  Headphones,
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
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const PHONE_DISPLAY = "617-528-0206";
const PHONE_LINK = "+16175280206";
const EMAIL = "Vtng25@vacatravelgetawaysllc.com";

function smsLink(message: string) {
  return `sms:${PHONE_LINK}?&body=${encodeURIComponent(message)}`;
}

function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount / 100);
}

export default function BookItYourself() {
  const { user, loading: authLoading, isAuthenticated, logout } = useAuth();
  const [confirmAttempted, setConfirmAttempted] = useState(false);
  const utils = trpc.useUtils();

  const plansQuery = trpc.subscription.plans.useQuery(undefined, {
    refetchOnWindowFocus: false,
  });
  const statusQuery = trpc.subscription.status.useQuery(undefined, {
    enabled: isAuthenticated,
    retry: false,
    refetchOnWindowFocus: true,
  });

  const checkoutMutation = trpc.subscription.createCheckout.useMutation({
    onSuccess: ({ url }) => {
      toast.success("Opening secure Stripe checkout");
      window.open(url, "_blank", "noopener,noreferrer");
    },
    onError: error => toast.error(error.message || "Checkout could not be opened"),
  });

  const portalMutation = trpc.subscription.createPortal.useMutation({
    onSuccess: ({ url }) => {
      toast.success("Opening your secure billing portal");
      window.open(url, "_blank", "noopener,noreferrer");
    },
    onError: error => toast.error(error.message || "Billing portal could not be opened"),
  });

  const plannerMutation = trpc.subscription.openPlanner.useMutation({
    onSuccess: ({ url }) => {
      toast.success("Opening your subscriber planner");
      window.open(url, "_blank", "noopener,noreferrer");
    },
    onError: error => {
      void utils.subscription.status.invalidate();
      toast.error(error.message || "Planner access could not be verified");
    },
  });

  const confirmCheckoutMutation = trpc.subscription.confirmCheckout.useMutation({
    onSuccess: async () => {
      await utils.subscription.status.invalidate();
      const url = new URL(window.location.href);
      url.searchParams.delete("checkout");
      url.searchParams.delete("session_id");
      window.history.replaceState({}, "", url.toString());
      toast.success("Subscription confirmed. Your planner access is ready.");
    },
    onError: error => toast.error(error.message || "We could not confirm the checkout yet"),
  });

  useEffect(() => {
    if (!isAuthenticated || confirmAttempted) return;
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    if (params.get("checkout") !== "success" || !sessionId) return;

    setConfirmAttempted(true);
    confirmCheckoutMutation.mutate({ sessionId });
  }, [confirmAttempted, isAuthenticated, confirmCheckoutMutation]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("checkout") === "cancelled") {
      toast.message("Checkout was cancelled. No subscription change was made.");
      params.delete("checkout");
      const query = params.toString();
      window.history.replaceState({}, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
    }
  }, []);

  const subscription = statusQuery.data;
  const hasAccess = Boolean(subscription?.hasAccess);
  const isOwnerAccess = subscription?.status === "admin";
  const subscriptionLoading = isAuthenticated && statusQuery.isLoading;

  const scrollToMembership = () => {
    document.getElementById("membership")?.scrollIntoView({ behavior: "smooth" });
  };

  const handlePrimaryAction = () => {
    if (authLoading || subscriptionLoading) return;
    if (!isAuthenticated) {
      startLogin();
      return;
    }
    if (hasAccess) {
      plannerMutation.mutate();
      return;
    }
    scrollToMembership();
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f7f3ea] text-[#17383a]">
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-white px-5 py-3 text-sm font-bold text-[#123d40] shadow-xl transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      <div className="bg-[#0d131f] text-white">
        <div className="container flex min-h-10 items-center justify-between gap-4 py-2 text-[0.64rem] font-bold uppercase tracking-[0.14em] sm:text-xs">
          <span className="hidden items-center gap-2 text-white/65 sm:flex">
            <Compass className="size-3.5 text-[#40d3d0]" />
            Subscriber travel planner
          </span>
          <a href="/" className="mx-auto inline-flex items-center gap-2 text-[#f1c98d] transition-colors hover:text-white sm:mx-0">
            <ArrowLeft className="size-3.5" /> Back to Vaca Travels
          </a>
        </div>
      </div>

      <header className="border-b border-[#123d40]/10 bg-[#f7f3ea]/95 backdrop-blur-xl">
        <div className="container flex min-h-[82px] items-center justify-between gap-5 py-3">
          <a href="/" className="group flex min-w-0 items-center gap-3" aria-label="Vaca Travels & Getaways LLC home">
            <img
              src="/manus-storage/vaca-logo-monogram_51136280.png"
              alt=""
              className="size-11 shrink-0 rounded-[0.65rem] object-cover shadow-sm transition-transform duration-200 group-hover:-rotate-3"
            />
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-display text-base font-semibold text-[#123d40] sm:text-lg">Vaca Travels & Getaways LLC</span>
              <span className="mt-1 block text-[0.48rem] font-bold uppercase tracking-[0.23em] text-[#8b6545] sm:text-[0.52rem]">Book it yourself</span>
            </span>
          </a>

          <div className="flex items-center gap-2 sm:gap-3">
            {authLoading ? (
              <span className="grid size-11 place-items-center text-[#123d40]/50" aria-label="Checking account">
                <Loader2 className="size-4 animate-spin" />
              </span>
            ) : isAuthenticated ? (
              <>
                <span className="hidden max-w-[170px] truncate text-sm font-semibold text-[#496366] lg:block">{user?.name || user?.email || "Traveler"}</span>
                {hasAccess && !isOwnerAccess && (
                  <button type="button" onClick={() => portalMutation.mutate()} disabled={portalMutation.isPending} className="button-outline hidden sm:inline-flex">
                    {portalMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : <CreditCard className="size-4" />}
                    Billing
                  </button>
                )}
                {hasAccess && (
                  <a href="/member" className="button-outline hidden sm:inline-flex">
                    <Compass className="size-4" /> My planner
                  </a>
                )}
                <button type="button" onClick={() => void logout()} className="grid size-11 place-items-center rounded-full border border-[#123d40]/15 text-[#123d40] transition hover:bg-white" aria-label="Sign out">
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
      </header>

      <main id="main-content">
        <section className="relative isolate min-h-[690px] overflow-hidden bg-[#0d2430]">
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
                Adventure is yours to <span className="italic text-[#f1c98d]">book.</span>
              </h1>
              <p className="mt-8 max-w-xl text-base leading-7 text-white/76 sm:text-lg sm:leading-8">
                Subscribe to browse expedition cruises, compare itineraries, check dates and rates, and reserve directly through our partner booking experience.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={handlePrimaryAction} disabled={authLoading || subscriptionLoading} className="button-accent">
                  {authLoading || subscriptionLoading ? (
                    <><Loader2 className="size-4 animate-spin" /> Checking access</>
                  ) : hasAccess ? (
                    <>Open subscriber planner <ArrowUpRight className="size-4" /></>
                  ) : isAuthenticated ? (
                    <>Choose a membership <ArrowRight className="size-4" /></>
                  ) : (
                    <><LockKeyhole className="size-4" /> Sign in to subscribe</>
                  )}
                </button>
                <a href={smsLink("Hi Vaca Travels! I’d like help choosing a National Geographic–Lindblad expedition.")} className="button-secondary-light">
                  <MessageCircle className="size-4" /> Ask us first
                </a>
              </div>
              <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-white/52">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
                Secure subscription checkout and billing are managed by Stripe.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-[#f1c98d] py-4 text-[#123d40]" aria-label="Planner benefits summary">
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

        <section id="membership" className="section-pad scroll-mt-8 bg-[#ebe3d6]">
          <div className="container">
            <div className="mx-auto max-w-3xl text-center">
              <p className="eyebrow justify-center before:hidden">Planner membership</p>
              <h2 className="section-title mt-5">Choose how you want to <span className="italic text-[#b8623e]">explore.</span></h2>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-[#496366]">
                Both options unlock the same subscriber planner and partner booking access. Choose the billing schedule that fits you.
              </p>
            </div>

            {plansQuery.data?.[0]?.testMode && (
              <div className="mx-auto mt-9 flex max-w-3xl items-start gap-3 rounded-2xl border border-[#b8623e]/20 bg-[#fff8e8] px-5 py-4 text-left text-xs leading-5 text-[#744b38]">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#b8623e]" />
                <span><strong>Stripe sandbox is active.</strong> Checkout is for testing only and will not create a real charge. Live billing will begin only after the payment account is activated.</span>
              </div>
            )}

            {subscriptionLoading || confirmCheckoutMutation.isPending ? (
              <div className="mx-auto mt-14 flex max-w-2xl items-center justify-center gap-3 rounded-2xl bg-white/65 px-6 py-14 text-sm font-semibold text-[#496366]">
                <Loader2 className="size-5 animate-spin text-[#b8623e]" /> Confirming your membership status…
              </div>
            ) : hasAccess ? (
              <div className="mx-auto mt-14 max-w-3xl overflow-hidden rounded-[1.5rem] bg-[#123d40] p-8 text-white shadow-[0_24px_70px_rgba(18,61,64,0.18)] sm:p-12">
                <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#40d3d0]/12 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#7ee5e1]">
                      <Check className="size-3.5" strokeWidth={3} /> {isOwnerAccess ? "Owner access" : "Membership active"}
                    </span>
                    <h3 className="mt-6 font-display text-4xl font-medium tracking-[-0.035em]">Your planner is ready.</h3>
                    <p className="mt-4 max-w-xl text-sm leading-6 text-white/65">
                      {isOwnerAccess
                        ? "Your owner account can review the subscriber planner without a paid subscription."
                        : subscription?.cancelAtPeriodEnd
                        ? "Your access remains active through the end of the current billing period."
                        : "Open the subscriber experience or manage your plan and payment method securely through Stripe."}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-3">
                    <a href="/member" className="button-secondary-light justify-center">
                      <Compass className="size-4" /> My saved trips
                    </a>
                    <button type="button" onClick={() => plannerMutation.mutate()} disabled={plannerMutation.isPending} className="button-accent justify-center">
                      {plannerMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : <ArrowUpRight className="size-4" />}
                      Open planner
                    </button>
                    {!isOwnerAccess && (
                      <button type="button" onClick={() => portalMutation.mutate()} disabled={portalMutation.isPending} className="button-secondary-light justify-center">
                        {portalMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : <CreditCard className="size-4" />}
                        Manage billing
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <>
                {!isAuthenticated && (
                  <div className="mx-auto mt-10 flex max-w-2xl items-center justify-center gap-3 rounded-full border border-[#123d40]/10 bg-[#f7f3ea] px-5 py-3 text-center text-xs font-bold text-[#496366]">
                    <LockKeyhole className="size-4 shrink-0 text-[#b8623e]" /> Sign in is required before secure checkout.
                  </div>
                )}
                <div className="mx-auto mt-8 grid max-w-4xl gap-5 lg:grid-cols-2">
                  {(plansQuery.data ?? []).map((plan, index) => (
                    <article key={plan.key} className={`relative flex flex-col rounded-[1.5rem] p-8 shadow-[0_18px_55px_rgba(18,61,64,0.09)] sm:p-10 ${index === 1 ? "bg-[#123d40] text-white" : "bg-[#f7f3ea] text-[#123d40]"}`}>
                      {index === 1 && (
                        <span className="absolute right-7 top-7 inline-flex items-center gap-2 rounded-full bg-[#f1c98d] px-3 py-1.5 text-[0.62rem] font-extrabold uppercase tracking-[0.15em] text-[#123d40]">
                          <Sparkles className="size-3" /> Best value
                        </span>
                      )}
                      <p className={`text-xs font-extrabold uppercase tracking-[0.2em] ${index === 1 ? "text-[#8ed5de]" : "text-[#b8623e]"}`}>{plan.name}</p>
                      <div className="mt-7 flex items-end gap-2">
                        <span className="font-display text-6xl font-medium tracking-[-0.05em]">{formatPrice(plan.unitAmount, plan.currency)}</span>
                        <span className={`pb-2 text-sm ${index === 1 ? "text-white/55" : "text-[#5a6e70]"}`}>/{plan.interval}</span>
                      </div>
                      <p className={`mt-5 text-sm leading-6 ${index === 1 ? "text-white/64" : "text-[#5a6e70]"}`}>{plan.description}</p>
                      <ul className="mt-8 flex flex-col gap-3 text-sm font-semibold">
                        {[
                          "Subscriber-only planner access",
                          "Expedition dates, rates, ships, and itineraries",
                          "Direct partner booking experience",
                          "Vaca Travels phone, text, and email support",
                          "Secure self-service billing management",
                        ].map(feature => (
                          <li key={feature} className="flex items-start gap-3">
                            <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${index === 1 ? "bg-[#f1c98d] text-[#123d40]" : "bg-[#123d40] text-[#f1c98d]"}`}>
                              <Check className="size-3" strokeWidth={3} />
                            </span>
                            {feature}
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        onClick={() => isAuthenticated ? checkoutMutation.mutate({ priceId: plan.priceId }) : startLogin()}
                        disabled={checkoutMutation.isPending}
                        className={`mt-10 inline-flex min-h-13 items-center justify-center gap-2 rounded-full px-6 text-sm font-extrabold transition active:scale-[0.97] ${index === 1 ? "bg-[#f1c98d] text-[#123d40] hover:bg-white" : "bg-[#123d40] text-white hover:bg-[#19565a]"}`}
                      >
                        {checkoutMutation.isPending && checkoutMutation.variables?.priceId === plan.priceId ? (
                          <><Loader2 className="size-4 animate-spin" /> Opening checkout</>
                        ) : isAuthenticated ? (
                          <>Subscribe securely <ArrowUpRight className="size-4" /></>
                        ) : (
                          <><LockKeyhole className="size-4" /> Sign in to subscribe</>
                        )}
                      </button>
                    </article>
                  ))}
                </div>
                <p className="mx-auto mt-7 max-w-3xl text-center text-xs leading-5 text-[#66797a]">
                  Subscriptions renew automatically until canceled. Manage payment methods or cancel through the Stripe-hosted billing portal after subscribing. Prices shown in USD. By subscribing, you agree to the <a href="/subscription-policy" className="font-bold underline underline-offset-2">Subscription</a>, <a href="/cancellation-policy" className="font-bold underline underline-offset-2">Cancellation</a>, and <a href="/refund-policy" className="font-bold underline underline-offset-2">Refund</a> policies.
                </p>
              </>
            )}
          </div>
        </section>

        <section className="section-pad bg-[#f7f3ea]">
          <div className="container">
            <div className="mx-auto max-w-3xl text-center">
              <p className="eyebrow justify-center before:hidden">Your trip, your pace</p>
              <h2 className="section-title mt-5">Three simple steps to <span className="italic text-[#b8623e]">go farther.</span></h2>
            </div>
            <div className="mt-14 grid gap-5 lg:grid-cols-3">
              {[
                { number: "01", icon: Globe2, title: "Find your destination", description: "Explore Antarctica, Alaska, the Galápagos, Iceland, the South Pacific, and more extraordinary places." },
                { number: "02", icon: Map, title: "Compare the journey", description: "Review itineraries, ships, departure dates, trip lengths, current rates, and special offers in one place." },
                { number: "03", icon: ShieldCheck, title: "Reserve with confidence", description: "Complete your booking directly, or pause and contact Vaca Travels when you want personal guidance." },
              ].map(({ number, icon: Icon, title, description }) => (
                <article key={number} className="rounded-[1.35rem] border border-[#123d40]/10 bg-white/55 p-7 shadow-[0_16px_45px_rgba(18,61,64,0.06)] sm:p-9">
                  <div className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-full bg-[#123d40] text-[#f1c98d]"><Icon className="size-5" strokeWidth={1.7} /></span>
                    <span className="font-display text-4xl italic text-[#b8623e]">{number}</span>
                  </div>
                  <h3 className="mt-9 font-display text-3xl font-semibold leading-none tracking-[-0.025em]">{title}</h3>
                  <p className="mt-4 text-sm leading-6 text-[#5a6e70]">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#123d40] py-24 text-white">
          <div className="container grid items-center gap-10 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#f1c98d]">Prefer a human touch?</p>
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

      <footer className="bg-[#082f32] pb-8 pt-14 text-white">
        <div className="container">
          <div className="grid gap-10 border-b border-white/12 pb-12 md:grid-cols-[1.2fr_0.8fr]">
            <div>
              <a href="/" aria-label="Vaca Travels & Getaways LLC home" className="inline-block overflow-hidden rounded-xl">
                <img src="/manus-storage/vaca-logo-lockup_77f5c24d.png" alt="Vaca Travels & Getaways LLC" className="h-auto w-[240px] bg-[#0d131f] object-contain" />
              </a>
              <p className="mt-6 max-w-md text-sm leading-6 text-white/58">Book independently when you want to, and reach a real travel professional when you need one.</p>
            </div>
            <div className="md:justify-self-end">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f1c98d]">Contact</p>
              <div className="mt-6 flex flex-col gap-4 text-sm text-white/68">
                <a href={`tel:${PHONE_LINK}`} className="flex items-center gap-3 hover:text-white"><Phone className="size-4 text-[#f1c98d]" /> {PHONE_DISPLAY}</a>
                <a href={smsLink("Hi Vaca Travels! I have an expedition question.")} className="flex items-center gap-3 hover:text-white"><MessageCircle className="size-4 text-[#f1c98d]" /> Text our travel desk</a>
                <a href={`mailto:${EMAIL}`} className="flex items-center gap-3 break-all hover:text-white"><Mail className="size-4 shrink-0 text-[#f1c98d]" /> {EMAIL}</a>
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
