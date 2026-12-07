# Sports, Concerts and Shows

## Published redirect

- [x] Standalone `/sports-concerts-shows` and trailing-slash variant match the insurance redirect's colors, typography and responsive styling. Exact headline and supporting line, immediate `window.location.replace("https://ticketsforclients.com/?user=VacaTravelsandGetawaysGuest")`, visible fallback, noindex/nofollow and no-store. Checkpoint 5dd89b2 deployed successfully and both routes were verified live on December 7, 2026. The partner accepts the referral and redirects onward to its root. Keep this page exactly unchanged.

## Approved navigation follow-up

- [x] Desktop and mobile primary navigation: add `Sports & Shows` linking to `/sports-concerts-shows`, immediately after `Book it yourself`. Keep every existing item and its styling; adjust spacing only as needed to avoid overflow at 1024px. Add matching navigation access in the existing separate Book It Yourself header without replacing its account/contact controls.
- [x] Footer Explore: add `Sports, Concerts & Shows` linking to `/sports-concerts-shows` immediately after `Book it yourself`. Preserve all existing footer content. Provide matching Explore links in Book It Yourself's existing footer without replacing its layout.
- [x] Do not change any other content, page, offer, price or style. No services card. Preserve the published redirect byte-for-byte and all tracking, contacts, newsletter, billing and member data.
- [x] Run the existing tests, typecheck, production build and diff checks. Save and publish a checkpoint in the original project. Verify links appear and work on live `https://vacatravel.xyz` and `https://vacatravel.xyz/book-it-yourself`, including responsive navigation behavior.

Validation: all 229 tests across 13 files, typecheck, production build and whitespace checks pass. New rendered-link tests failed before implementation and passed afterward. Exact count-checked normalization retains historical byte-equality checks for every existing client file. Main sections and all existing anchors remain unchanged. Browser Preview measurements show no header overlap or horizontal overflow at 1024px and 1280px; six mobile items remain accessible at 375×812, 375×667 and 667×375 via local menu scrolling. Both pages show the requested header/footer labels, paths and ordering. Checkpoint ed4a29a deployed successfully; live header/footer navigation on both pages and responsive menu behavior were verified on December 7, 2026.

## Approved 320px spacing fix

Checkpoint ed4a29a is now published. Live testing at 12 viewport sizes confirmed the new link stays single-line at 360–1024px, but wraps at 320px because 24px side padding leaves too little width beside the numbered menu item. All six items remain reachable and the menu closes/restores scrolling. The Book It Yourself link remains single-line at 320px. No content or navigation destinations changed during that read-only test.

- [x] Reduce only the homepage mobile menu's horizontal padding below 360px so `Sports & Shows` stays on one line at 320px. Preserve the existing 24px padding from 360px upward, all font sizes, labels, numbers, ordering, links, colors, other pages and published redirect. Retest 320px, adjacent widths and existing breakpoints, run the suite/typecheck/build. Existing automatic publication remains enabled for the saved fix.

Validation: reproduced the 320px failure (two lines with 24px side padding); 16px still wraps, while 12px gives one line. The saved CSS uses 12px only below 360px. Preview browser regression passes at 320, 340, 359, 360, 375, 390, 768, 1023 and 1024px, with exactly one Sports label line, six items, no horizontal overflow and successful menu close/body-scroll restoration. All six links are individually reachable with no label/number overlap at 320×568 and 667×375. All 229 tests across 13 files, typecheck, production build and whitespace checks pass. Runtime diff is exactly one homepage class string; Book It Yourself, global CSS, redirect and other runtime files are unchanged. Ready to checkpoint; this fix's automatic publication and live verification are not yet confirmed at this pre-save step.
