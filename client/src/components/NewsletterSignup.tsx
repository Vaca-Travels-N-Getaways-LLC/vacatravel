import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { ArrowRight, Check, Loader2, Mail, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  dismissedNewsletterPopupValue,
  NEWSLETTER_POPUP_AUTO_OPEN_DELAY_MS,
  NEWSLETTER_POPUP_STORAGE_KEY,
  parseNewsletterPopupSuppression,
  shouldAutoOpenNewsletterPopup,
  subscribedNewsletterPopupValue,
} from "@/lib/newsletterPopup";
import { trpc } from "@/lib/trpc";
import { NEWSLETTER_CONSENT_TEXT } from "@shared/newsletter";

const WITHDRAWAL_EMAIL = "Vtng25@vacatravelgetawaysllc.com";
const SAVE_ERROR =
  "We couldn’t save your sign-up. Please try again. Your details are still here.";

function readPopupPreference(): string | null {
  try {
    return window.localStorage.getItem(NEWSLETTER_POPUP_STORAGE_KEY);
  } catch {
    // Private browsing and blocked storage must not prevent sign-up.
    return null;
  }
}

function writePopupPreference(value: string): void {
  try {
    window.localStorage.setItem(NEWSLETTER_POPUP_STORAGE_KEY, value);
  } catch {
    // The in-memory guard still prevents repeated automatic opens on this mount.
  }
}

