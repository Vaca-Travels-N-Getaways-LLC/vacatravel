import { startLogin, startProviderLogin } from "@/const";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Github, Loader2, LockKeyhole } from "lucide-react";
import { useState } from "react";

const FRAME_MESSAGE =
  "GitHub sign-in can't open inside the embedded Preview. Open the site in a new tab and sign in there.";

type SignInOptionsProps = {
  /** Extra classes for the wrapping stack. */
  className?: string;
  /** Light text styling for dark backgrounds. */
  tone?: "default" | "dark";
  /** Disable the buttons (e.g. while auth state loads). */
  disabled?: boolean;
  manusLabel?: string;
  githubLabel?: string;
  /** Called instead of showing the inline note when GitHub can't open in a frame. */
  onFrameBlocked?: (message: string) => void;
};

/**
 * Sign-in choices: Continue with Manus (the original method) and Continue with
 * GitHub.
 */
export default function SignInOptions({
  className = "",
  tone = "default",
  disabled = false,
  manusLabel = "Continue with Manus",
  githubLabel = "Continue with GitHub",
  onFrameBlocked,
}: SignInOptionsProps) {
  const [frameMessage, setFrameMessage] = useState<string | null>(null);

  const handleGithub = () => {
    setFrameMessage(null);
    if (!startProviderLogin("github")) {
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
        onClick={handleGithub}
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
 * panel offering both sign-in methods.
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
