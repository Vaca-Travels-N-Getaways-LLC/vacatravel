// Test-only normalization: remove precisely the approved card and navigation additions,
// then keep the historical byte-equality guarantees for every other byte.
export function withoutSportsNavigation(path: string, source: string) {
  source = withoutTicketCard(path, source);
  const replace = (added: string, original = "", count = 1) => {
    if (source.split(added).length - 1 !== count) throw new Error(`Unexpected navigation edit in ${path}: ${added.slice(0, 100)}`);
    source = source.split(added).join(original);
  };
  if (path === "client/src/pages/Home.tsx") {
    replace('className="container flex min-h-[76px] flex-wrap items-center justify-between lg:gap-y-3 lg:py-3 xl:flex-nowrap xl:gap-y-0 xl:py-0"', 'className="container flex h-[76px] items-center justify-between"');
    replace('className="hidden shrink-0 items-center gap-3 lg:ml-auto lg:flex xl:ml-0"', 'className="hidden shrink-0 items-center gap-3 lg:flex"');
    replace('className="fixed inset-0 z-[90] overflow-y-auto bg-[#0c403b] text-white lg:hidden"', 'className="fixed inset-0 z-[90] bg-[#0c403b] text-white lg:hidden"');
    replace('className="flex min-h-full flex-col gap-6 px-3 py-6 min-[360px]:px-6"', 'className="flex h-full flex-col px-6 py-6"');
    replace('\n              ["Sports & Shows", "/sports-concerts-shows"],\n', '\n');
    replace('\n                ["Sports & Shows", "/sports-concerts-shows"],\n', '\n');
    replace('                <a href="/sports-concerts-shows" className="transition-colors hover:text-white">Sports, Concerts &amp; Shows</a>\n');
  }
  if (path === "client/src/pages/BookItYourself.tsx") {
    replace(`        <nav className="container flex items-center justify-center gap-5 pb-4 text-sm font-semibold text-[#234c4f]" aria-label="Primary navigation">
          <a href="/book-it-yourself" className="whitespace-nowrap transition-colors hover:text-[#c06e43]">Book it yourself</a>
          <a href="/sports-concerts-shows" className="whitespace-nowrap transition-colors hover:text-[#c06e43]">Sports &amp; Shows</a>
        </nav>
`);
    replace(`              <div className="mt-8">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e7cfa5]">Explore</p>
                <nav className="mt-6 flex flex-col gap-3 text-sm text-white/65" aria-label="Footer navigation">
                  <a href="/book-it-yourself" className="transition-colors hover:text-white">Book it yourself</a>
                  <a href="/sports-concerts-shows" className="transition-colors hover:text-white">Sports, Concerts &amp; Shows</a>
                </nav>
              </div>
`);
  }
  return source;
}

export function withoutTicketCard(path: string, source: string) {
  if (path !== "client/src/pages/Home.tsx") return source;
  const additions = [
    "  Ticket,\n",
    `                <article className="group bg-[#154b43] p-7 transition-colors duration-200 hover:bg-[#1b584e] sm:col-span-2 sm:p-9" aria-labelledby="sports-ticket-card-title">
                  <div className="grid size-12 place-items-center rounded-full bg-[#e7cfa5] text-[#0c403b] transition-transform duration-200 group-hover:-rotate-6">
                    <Ticket aria-hidden="true" className="size-5" strokeWidth={1.8} />
                  </div>
                  <h3 id="sports-ticket-card-title" className="mt-8 font-display text-2xl font-medium">Sports, Concerts &amp; Shows</h3>
                  <p className="mt-3 text-sm leading-6 text-white/65">Browse sports, concert and show tickets through TicketsForClients.com. No Vaca Travels sign-in required.</p>
                  <a
                    href="https://ticketsforclients.com/?user=VacaTravelsandGetawaysGuest"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#e7cfa5] transition-colors hover:text-white"
                  >
                    Browse tickets
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </a>
                </article>
`,
  ];
  for (const addition of additions) {
    if (source.split(addition).length - 1 !== 1) throw new Error(`Unexpected ticket card edit in ${path}`);
    source = source.replace(addition, "");
  }
  return source;
}
