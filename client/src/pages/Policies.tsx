import { ArrowLeft, CreditCard, LockKeyhole, Mail, RefreshCcw, ShieldCheck } from "lucide-react";
import { useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const EMAIL = "Vtng25@vacatravelgetawaysllc.com";
const LAST_UPDATED = "November 30, 2026";

const routeSection: Record<string, string> = {
  "/privacy-policy": "privacy",
  "/subscription-policy": "subscription",
  "/cancellation-policy": "cancellation",
  "/refund-policy": "refunds",
};

export default function Policies() {
  useEffect(() => {
    const section = routeSection[window.location.pathname] || window.location.hash.replace("#", "");
    if (section) requestAnimationFrame(() => document.getElementById(section)?.scrollIntoView());
  }, []);

  return (
    <div className="luxury-site min-h-screen bg-[#f2eadb] text-[#123d37]">
      <header className="sticky top-0 z-40 border-b border-[#0c403b]/10 bg-[#f8f3e8]/95 backdrop-blur-xl">
        <div className="container flex min-h-[78px] items-center justify-between gap-5 py-3">
          <a href="/" className="flex items-center gap-3" aria-label="Vaca Travels & Getaways LLC home">
            <img src="/manus-storage/vaca-logo-monogram_51136280.png" alt="Vaca Travels & Getaways LLC logo" className="size-11 rounded-lg" />
            <span className="leading-tight"><span className="block font-display text-lg font-semibold">Vaca Travels & Getaways LLC</span><span className="mt-1 block text-[0.5rem] font-extrabold uppercase tracking-[0.2em] text-[#856841]">Customer policies</span></span>
          </a>
          <a href="/book-it-yourself" className="button-outline"><ArrowLeft className="size-4" /> Back to planner</a>
        </div>
      </header>

      <main>
        <section className="bg-[#0c403b] py-20 text-white sm:py-28">
          <div className="container grid gap-10 lg:grid-cols-[1fr_0.65fr] lg:items-end">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#e7cfa5]">Clear terms, confident planning</p>
              <h1 className="mt-6 max-w-4xl font-display text-[clamp(4rem,8vw,7.5rem)] font-medium leading-[0.86] tracking-[-0.055em]">Policies made to be <span className="italic text-[#e7cfa5]">understood.</span></h1>
            </div>
            <p className="max-w-xl text-sm leading-7 text-white/65 lg:justify-self-end">These policies explain how planner data is handled, how public Book It Yourself access and optional Planner memberships work, and how trials, billing, cancellations, and refunds are handled.</p>
          </div>
        </section>

        <div className="border-b border-[#0c403b]/10 bg-[#e7cfa5]">
          <nav className="container flex gap-6 overflow-x-auto py-4 text-[0.68rem] font-extrabold uppercase tracking-[0.17em] text-[#0c403b]" aria-label="Policy sections">
            <a href="#privacy" className="whitespace-nowrap">Privacy</a>
            <a href="#subscription" className="whitespace-nowrap">Memberships & billing</a>
            <a href="#cancellation" className="whitespace-nowrap">Cancellation</a>
            <a href="#refunds" className="whitespace-nowrap">Refunds</a>
          </nav>
        </div>

        <div className="container grid gap-10 py-14 lg:grid-cols-[260px_1fr] lg:py-20">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[1.25rem] bg-white/65 p-6 shadow-[0_12px_40px_rgba(18,61,64,0.06)]">
              <p className="text-xs font-extrabold uppercase tracking-[0.17em] text-[#947047]">At a glance</p>
              <dl className="mt-5 space-y-5 text-sm">
                <div><dt className="font-bold text-[#0c403b]">Last updated</dt><dd className="mt-1 text-[#6b7d7e]">{LAST_UPDATED}</dd></div>
                <div><dt className="font-bold text-[#0c403b]">Book It Yourself</dt><dd className="mt-1 text-[#6b7d7e]">No subscription required</dd></div>
                <div><dt className="font-bold text-[#0c403b]">Saved trips & notes</dt><dd className="mt-1 text-[#6b7d7e]">Private to signed-in owners; view or delete existing records without membership</dd></div>
                <div><dt className="font-bold text-[#0c403b]">Saving & editing</dt><dd className="mt-1 text-[#6b7d7e]">Active or trialing Planner membership required</dd></div>
                <div><dt className="font-bold text-[#0c403b]">Optional Planner memberships</dt><dd className="mt-1 text-[#6b7d7e]">Monthly $99/month · Annual $250/year</dd></div>
                <div><dt className="font-bold text-[#0c403b]">Free trial</dt><dd className="mt-1 text-[#6b7d7e]">30 days on either plan for first-time eligible accounts; full-rate automatic renewal unless canceled before the trial ends</dd></div>
                <div><dt className="font-bold text-[#0c403b]">Billing provider</dt><dd className="mt-1 text-[#6b7d7e]">Stripe</dd></div>
              </dl>
              <a href={`mailto:${EMAIL}?subject=${encodeURIComponent("Policy question")}`} className="button-primary mt-7 w-full"><Mail className="size-4" /> Ask a question</a>
            </div>
          </aside>

          <div className="space-y-8">
            <PolicySection id="privacy" icon={ShieldCheck} eyebrow="Privacy policy" title="How we handle your information">
              <p>Vaca Travels & Getaways LLC collects information needed to operate the website, provide the Book It Yourself booking page, maintain your private travel planner, communicate with you, and protect the service. This policy applies to information collected through this website and its member features.</p>
              <h3>Information we collect</h3>
              <p><strong>Account information</strong> may include your name, email address, login identifier, sign-in method, and account timestamps. Account authentication is provided through Manus OAuth. <strong>Planner information</strong> includes destinations, travel dates, trip status, notes, and other content you choose to save. <strong>Subscription information</strong> is limited in our database to Stripe customer and subscription identifiers. Stripe processes payment details; Vaca Travels does not store full card numbers or card security codes.</p>
              <p><strong>Usage and device information</strong> may include browser type, device information, pages viewed, referral details, and interactions with the website. The site uses Meta Pixel and platform analytics to understand site activity and measure marketing performance. These technologies may use cookies or similar identifiers.</p>
              <h3>Newsletter sign-ups</h3>
              <p>If you choose to join our newsletter, we save your email address, the time of consent, the consent wording and version, and the sign-up source privately in this website’s database. Only authorized website administrators can view or export these records. Newsletter sign-up is optional, does not require an account or paid membership, and does not start a Planner subscription. This sign-up feature saves your details; it does not automatically send a welcome email or connect an external email marketing service.</p>
              <p>Newsletter details are used for travel inspiration and newsletter updates you agree to receive. You may withdraw consent or request deletion at any time by emailing <a href={`mailto:${EMAIL}?subject=Newsletter%20unsubscribe`} className="font-semibold underline">{EMAIL}</a> with “Newsletter unsubscribe” in the subject. We retain newsletter details while you remain opted in and as reasonably needed to handle your request. The pop-up uses browser storage to remember dismissal or successful sign-up so it does not repeatedly interrupt you; your email address is not stored in those browser preference flags. You can reopen the form from the homepage footer.</p>
              <h3>How information is used</h3>
              <p>Information is used to authenticate users, provide saved-trip and note features, support public booking access, process optional Planner membership checkout, trials, recurring billing, and billing inquiries, respond to inquiries, maintain security, troubleshoot service issues, improve the website, and measure marketing effectiveness.</p>
              <h3>When information is shared</h3>
              <p>Information may be shared with service providers that support authentication, hosting, databases, analytics, communications, and payments. Stripe receives account and billing information needed when you choose membership checkout or manage billing, including payment details you enter directly with Stripe. Saved trips and planning notes remain private signed-in account data and are not made public by subscribing or canceling. Travel partners receive information only when you choose to visit or transact through their services. Information may also be disclosed when required by law, to protect rights or safety, or in connection with a business transfer.</p>
              <h3>Retention, security, and choices</h3>
              <p>Account and planner information is retained while your account is active and as reasonably needed for operations, legal obligations, dispute resolution, and security. Reasonable administrative and technical safeguards are used, but no internet service can guarantee absolute security. You may request access, correction, or deletion of personal information by emailing us. You may also manage browser cookie settings; disabling cookies can affect sign-in or site features.</p>
              <h3>Children and policy changes</h3>
              <p>The service is not directed to children under 13, and we do not knowingly collect personal information from children under 13. We may update this policy as services or legal requirements change. The updated date at the top of this page identifies the current version.</p>
            </PolicySection>

            <PolicySection id="subscription" icon={CreditCard} eyebrow="Memberships & billing" title="Book freely. Keep your plans private.">
              <p>Book It Yourself expedition booking is available without a subscription or sign-in. Sign-in is required for private saved trips and planning notes. Planner memberships are an optional paid service that supports saving new trips and notes and editing planner records while your membership is active or trialing. Without a membership, signed-in owners can still view their existing saved trips and notes and delete their own records. No membership is required for public expedition booking.</p>
              <h3>Plans and standard pricing</h3>
              <p><strong>Planner Monthly is $99/month</strong>, billed monthly. <strong>Planner Annual is $250/year</strong>, billed annually. These are the full standard recurring rates, plus any applicable taxes. No 50% subscription discount applies. Any Black Friday travel promotion is separate from Planner memberships and does not reduce subscription rates.</p>
              <h3>30-day free trial and automatic renewal</h3>
              <p>Both plans include a <strong>30-day free trial for first-time eligible accounts</strong>. The trial end date and selected recurring plan are shown at checkout. Unless you cancel before the trial ends, Stripe automatically charges the full standard rate of $99 for Planner Monthly or $250 for Planner Annual, plus applicable taxes, at the end of the trial. The subscription then automatically renews at that full rate each month or year, respectively, unless canceled before the next renewal. A free trial is not a discounted paid subscription period.</p>
              <h3>Existing subscriptions</h3>
              <p>This website update does not automatically cancel, refund, or alter any existing Stripe subscription, or apply a 30-days-free billing adjustment. Existing customers should review their current billing terms and manage any ongoing subscription through the existing Stripe billing portal. Contact us if you need help with your subscription or a 30-days-free billing adjustment; this page does not confirm that an adjustment has been applied. Public website access is not a billing cancellation.</p>
              <h3>Authorization and payment</h3>
              <p>By completing membership checkout, including a free-trial signup, you authorize Stripe to charge the payment method on file at the end of the trial unless you cancel before it ends, and on subsequent renewals for the selected full standard recurring amount ($99/month or $250/year), applicable taxes, and any approved plan change. You are responsible for keeping billing information current. An active or trialing membership is required for saving and editing trips and notes, but membership status and billing obligations do not prevent public expedition booking or signed-in owners from viewing or deleting their existing records.</p>
              <h3>Access and acceptable use</h3>
              <p>Private planner access is personal to the signed-in account and may not be resold, transferred, shared outside your household, or used for unlawful activity. Vaca Travels may restrict access to protect the service, investigate misuse, or comply with legal obligations.</p>
              <h3>Service changes</h3>
              <p>Website features may change. Existing billing agreements are not automatically changed by this website update or by public Book It Yourself access. Material changes affecting an existing renewal will be communicated before they take effect when required. Continued use after a disclosed change takes effect constitutes acceptance of the revised terms.</p>
              <ExistingBilling />
            </PolicySection>

            <PolicySection id="cancellation" icon={RefreshCcw} eyebrow="Cancellation policy" title="Cancel without losing the current term">
              <p>You may cancel the Planner membership through the Stripe-hosted billing portal available after signing in. Cancel before the end of the 30-day free trial to avoid the first paid subscription charge. For a paid membership, cancellation normally takes effect at the end of the current paid billing period. Saving and editing access ends when your trial or paid membership access ends, as confirmed in Stripe. Public expedition booking remains available, and signed-in owners can still view or delete their existing saved trips and notes without a membership.</p>
              <h3>How to cancel</h3>
              <p>Use <strong>Manage existing billing</strong> in the membership section above after signing in, and follow the cancellation instructions in Stripe. A cancellation is complete when Stripe displays or sends confirmation. If you cannot access the portal, email us before the trial ends or the renewal date so we can help locate the subscription.</p>
              <h3>Renewal timing</h3>
              <p>During a free trial, cancel before the trial end date shown at checkout or in Stripe to avoid automatic conversion to the full standard paid rate. After the trial, cancel before the next renewal charge is processed. Cancellation does not reverse a charge that has already completed. Deleting saved trips, signing out, or stopping use of the planner does not cancel billing.</p>
              <h3>Data after cancellation</h3>
              <p>Canceling a trial or paid membership does not delete your saved trips or notes, make them public, or remove public booking access. Existing records remain readable to their signed-in owners, who may delete their own trips and notes regardless of billing status. Only saving and editing access ends when trial or paid membership access ends. Account and planner records are handled under the privacy policy above. You may separately request deletion of personal information by email.</p>
            </PolicySection>

            <PolicySection id="refunds" icon={LockKeyhole} eyebrow="Refund policy" title="Digital membership charges are generally final">
              <p>No subscription fee is charged during an eligible 30-day free trial. Cancel before the trial ends to avoid the first paid charge. After the trial, Planner subscription charges at the full standard rate are generally non-refundable once processed because access to paid digital membership features begins with the paid term. Canceling stops future renewals but does not create a prorated refund for unused time in the current billing period.</p>
              <h3>Billing errors and legal rights</h3>
              <p>If you believe a charge is duplicated, unauthorized, or caused by a technical billing error, contact us within seven days of the charge. Include the account email, charge date, and a description of the issue. Requests are reviewed individually. Approved refunds are returned to the original payment method. Nothing in this policy limits refund rights that cannot legally be waived.</p>
              <h3>Travel purchases are separate</h3>
              <p>Book It Yourself website access does not include cruises, flights, hotels, tours, insurance, or other travel purchases. Refunds, changes, cancellations, and credits for travel booked through a third-party supplier are governed by that supplier's terms and are separate from this subscription refund policy.</p>
              <h3>Chargebacks</h3>
              <p>Please contact us first so we can investigate a billing concern. Existing payment disputes are reviewed separately from public booking access.</p>
            </PolicySection>
          </div>
        </div>
      </main>

      <footer className="bg-[#062f2a] py-10 text-white">
        <div className="container flex flex-col gap-5 text-sm text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="font-bold text-white">Vaca Travels & Getaways LLC</p><p className="mt-1">IA Seller of Travel Registration No. 784922</p></div>
          <div className="flex flex-wrap gap-5"><a href={`mailto:${EMAIL}`} className="hover:text-white">{EMAIL}</a><a href="/" className="hover:text-white">Main website</a></div>
        </div>
      </footer>
    </div>
  );
}

function PolicySection({ id, icon: Icon, eyebrow, title, children }: { id: string; icon: typeof ShieldCheck; eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 rounded-[1.4rem] bg-white p-7 shadow-[0_16px_50px_rgba(18,61,64,0.06)] sm:p-10 lg:p-12">
      <div className="flex items-start gap-5"><span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#0c403b] text-[#e7cfa5]"><Icon className="size-5" /></span><div><p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#947047]">{eyebrow}</p><h2 className="mt-3 font-display text-4xl font-semibold leading-none tracking-[-0.03em] text-[#0c403b] sm:text-5xl">{title}</h2></div></div>
      <div className="policy-copy mt-8 space-y-5 text-[0.94rem] leading-7 text-[#526b6d]">{children}</div>
    </section>
  );
}

// Retain a way for historical customers to manage billing; this does not start a
// subscription or modify billing settings automatically.
function ExistingBilling() {
  const { isAuthenticated, loading } = useAuth();
  const portal = trpc.subscription.createPortal.useMutation({
    onSuccess: ({ url }) => window.open(url, "_blank", "noopener,noreferrer"),
    onError: error => toast.error(error.message),
  });
  return <button type="button" disabled={loading || portal.isPending} onClick={() => isAuthenticated ? portal.mutate() : (window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Manage billing")}`)} className="button-outline">Manage existing billing</button>;
}
