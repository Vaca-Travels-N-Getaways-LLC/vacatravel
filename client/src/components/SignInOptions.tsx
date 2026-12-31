import { startLogin, startProviderLogin } from "@/const";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Github, Loader2, LockKeyhole } from "lucide-react";
import { useState } from "react";

const FRAME_MESSAGE =
  "Google and GitHub sign-in can't open inside the embedded Preview. Open the site in a new tab and sign in there.";

/** Google "G" mark. */
function GoogleIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.4-.4-3.5z" />
    </svg>
  );
}

type SignInOptionsProps = {
  /** Extra classes for the wrapping stack. */
  className?: string;
  /** Light text styling for dark backgrounds. */
  tone?: "default" | "dark";
  /** Disable the buttons (e.g. while auth state loads). */
  disabled?: boolean;
  manusLabel?: string;
  googleLabel?: string;
  githubLabel?: string;
  /** Called instead of showing the inline note when Google or GitHub can't open in a frame. */
  onFrameBlocked?: (message: string) => void;
};

/**
 * Sign-in choices: Continue with Manus (the original method) and Continue with
 * Google and GitHub.
 */
export default function SignInOptions({
  className = "",
  tone = "default",
  disabled = false,
  manusLabel = "Continue with Manus",
  googleLabel = "Continue with Google",
  githubLabel = "Continue with GitHub",
  onFrameBlocked,
}: SignInOptionsProps) {
  const [frameMessage, setFrameMessage] = useState<string | null>(null);

  const handleProvider = (provider: "google" | "github") => {
    setFrameMessage(null);
    if (!startProviderLogin(provider)) {
      if (onFrameBlocked) onFrameBlocked(FRAME_MESSAGE);
      else setFrameMessage(FRAME_MESSAGE);
    }
  };

  const outlineClass =
    tone === "dark" ? "button-outline !border-white/25 !text-white hover:!bg-white/10" : "button-outline";

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <button type="button" onClick={startLogin} disabled={disabled} className="button-accent w-full">
        {manusLabel}
      </button>
      <button
        type="button"
        onClick={() => handleProvider("google")}
        disabled={disabled}
        className={`${outlineClass} inline-flex w-full items-center justify-center gap-2`}
        aria-label="Continue with Google"
      >
        {disabled ? <Loader2 className="size-4 animate-spin" /> : <GoogleIcon className="size-4 rounded-full bg-white" />}
        {googleLabel}
      </button>
      <button
        type="button"
        onClick={() => handleProvider("github")}
        disabled={disabled}
        className={`${outlineClass} inline-flex w-full items-center justify-center gap-2`}
        aria-label="Continue with GitHub"
      >
        {disabled ? <Loader2 className="size-4 animate-spin" /> : <Github className="size-4" />}
        {githubLabel}
      </button>
      {frameMessage ? (
        <p
          role="alert"
          className={`text-xs leading-5 ${tone === "dark" ? "text-white/70" : "text-[#0c403b]/75"}`}
        >
          {frameMessage}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Compact sign-in trigger for headers: a "Sign in" button that opens a small
 * panel offering every sign-in method.
 */
export function SignInMenu({ disabled = false, className = "" }: { disabled?: boolean; className?: string }) {
  const [open, setOpen] = useState(false);
  const [frameMessage, setFrameMessage] = useState<string | null>(null);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" disabled={disabled} className={`button-outline ${className}`}>
          <LockKeyhole className="size-4" /> Sign in
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 rounded-2xl border-[#0c403b]/10 bg-[#f8f3e8] p-4 text-[#0c403b]">
        <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[#856841]">Sign in to Vaca Travels</p>
        <SignInOptions className="mt-3" disabled={disabled} onFrameBlocked={setFrameMessage} />
        {frameMessage ? (
          <p role="alert" className="mt-3 text-xs leading-5 text-[#0c403b]/75">
            {frameMessage}
          </p>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
