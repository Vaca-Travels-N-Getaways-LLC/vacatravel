// Test-only normalization: remove precisely the approved navigation additions,
// then keep the historical byte-equality guarantees for every other byte.
export function withoutSportsNavigation(path: string, source: string) {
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
