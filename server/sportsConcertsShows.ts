import type { Express } from "express";

export const SPORTS_CONCERTS_SHOWS_URL = "https://ticketsforclients.com/?user=VacaTravelsandGetawaysGuest";

// Standalone temporary client-side navigation, matching /travel-insurance.
// No SPA, homepage, global metadata, tracking, or shared styles are changed.
export const SPORTS_CONCERTS_SHOWS_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, nofollow" />
    <title>Sports, Concerts and Shows | Vaca Travels &amp; Getaways LLC</title>
    <style>
      :root { color-scheme: light; }
      * { box-sizing: border-box; }
      body { margin: 0; background: #f8f3e8; color: #0c403b; font-family: system-ui, sans-serif; }
      main { max-width: 46rem; margin: 12vh auto; padding: 2rem; }
      .brand { font-size: .75rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
      h1 { font-family: Georgia, serif; font-size: clamp(2rem, 6vw, 3rem); font-weight: 400; line-height: 1.1; }
      p { line-height: 1.75; }
      a { color: inherit; text-underline-offset: .2em; }
      .continue { display: inline-block; margin-top: 1rem; padding: 1rem 1.25rem; border-radius: .3rem; background: #0c403b; color: #fff5e7; font-weight: 600; text-decoration: none; }
      a:focus-visible { outline: 3px solid #947047; outline-offset: 4px; }
      .back { margin-top: 2rem; font-size: .875rem; }
    </style>
  </head>
  <body>
    <main>
      <p class="brand">Vaca Travels &amp; Getaways LLC</p>
      <h1>Sports, Concerts and Shows</h1>
      <p>You're being redirected to TicketsForClients.com to browse available seats.</p>
      <a class="continue" href="${SPORTS_CONCERTS_SHOWS_URL}" rel="nofollow sponsored">Continue to TicketsForClients.com</a>
      <noscript><p>JavaScript is disabled. Select the link above to continue.</p></noscript>
      <p class="back"><a href="/">Return to Vaca Travels &amp; Getaways LLC</a></p>
    </main>
    <script>
      try {
        window.location.replace(${JSON.stringify(SPORTS_CONCERTS_SHOWS_URL)});
      } catch (error) {
        // Leave the visible partner link usable if automatic navigation is blocked.
      }
    </script>
  </body>
</html>
`;

export function registerSportsConcertsShowsRedirect(app: Express) {
  // Express's existing non-strict routing also handles the trailing slash.
  app.get("/sports-concerts-shows", (_req, res) => {
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.setHeader("Cache-Control", "no-store");
    res.status(200).type("html").send(SPORTS_CONCERTS_SHOWS_HTML);
  });
}