/** Mount only on Home, at the desired position for the footer newsletter button. */
export default function NewsletterSignup() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [succeeded, setSucceeded] = useState(false);
  const autoOpenHandled = useRef(false);
  const savedThisMount = useRef(false);
  const previouslyFocusedElement = useRef<HTMLElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const id = useId();

  const subscribe = trpc.newsletter.subscribe.useMutation({
    onSuccess(result) {
      // Never show a success state until the server acknowledges the save.
      if (result.success !== true) {
        setError(SAVE_ERROR);
        return;
      }
      savedThisMount.current = true;
      autoOpenHandled.current = true;
      writePopupPreference(subscribedNewsletterPopupValue());
      setError(null);
      setSucceeded(true);
      setEmail("");
      setConsent(false);
      setWebsite("");
    },
    onError() {
      // Do not clear email or consent on a failed request, or expose server errors.
      setError(SAVE_ERROR);
    },
  });

  useEffect(() => {
    if (!shouldAutoOpenNewsletterPopup(readPopupPreference(), Date.now()))
      return;

    const timer = window.setTimeout(() => {
      // Recheck storage in case another tab has dismissed or completed the form.
      if (
        autoOpenHandled.current ||
        !shouldAutoOpenNewsletterPopup(readPopupPreference(), Date.now())
      ) {
        return;
      }
      autoOpenHandled.current = true;
      previouslyFocusedElement.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      setOpen(true);
    }, NEWSLETTER_POPUP_AUTO_OPEN_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, []);

  function handleOpenChange(nextOpen: boolean) {
    autoOpenHandled.current = true;
    if (nextOpen) {
      previouslyFocusedElement.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
    } else if (!savedThisMount.current) {
      // Do not replace a success preference saved by another open tab.
      const existing = parseNewsletterPopupSuppression(readPopupPreference());
      if (existing.subscribed === true) {
        writePopupPreference(subscribedNewsletterPopupValue());
      } else {
        writePopupPreference(dismissedNewsletterPopupValue(Date.now()));
      }
    }
    setOpen(nextOpen);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (subscribe.isPending) return;
    setError(null);
    if (!consent) {
      setError("Please check the consent box to join our newsletter.");
      return;
    }
    subscribe.mutate({ email: email.trim(), consent: true, website });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-2 rounded-sm px-1 text-sm font-semibold text-[#e7cfa5] underline decoration-[#e7cfa5]/40 underline-offset-4 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e7cfa5]"
        >
          <Mail aria-hidden="true" className="size-4 shrink-0" />
          Join our newsletter
        </button>
      </DialogTrigger>

      <DialogContent
        aria-modal="true"
        showCloseButton={false}
        className="flex max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-[calc(100%-1.5rem)] flex-col gap-0 overflow-hidden rounded-xl border-[#e7cfa5]/60 bg-[#f8f3e8] p-0 text-[#0c403b] shadow-[0_28px_100px_rgba(6,47,42,0.3)] sm:max-w-[850px]"
        onOpenAutoFocus={event => {
          // Focus the heading instead of opening the mobile keyboard automatically.
          event.preventDefault();
          titleRef.current?.focus({ preventScroll: true });
        }}
        onCloseAutoFocus={event => {
          // Automatic dismissal must not jump the visitor down to the footer trigger.
          event.preventDefault();
          if (previouslyFocusedElement.current?.isConnected) {
            previouslyFocusedElement.current.focus({ preventScroll: true });
          }
        }}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#e7cfa5]/30 bg-[#0c403b] py-2 pl-5 pr-2 text-[#e7cfa5] sm:pl-8">
          <span className="text-[0.65rem] font-semibold uppercase tracking-[0.2em]">
            A note from Vaca Travels
          </span>
          <DialogClose asChild>
            <button
              type="button"
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold text-[#f8f3e8] transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#e7cfa5]"
            >
              Close
              <X aria-hidden="true" className="size-4" />
            </button>
          </DialogClose>
        </div>

        <div className="min-h-0 overflow-y-auto overscroll-contain">
          <div className="grid min-w-0 md:grid-cols-[0.65fr_1fr]">
            <div
              aria-hidden="true"
              className="relative hidden min-h-full overflow-hidden bg-[#0c403b] md:block"
            >
              <img
                src="/manus-storage/hero-coastal_ceb3039b.jpg"
                alt=""
                className="absolute inset-0 h-full w-full object-cover object-[72%_center]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#062f2a]/90 via-[#062f2a]/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7">
                <span className="mb-5 block h-px w-10 bg-[#e7cfa5]" />
                <p className="font-display text-2xl leading-snug text-[#f8f3e8]">
                  Vaca Travels &amp; Getaways LLC
                </p>
              </div>
            </div>

            <div className="min-w-0 px-5 py-6 sm:p-8">
              <DialogTitle
                ref={titleRef}
                tabIndex={-1}
                className="font-display text-[1.9rem] font-medium leading-[1.12] tracking-[-0.035em] outline-none sm:text-[2.3rem]"
              >
                {succeeded
                  ? "You’re on the list."
                  : "A little inspiration for your next escape."}
              </DialogTitle>
              <DialogDescription className="mt-4 text-sm leading-6 text-[#49665d]">
                {succeeded
                  ? "Your newsletter sign-up has been saved. Thank you for staying inspired with Vaca Travels & Getaways LLC."
                  : "Join our newsletter for travel inspiration and updates from Vaca Travels & Getaways LLC."}
              </DialogDescription>

              {succeeded ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-6 flex items-start gap-3 rounded-lg border border-[#0c403b]/15 bg-[#0c403b]/5 p-4 text-sm leading-6"
                >
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#0c403b] text-[#e7cfa5]">
                    <Check aria-hidden="true" className="size-4" />
                  </span>
                  Your sign-up is saved privately on this website. This form
                  does not send an automatic email.
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="mt-6 space-y-5"
                  aria-busy={subscribe.isPending}
                  aria-describedby={error ? `${id}-error` : undefined}
                >
                  <div>
                    <label
                      htmlFor={`${id}-email`}
                      className="mb-2 block text-sm font-semibold"
                    >
                      Email address{" "}
                      <span className="font-normal">(required)</span>
                    </label>
                    <input
                      id={`${id}-email`}
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      required
                      maxLength={254}
                      value={email}
                      onChange={event => setEmail(event.target.value)}
                      disabled={subscribe.isPending}
                      className="min-h-12 w-full min-w-0 rounded-md border border-[#0c403b]/30 bg-white px-3 py-3 text-base text-[#0c403b] outline-none transition-shadow focus:border-[#0c403b] focus:ring-2 focus:ring-[#0c403b]/25 disabled:opacity-60"
                    />
                  </div>

                  <div className="hidden" aria-hidden="true">
                    <label htmlFor={`${id}-website`}>
                      Leave this field empty
                    </label>
                    <input
                      id={`${id}-website`}
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      maxLength={200}
                      value={website}
                      onChange={event => setWebsite(event.target.value)}
                    />
                  </div>

                  <label
                    htmlFor={`${id}-consent`}
                    className="flex cursor-pointer items-start gap-3 text-sm leading-6"
                  >
                    <input
                      id={`${id}-consent`}
                      name="consent"
                      type="checkbox"
                      required
                      checked={consent}
                      onChange={event => setConsent(event.target.checked)}
                      disabled={subscribe.isPending}
                      className="mt-1 size-5 shrink-0 accent-[#0c403b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#947047] disabled:opacity-60"
                    />
                    <span>
                      {NEWSLETTER_CONSENT_TEXT}{" "}
                      <span className="text-xs text-[#49665d]">(required)</span>
                    </span>
                  </label>

                  {error && (
                    <p
                      id={`${id}-error`}
                      role="alert"
                      className="rounded-md border border-[#a3392b]/25 bg-[#fff0eb] p-3 text-sm leading-6 text-[#8a2c22]"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={subscribe.isPending}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#0c403b] px-4 py-3 text-sm font-semibold text-[#f8f3e8] transition-[background-color,transform] duration-150 hover:bg-[#17564d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#947047] active:scale-[0.98] disabled:cursor-wait disabled:opacity-65"
                  >
                    {subscribe.isPending ? (
                      <>
                        <Loader2
                          aria-hidden="true"
                          className="size-4 motion-safe:animate-spin"
                        />
                        Saving your sign-up…
                      </>
                    ) : (
                      <>
                        Join our newsletter
                        <ArrowRight aria-hidden="true" className="size-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              <div className="mt-6 border-t border-[#0c403b]/15 pt-4 text-xs leading-5 text-[#49665d]">
                <p>
                  Read our{" "}
                  <a
                    href="/privacy-policy"
                    className="font-semibold text-[#0c403b] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#947047]"
                  >
                    Privacy Policy
                  </a>
                  . You can withdraw your consent at any time by emailing{" "}
                  <a
                    href={`mailto:${WITHDRAWAL_EMAIL}?subject=Newsletter%20unsubscribe`}
                    className="break-words font-semibold text-[#0c403b] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#947047]"
                  >
                    {WITHDRAWAL_EMAIL}
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
