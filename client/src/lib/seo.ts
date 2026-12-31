import { useEffect } from "react";
import { useLocation } from "wouter";

const SITE = "Vaca Travels & Getaways";

type PageSeo = { title: string; noindex?: boolean };

const PAGES: Record<string, PageSeo> = {
  "/": { title: `${SITE} | Personalized Travel Planning` },
  "/book-it-yourself": { title: `Book It Yourself: Expedition Cruises | ${SITE}` },
  "/policies": { title: `Policies | ${SITE}` },
  "/privacy-policy": { title: `Privacy Policy | ${SITE}` },
  "/subscription-policy": { title: `Subscription Policy | ${SITE}` },
  "/cancellation-policy": { title: `Cancellation Policy | ${SITE}` },
  "/refund-policy": { title: `Refund Policy | ${SITE}` },
};

// Private or missing pages: a friendly title and noindex.
const NOT_INDEXED: PageSeo = { title: `Page Not Found | ${SITE}`, noindex: true };
const MEMBER: PageSeo = { title: `Your Planner | ${SITE}`, noindex: true };

function setRobots(noindex: boolean) {
  const existing = document.querySelector('meta[name="robots"]');
  if (noindex) {
    if (existing) {
      existing.setAttribute("content", "noindex, nofollow");
    } else {
      const meta = document.createElement("meta");
      meta.name = "robots";
      meta.content = "noindex, nofollow";
      document.head.appendChild(meta);
    }
  } else if (existing) {
    existing.remove();
  }
}

/** Keeps the page title and robots tag in step with the current route. */
export function usePageSeo() {
  const [location] = useLocation();
  const path = location.replace(/\/+$/, "") || "/";

  useEffect(() => {
    const seo = path === "/member" ? MEMBER : PAGES[path] ?? NOT_INDEXED;
    document.title = seo.title;
    setRobots(Boolean(seo.noindex));
  }, [path]);
}
