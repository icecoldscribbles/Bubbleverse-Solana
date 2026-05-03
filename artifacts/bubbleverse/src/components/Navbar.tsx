import { Link } from "wouter";
import { useStore } from "@/store/useStore";
import { Search, Circle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { searchQuery, setSearchQuery } = useStore();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#071d43] shadow-md">
      <div className="flex items-center justify-between px-4 lg:px-6 h-14">

        {/* Left: Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0 cursor-pointer">
          <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-[#16ff9d] to-[#f645de]">
            <Circle className="w-4 h-4 text-[#071d43] fill-current" />
          </div>
          <span className="font-['Avenir_LT_Pro',sans-serif] text-xl font-black tracking-tight text-white hidden sm:block">
            bubbleverse
          </span>
        </Link>

        {/* Center: Search — always visible, adapts width */}
        <div className="flex-1 max-w-md mx-3 lg:mx-6">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6193ea] group-focus-within:text-[#16ff9d] transition-colors pointer-events-none" />
            <Input
              type="text"
              placeholder="Search collections..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0f2245] border-none text-white placeholder:text-[#6193ea] pl-10 h-9 text-sm focus-visible:ring-1 focus-visible:ring-[#16ff9d]"
            />
          </div>
        </div>

        {/* Right: Nav links + CTA */}
        <nav className="flex items-center gap-1 sm:gap-3 shrink-0">
          <Link href="/trending" className="text-sm font-medium text-white/80 hover:text-white transition-colors hidden sm:block">
            Trending
          </Link>
          <Link href="/watchlist" className="text-sm font-medium text-white/80 hover:text-white transition-colors hidden sm:block">
            Watchlist
          </Link>
          <Link href="/portfolio" className="text-sm font-medium text-white/80 hover:text-white transition-colors hidden lg:block">
            Portfolio
          </Link>
          <Link href="/app">
            <Button size="sm" className="bg-[#16ff9d] hover:bg-[#12e08a] text-[#071d43] font-bold px-4">
              Launch App
            </Button>
          </Link>
        </nav>

      </div>
      {/* Gradient Bar */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#16ff9d] to-[#f645de]" />
    </header>
  );
}
