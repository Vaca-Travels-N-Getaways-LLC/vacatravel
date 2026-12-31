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
 */
const USE_AUTH_IMPORT = 'import { useAuth } from "@/_core/hooks/useAuth";\n';
const START_LOGIN_IMPORT = 'import { startLogin } from "@/const";\n';

function restoreStartLoginImport(source: string): string {
  return source.replace(USE_AUTH_IMPORT, USE_AUTH_IMPORT + START_LOGIN_IMPORT);
}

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
        .replace(/import \{ toast \} from "sonner";\n/, "")
        .replace(/\n\/\/ The OAuth callback redirects here[\s\S]*?\n}\n/, "");
    case "client/src/components/DashboardLayout.tsx":
      return restoreStartLoginImport(
        source
          .replace(
            /<SignInOptions className="mt-8" tone="dark" manusLabel="Sign in to continue" \/>/,
            '<button type="button" onClick={startLogin} className="button-accent mt-8 w-full">Sign in to continue</button>'
          )
          .replace(/import SignInOptions from "@\/components\/SignInOptions";\n/, "")
      );
    case "client/src/pages/BookItYourself.tsx":
      return restoreStartLoginImport(
        source
          .replace(/import SignInOptions, \{ SignInMenu \} from "@\/components\/SignInOptions";\n/, "")
          .replace(
            /^([^\S\n]*)<SignInOptions[\s\S]*?manusLabel="Sign in to view saved trips"\n[^\S\n]*\/>/m,
            (_m, indent: string) =>
              indent +
              '<button type="button" onClick={startLogin} disabled={authLoading} className="button-accent mt-7 w-full"><LockKeyhole className="size-4" /> Sign in to view saved trips</button>'
          )
          .replace(
            /^([^\S\n]*)<SignInMenu \/>/m,
            (_m, indent: string) =>
              `${indent}<button type="button" onClick={startLogin} className="button-outline">\n${indent}  <LockKeyhole className="size-4" /> Sign in\n${indent}</button>`
          )
          .replace(/^ {2}Loader2,\n {2}LogOut,/m, "  Loader2,\n  LockKeyhole,\n  LogOut,")
      );
    default:
      return source;
  }
}
