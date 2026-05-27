import { Link, useLocation } from "wouter";

const TABS: Array<{ label: string; href: string; matches: (p: string) => boolean }> = [
  { label: "Meme Coins", href: "/",          matches: (p) => p === "/" || p === "/meme-coins" },
  { label: "NFTs",       href: "/nfts",      matches: (p) => p === "/nfts" || p === "/app" },
  { label: "Portfolio",  href: "/portfolio", matches: (p) => p.startsWith("/portfolio") },
  { label: "Watchlist",  href: "/watchlist", matches: (p) => p.startsWith("/watchlist") },
  { label: "About",      href: "/about",     matches: (p) => p.startsWith("/about") },
];

export function NavTabs() {
  const [location] = useLocation();
  return (
    <nav className="px-3 sm:px-6 pt-3">
      <div className="max-w-[1440px] mx-auto flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-hide">
        {TABS.map((tab) => {
          const active = tab.matches(location);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={
                "shrink-0 px-3.5 sm:px-4 py-2 rounded-full text-[13px] font-semibold transition-all whitespace-nowrap " +
                (active
                  ? "bg-[#16ff9d] text-[#041128] shadow-[0_0_22px_rgba(22,255,157,0.35)]"
                  : "text-white/60 hover:text-white hover:bg-white/[0.05] border border-white/[0.06]")
              }
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
