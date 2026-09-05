import { ArrowLeft, CreditCard, LockKeyhole, Mail, RefreshCcw, ShieldCheck } from "lucide-react";
import { useEffect } from "react";

const EMAIL = "Vtng25@vacatravelgetawaysllc.com";
const LAST_UPDATED = "September 5, 2026";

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
    <div className="min-h-screen bg-[#f3eee4] text-[#17383a]">
      <header className="sticky top-0 z-40 border-b border-[#123d40]/10 bg-[#f7f3ea]/95 backdrop-blur-xl">
        <div className="container flex min-h-[78px] items-center justify-between gap-5 py-3">
          <a href="/" className="flex items-center gap-3" aria-label="Vaca Travels & Getaways LLC home">
            <img src="/manus-storage/vaca-logo-monogram_51136280.png" alt="" className="size-11 rounded-lg" />
            <span className="leading-tight"><span className="block font-display text-lg font-semibold">Vaca Travels & Getaways LLC</span><span className="mt-1 block text-[0.5rem] font-extrabold uppercase tracking-[0.2em] text-[#8b6545]">Customer policies</span></span>
          </a>
          <a href="/book-it-yourself" className="button-outline"><ArrowLeft className="size-4" /> Back to planner</a>
        </div>
      </header>

      <main>
        <section className="bg-[#123d40] py-20 text-white sm:py-28">
          <div className="container grid gap-10 lg:grid-cols-[1fr_0.65fr] lg:items-end">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#f1c98d]">Clear terms, confident planning</p>
              <h1 className="mt-6 max-w-4xl font-display text-[clamp(4rem,8vw,7.5rem)] font-medium leading-[0.86] tracking-[-0.055em]">Policies made to be <span className="italic text-[#f1c98d]">understood.</span></h1>
            </div>
            <p className="max-w-xl text-sm leading-7 text-white/65 lg:justify-self-end">These policies explain how planner data is handled, how recurring memberships work, and what happens when a subscription is canceled or a refund is requested.</p>
          </div>
        </section>

        <div className="border-b border-[#123d40]/10 bg-[#f1c98d]">
          <nav className="container flex gap-6 overflow-x-auto py-4 text-[0.68rem] font-extrabold uppercase tracking-[0.17em] text-[#123d40]" aria-label="Policy sections">
            <a href="#privacy" className="whitespace-nowrap">Privacy</a>
            <a href="#subscription" className="whitespace-nowrap">Subscriptions</a>
            <a href="#cancellation" className="whitespace-nowrap">Cancellation</a>
            <a href="#refunds" className="whitespace-nowrap">Refunds</a>
          </nav>
        </div>

        <div className="container grid gap-10 py-14 lg:grid-cols-[260px_1fr] lg:py-20">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[1.25rem] bg-white/65 p-6 shadow-[0_12px_40px_rgba(18,61,64,0.06)]">
              <p className="text-xs font-extrabold uppercase tracking-[0.17em] text-[#b8623e]">At a glance</p>
              <dl className="mt-5 space-y-5 text-sm">
                <div><dt className="font-bold text-[#123d40]">Last updated</dt><dd className="mt-1 text-[#6b7d7e]">{LAST_UPDATED}</dd></div>
                <div><dt className="font-bold text-[#123d40]">Monthly plan</dt><dd className="mt-1 text-[#6b7d7e]">$99 USD per month</dd></div>
                <div><dt className="font-bold text-[#123d40]">Annual plan</dt><dd className="mt-1 text-[#6b7d7e]">$250 USD per year</dd></div>
                <div><dt className="font-bold text-[#123d40]">Billing provider</dt><dd className="mt-1 text-[#6b7d7e]">Stripe</dd></div>
              </dl>
              <a href={`mailto:${EMAIL}?subject=${encodeURIComponent("Policy question")}`} className="button-primary mt-7 w-full"><Mail className="size-4" /> Ask a question</a>
            </div>
          </aside>

          <div className="space-y-8">
            <PolicySection id="privacy" icon={ShieldCheck} eyebrow="Privacy policy" title="How we handle your information">
              <p>Vaca Travels & Getaways LLC collects information needed to operate the website, provide the Book It Yourself membership, maintain your private travel planner, communicate with you, and protect the service. This policy applies to information collected through this website and its member features.</p>
              <h3>Information we collect</h3>
              <p><strong>Account information</strong> may include your name, email address, login identifier, sign-in method, and account timestamps. Account authentication is provided through Manus OAuth. <strong>Planner information</strong> includes destinations, travel dates, trip status, notes, and other content you choose to save. <strong>Subscription information</strong> is limited in our database to Stripe customer and subscription identifiers. Stripe processes payment details; Vaca Travels does not store full card numbers or card security codes.</p>
              <p><strong>Usage and device information</strong> may include browser type, device information, pages viewed, referral details, and interactions with the website. The site uses Meta Pixel and platform analytics to understand site activity and measure marketing performance. These technologies may use cookies or similar identifiers.</p>
              <h3>How information is used</h3>
              <p>Information is used to authenticate users, provide saved-trip and note features, verify membership access, process and manage subscriptions, respond to inquiries, maintain security, troubleshoot service issues, improve the website, and measure marketing effectiveness.</p>
              <h3>When information is shared</h3>
              <p>Information may be shared with service providers that support authentication, hosting, databases, analytics, communications, and payments. Stripe receives billing information when you subscribe or manage billing. Travel partners receive information only when you choose to visit or transact through their services. Information may also be disclosed when required by law, to protect rights or safety, or in connection with a business transfer.</p>
              <h3>Retention, security, and choices</h3>
              <p>Account and planner information is retained while your account is active and as reasonably needed for operations, legal obligations, dispute resolution, and security. Reasonable administrative and technical safeguards are used, but no internet service can guarantee absolute security. You may request access, correction, or deletion of personal information by emailing us. You may also manage browser cookie settings; disabling cookies can affect sign-in or site features.</p>
              <h3>Children and policy changes</h3>
              <p>The service is not directed to children under 13, and we do not knowingly collect personal information from children under 13. We may update this policy as services or legal requirements change. The updated date at the top of this page identifies the current version.</p>
            </PolicySection>

            <PolicySection id="subscription" icon={CreditCard} eyebrow="Subscription policy" title="How planner memberships work">
              <p>The Book It Yourself planner is a recurring digital membership. An active membership provides account-based access to the private planner dashboard, saved trips, planning notes, and protected partner booking access described on the membership page.</p>
              <h3>Plans and recurring billing</h3>
              <p>The <strong>Planner Monthly</strong> plan is $99 USD billed every month. The <strong>Planner Annual</strong> plan is $250 USD billed every year. Applicable taxes may be added where required. Subscriptions begin when Stripe confirms payment and renew automatically at the end of each billing period until canceled.</p>
              <h3>Authorization and payment</h3>
              <p>By subscribing, you authorize Stripe to charge the payment method on file for the selected recurring amount, applicable taxes, and any approved plan change. You are responsible for keeping billing information current. Failed or overdue payments may cause planner access to be limited or suspended.</p>
              <h3>Access and acceptable use</h3>
              <p>Membership access is personal to the signed-in account and may not be resold, transferred, shared outside your household, or used for unlawful activity. Vaca Travels may restrict access to protect the service, investigate misuse, or comply with legal obligations.</p>
              <h3>Changes to plans</h3>
              <p>Features, pricing, or plan structure may change. Material changes affecting an existing renewal will be communicated before they take effect when required. Continued use after a disclosed change takes effect constitutes acceptance of the revised terms.</p>
            </PolicySection>

            <PolicySection id="cancellation" icon={RefreshCcw} eyebrow="Cancellation policy" title="Cancel without losing the current term">
              <p>You may cancel the planner membership through the Stripe-hosted billing portal available after signing in. Cancellation normally takes effect at the end of the current paid billing period. Planner access remains available until that date unless access is suspended for misuse, fraud, chargeback activity, or another material breach.</p>
              <h3>How to cancel</h3>
              <p>Sign in, open the Book It Yourself page, select <strong>Manage billing</strong>, and follow the cancellation instructions in Stripe. A cancellation is complete when Stripe displays or sends confirmation. If you cannot access the portal, email us before the renewal date so we can help locate the subscription.</p>
              <h3>Renewal timing</h3>
              <p>Cancel before the next renewal charge is processed. Cancellation does not reverse a charge that has already completed. Deleting saved trips, signing out, or stopping use of the planner does not cancel billing.</p>
              <h3>Data after cancellation</h3>
              <p>Planner access ends when the paid term expires. Account and planner records may be retained for a reasonable period for restoration, security, legal obligations, and dispute handling. You may separately request deletion by email.</p>
            </PolicySection>

            <PolicySection id="refunds" icon={LockKeyhole} eyebrow="Refund policy" title="Digital membership charges are generally final">
              <p>Planner subscription charges are generally non-refundable once processed because access to digital membership features begins immediately. Canceling stops future renewals but does not create a prorated refund for unused time in the current billing period.</p>
              <h3>Billing errors and legal rights</h3>
              <p>If you believe a charge is duplicated, unauthorized, or caused by a technical billing error, contact us within seven days of the charge. Include the account email, charge date, and a description of the issue. Requests are reviewed individually. Approved refunds are returned to the original payment method. Nothing in this policy limits refund rights that cannot legally be waived.</p>
              <h3>Travel purchases are separate</h3>
              <p>The planner membership fee does not include cruises, flights, hotels, tours, insurance, or other travel purchases. Refunds, changes, cancellations, and credits for travel booked through a third-party supplier are governed by that supplier's terms and are separate from this subscription refund policy.</p>
              <h3>Chargebacks</h3>
              <p>Please contact us first so we can investigate a billing concern. A chargeback or payment dispute may cause membership access to be suspended while the matter is reviewed.</p>
            </PolicySection>
          </div>
        </div>
      </main>

      <footer className="bg-[#082f32] py-10 text-white">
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
      <div className="flex items-start gap-5"><span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#123d40] text-[#f1c98d]"><Icon className="size-5" /></span><div><p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#b8623e]">{eyebrow}</p><h2 className="mt-3 font-display text-4xl font-semibold leading-none tracking-[-0.03em] text-[#123d40] sm:text-5xl">{title}</h2></div></div>
      <div className="policy-copy mt-8 space-y-5 text-[0.94rem] leading-7 text-[#526b6d]">{children}</div>
    </section>
  );
}
