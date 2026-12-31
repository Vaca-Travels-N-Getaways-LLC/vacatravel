/**
 * The original-site preservation tests compare files against older commits.
 * This helper removes changes the owner explicitly approved so those tests keep
 * guarding everything else byte-for-byte.
 *
 * Approved changes:
 * 1. Google tag, GA4 and Tag Manager added to every page (client/index.html).
 * 2. GitHub sign-in added beside Manus sign-in (const.ts, main.tsx,
 *    DashboardLayout.tsx, BookItYourself.tsx).
 * 3. Google sign-in added to SignInOptions.tsx (component not present before).
 * 4. Per-page search titles and robots tags (App.tsx calls usePageSeo from
 *    the new lib/seo.ts; robots.txt and sitemap.xml in client/public).
 * 5. All sign-in removed from the website (owner request): the Manus, Google
 *    and GitHub buttons, sign-in prompts and automatic sign-in redirect are
 *    gone; membership and billing now route to contact email/SMS.
 */
const USE_AUTH_IMPORT = 'import { useAuth } from "@/_core/hooks/useAuth";\n';

export function revertApprovedChanges(path: string, source: string): string {
  switch (path) {
    case "client/src/App.tsx":
      return source
        .replace('import { usePageSeo } from "@/lib/seo";\n', "")
        .replace("  usePageSeo();\n", "");
    case "client/index.html":
      return source
        .replace(/ {4}<!-- Google tag \(gtag\.js\)[\s\S]*?<!-- End Google Tag Manager -->\n/, "")
        .replace(/ {4}<!-- Google Tag Manager \(noscript\) -->[\s\S]*?<!-- End Google Tag Manager \(noscript\) -->\n/, "");
    case "client/src/const.ts":
      return source.replace(/\nexport type ProviderName[\s\S]*$/, "");
    case "client/src/main.tsx":
      return source
        .replace('import App from "./App";\n', 'import App from "./App";\nimport { startLogin } from "./const";\n')
        .replace("  if (!isUnauthorized) return;\n\n};", "  if (!isUnauthorized) return;\n\n  startLogin();\n};")
        .replace(/import \{ toast \} from "sonner";\n/, "")
        .replace(/\n\/\/ The OAuth callback redirects here[\s\S]*?\n}\n/, "");
    case "client/src/components/DashboardLayout.tsx":
      return source
        .replace(
          USE_AUTH_IMPORT,
          USE_AUTH_IMPORT + 'import { startLogin } from "@/const";\n'
        )
        .replace(
          /<p className="mx-auto mt-5 max-w-sm text-sm leading-6 text-white\/65">This planner is private\. Planner access is available by arrangement — contact Vaca Travels to get started\.<\/p>/,
          '<p className="mx-auto mt-5 max-w-sm text-sm leading-6 text-white/65">Sign in to access your saved trips and private planning notes. Expedition booking is available without signing in.</p>\n          <button type="button" onClick={startLogin} className="button-accent mt-8 w-full">Sign in to continue</button>'
        );
    case "client/src/pages/BookItYourself.tsx":
      return source
        .replace(
          USE_AUTH_IMPORT,
          USE_AUTH_IMPORT + 'import { startLogin } from "@/const";\n'
        )
        .replace(
          'Keep trips and private planning notes in your personal planner. Planner memberships are available by arrangement — contact us to get started. Expedition booking remains free and open to everyone.',
          "Keep trips and private planning notes in your personal planner. Sign-in protects your saved information; an active membership or trial enables saving and editing. Your existing records remain viewable after membership ends. Expedition booking does not require sign-in or membership."
        )
        .replace(
          /^([^\S\n]*)\{isAuthenticated \? \(\n([^\S\n]*)<a href="\/member" className="button-accent mt-7 w-full">My saved trips <ArrowUpRight className="size-4" \/><\/a>\n([^\S\n]*)\) : \(\n([^\S\n]*)<a href=\{smsLink\("Hi Vaca Travels! I’d like to join the travel planner\."\)\} className="button-secondary-light mt-7 w-full">\n[^\n]*\n([^\S\n]*)<\/a>\n([^\S\n]*)\)\}/m,
          (_m, i1, i2, i3, i4, i5, i6) =>
            `${i1}{isAuthenticated ? (\n${i2}<a href="/member" className="button-accent mt-7 w-full">My saved trips <ArrowUpRight className="size-4" /></a>\n${i3}) : (\n${i4}<button type="button" onClick={startLogin} disabled={authLoading} className="button-accent mt-7 w-full"><LockKeyhole className="size-4" /> Sign in to view saved trips</button>\n${i6})}`
        )
        .replace(
          /^([^\S\n]*)\) : null\}\n([^\S\n]*)<a href=\{`tel:/m,
          (_m, i1, i2) =>
            `${i1}) : (\n${i1}  <button type="button" onClick={startLogin} className="button-outline">\n${i1}    <LockKeyhole className="size-4" /> Sign in\n${i1}  </button>\n${i1})}\n${i2}<a href={\`tel:`
        )
        .replace(/^ {2}Loader2,\n {2}LogOut,/m, "  Loader2,\n  LockKeyhole,\n  LogOut,");
    case "client/src/components/MembershipPlans.tsx":
      return source
        .replace(
          'import { trpc } from "@/lib/trpc";\n',
          'import { startLogin } from "@/const";\nimport { trpc } from "@/lib/trpc";\n'
        )
        .replace(/import \{ toast \} from "sonner";\n\nconst MEMBERSHIP_MAILTO = "[^"]*";\n/, 'import { toast } from "sonner";\n')
        .replace("Loader2, Mail } from \"lucide-react\";", "Loader2, LockKeyhole } from \"lucide-react\";")
        .replace(
          "if (!isAuthenticated) { window.location.href = MEMBERSHIP_MAILTO; return; }",
          "if (!isAuthenticated) { startLogin(); return; }"
        )
        .replace("!isAuthenticated ? <Mail className=\"size-4\" />", "!isAuthenticated ? <LockKeyhole className=\"size-4\" />")
        .replace("!isAuthenticated ? \"Contact us to join\"", "!isAuthenticated ? \"Sign in to choose a plan\"");
    case "client/src/pages/Policies.tsx":
      return source
        .replace(
          USE_AUTH_IMPORT,
          USE_AUTH_IMPORT + 'import { startLogin } from "@/const";\n'
        )
        .replace(
          'isAuthenticated ? portal.mutate() : (window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Manage billing")}`)',
          "isAuthenticated ? portal.mutate() : startLogin()"
        );
    default:
      return source;
  }
}
