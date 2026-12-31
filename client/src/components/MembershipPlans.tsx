import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { ArrowUpRight, Check, Compass, CreditCard, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";

const MEMBERSHIP_MAILTO = "mailto:Vtng25@vacatravelgetawaysllc.com?subject=Planner%20membership";

export default function MembershipPlans() {
  const { isAuthenticated, loading: authLoading, user } = useAuth();
  const utils = trpc.useUtils();
  const catalog = trpc.subscription.plans.useQuery();
  const status = trpc.subscription.status.useQuery(undefined, { enabled: isAuthenticated, retry: false });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const confirmationAttempt = useRef<string | null>(null);
  useEffect(() => {
    if (window.location.hash === "#membership") {
      const frame = requestAnimationFrame(() => document.getElementById("membership")?.scrollIntoView());
      return () => cancelAnimationFrame(frame);
    }
  }, []);
  const confirmation = trpc.subscription.confirmCheckout.useMutation({
    onSuccess: async () => { await utils.subscription.status.invalidate(); toast.success("Membership confirmed. Your planner is ready."); },
    onError: error => toast.error(error.message),
  });
  useEffect(() => {
    if (!isAuthenticated) return;
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    if (params.get("checkout") === "success" && sessionId?.startsWith("cs_") && confirmationAttempt.current !== sessionId) {
      confirmationAttempt.current = sessionId;
      confirmation.mutate({ sessionId });
    }
  }, [isAuthenticated, confirmation.mutate]);

  const checkout = trpc.subscription.createCheckout.useMutation();
  const portal = trpc.subscription.createPortal.useMutation();
  const openBilling = () => {
    const popup = window.open("about:blank", "_blank");
    if (popup) popup.opener = null;
    portal.mutate(undefined, {
      onSuccess: ({ url }) => { if (popup) popup.location.replace(url); else toast.error("Please allow pop-ups to open Stripe billing."); },
      onError: error => { popup?.close(); toast.error(error.message); },
    });
  };
  const choosePlan = (priceId: string) => {
    if (!isAuthenticated) { window.location.href = MEMBERSHIP_MAILTO; return; }
    if (!acceptedTerms) { toast.error("Please review and accept the trial and renewal terms."); return; }
    const popup = window.open("about:blank", "_blank");
    if (popup) popup.opener = null;
    checkout.mutate({ priceId, acceptedTerms: true }, {
      onSuccess: ({ url }) => {
        if (popup) { popup.location.replace(url); toast.info("Opening secure Stripe Checkout."); }
        else toast.error("Please allow pop-ups, then try again to open secure Checkout.");
      },
      onError: error => { popup?.close(); toast.error(error.message); },
    });
  };
  const checking = authLoading || (isAuthenticated && status.isLoading);
  const unavailable = status.isError || status.data?.status === "unavailable";
  const owner = user?.role === "admin";
  const trialEligible = !isAuthenticated || status.data?.trialEligible === true;
  const hasAccess = status.data?.hasAccess;
  const existing = isAuthenticated && status.data && !["none", "canceled", "incomplete_expired", "unavailable"].includes(status.data.status);

  return (
    <section id="membership" className="section-pad scroll-mt-8 bg-[#f8f3e8]">
      <div className="container">
        <div className="max-w-3xl">
          <p className="eyebrow">Planner memberships · 30 days free</p>
          <h2 className="section-title mt-5">Make room for <span className="italic text-[#947047]">your next journey.</span></h2>
          <p className="mt-6 text-base leading-7 text-[#496366]">Try either planner plan free for 30 days if this is your first eligible membership. Save and edit trips and private planning notes while your membership is active or trialing. Expedition browsing and booking remain free.</p>
        </div>
        {catalog.data?.isTestMode && <p role="status" className="mt-8 rounded-lg border border-[#947047]/30 bg-[#eee2cb] p-4 text-sm leading-6 text-[#0c403b]"><strong>Stripe test mode:</strong> checkout is a sandbox simulation and does not collect real payments.</p>}
        {confirmation.isPending && <p role="status" className="mt-6 flex items-center gap-2 text-sm"><Loader2 className="size-4 animate-spin" /> Confirming your membership…</p>}
        {checking ? <p role="status" className="mt-8 flex items-center gap-2 text-sm"><Loader2 className="size-4 animate-spin" /> Checking your account…</p> : hasAccess || existing ? (
          <div className="booking-planner-card mt-8 rounded-xl bg-[#0c403b] p-8 text-white">
            <Compass className="size-7 text-[#e7cfa5]" />
            <h3 className="mt-5 font-display text-3xl">{owner ? "Owner planner access" : status.data?.status === "trialing" ? "Your 30-day trial is active" : hasAccess ? "Your planner membership" : "Manage your existing membership"}</h3>
            {status.data?.trialEnd && <p className="mt-4 text-sm leading-6 text-white/75">Trial ends {new Date(status.data.trialEnd).toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" })}. {status.data.cancelAtPeriodEnd ? "Cancellation is scheduled." : "Cancel before the trial ends to avoid the standard renewal charge."}</p>}
            {!owner && <p className="mt-3 text-sm text-white/70">Status: {status.data?.status}{status.data?.cancelAtPeriodEnd ? " · Cancellation scheduled" : ""}. Existing-subscription billing adjustments are handled separately; this website does not apply them automatically.</p>}
            <div className="mt-6 flex flex-wrap gap-3"><a href="/member" className="button-accent">My saved trips <ArrowUpRight className="size-4" /></a>{!owner && <button type="button" onClick={openBilling} disabled={portal.isPending} className="button-secondary-light"><CreditCard className="size-4" /> Manage billing & cancel</button>}</div>
          </div>
        ) : (
          <>
            {isAuthenticated && !trialEligible && !unavailable && <p className="mt-8 text-sm leading-6 text-[#496366]">The introductory trial has already been used for this account or billing email. You may restart at the standard plan price below; another trial is not included.</p>}
            {unavailable && <p role="alert" className="mt-8 text-sm text-red-800">We could not verify your membership. Please try again before starting checkout.</p>}
            {catalog.isError && <p role="alert" className="mt-8 text-sm text-red-800">Plans are temporarily unavailable. Please contact Vaca Travels.</p>}
            {catalog.isLoading && <p role="status" className="mt-8 text-sm">Loading plans…</p>}
            <div className="mt-9 grid gap-6 md:grid-cols-2">
              {catalog.data?.plans.map(plan => (
                <article key={plan.key} className="rounded-xl border border-[#0c403b]/15 bg-white p-7 shadow-[0_16px_45px_rgba(18,61,64,0.06)] sm:p-10">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#947047]">{plan.name}</p>
                  <h3 className="mt-6 font-display text-5xl text-[#0c403b]">${plan.unitAmount / 100}<span className="ml-1 font-sans text-sm text-[#496366]">/{plan.interval === "month" ? "month" : "year"}</span></h3>
                  <p className="mt-4 text-sm font-semibold text-[#0c403b]">{trialEligible ? `First ${catalog.data?.trialDays ?? 30} days free, then standard-price automatic renewal.` : "Standard-price automatic renewal. No repeat trial."}</p>
                  <ul className="mt-6 space-y-3 text-sm text-[#496366]">{["Save and edit trips", "Private planning notes", "View existing records after cancellation"].map(benefit => <li key={benefit} className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-[#947047]" /> {benefit}</li>)}</ul>
                  <button type="button" disabled={checking || checkout.isPending || unavailable || (isAuthenticated && !acceptedTerms)} onClick={() => choosePlan(plan.priceId)} className="button-primary mt-8 w-full disabled:opacity-50">{checkout.isPending ? <Loader2 className="size-4 animate-spin" /> : !isAuthenticated ? <Mail className="size-4" /> : <ArrowUpRight className="size-4" />}{!isAuthenticated ? "Contact us to join" : trialEligible ? "Start 30-day free trial" : "Subscribe at standard price"}</button>
                </article>
              ))}
            </div>
            <label className="mt-7 flex max-w-4xl items-start gap-3 text-sm leading-6 text-[#496366]"><input type="checkbox" checked={acceptedTerms} onChange={event => setAcceptedTerms(event.target.checked)} className="mt-1 size-4 shrink-0 accent-[#0c403b]" /><span>I agree to the <a href="/subscription-policy" className="font-semibold underline">subscription policy</a> and <a href="/cancellation-policy" className="font-semibold underline">cancellation terms</a>. If eligible, my 30-day free trial automatically renews at <strong>$99/month or $250/year</strong> for my selected plan unless I cancel before it ends. If I have already used a trial, the standard charge begins at checkout. Travel purchases are separate.</span></label>
          </>
        )}
        <p className="mt-7 max-w-4xl text-xs leading-6 text-[#496366]">One introductory trial per eligible account or billing email, across both plans. The Black Friday 50% agency travel promotion does not reduce membership prices. Cancel through Stripe billing or contact us before the next charge. <a href="/refund-policy" className="underline">Refund policy</a>. Existing saved trips and notes stay private and remain viewable after membership ends.</p>
      </div>
    </section>
  );
}
