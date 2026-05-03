import { Link } from "wouter";
import { useStore } from "@/store/useStore";
import { Search, Settings, Menu } from "lucide-react";
import { Input } from "@/components/ui/input";

export function Navbar() {
  const { searchQuery, setSearchQuery, settingsOpen, setSettingsOpen, menuOpen, setMenuOpen } = useStore();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#071d43] shadow-md">
      <div className="flex items-center justify-between px-4 lg:px-6 h-14">

        {/* Left: Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0 cursor-pointer">
          <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-[#16ff9d] to-[#f645de]">
            <span className="text-[#071d43] font-black text-sm leading-none">B</span>
          </div>
          <span className="font-['Avenir_LT_Pro',_'Arial_Black',sans-serif] text-xl font-black tracking-tight text-white hidden sm:block">
            bubbleverse
          </span>
        </Link>

        {/* Center: Search */}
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

        {/* Right: Nav + icon buttons */}
        <nav className="flex items-center gap-1 sm:gap-2 shrink-0">
          <Link href="/trending" className="text-sm font-medium text-white/70 hover:text-white transition-colors hidden sm:block px-2 py-1">
            Trending
          </Link>
          <Link href="/watchlist" className="text-sm font-medium text-white/70 hover:text-white transition-colors hidden md:block px-2 py-1">
            Watchlist
          </Link>
          <Link href="/portfolio" className="text-sm font-medium text-white/70 hover:text-white transition-colors hidden lg:block px-2 py-1">
            Portfolio
          </Link>

          <div className="w-px h-5 bg-white/[0.1] mx-1 hidden sm:block" />

          <button
            onClick={() => { setSettingsOpen(!settingsOpen); if (menuOpen) setMenuOpen(false); }}
            title="Settings"
            className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all ${
              settingsOpen
                ? 'bg-[#16ff9d]/15 text-[#16ff9d]'
                : 'text-white/50 hover:text-white hover:bg-white/[0.07]'
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            onClick={() => { setMenuOpen(!menuOpen); if (settingsOpen) setSettingsOpen(false); }}
            title="Menu"
            className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all ${
              menuOpen
                ? 'bg-[#16ff9d]/15 text-[#16ff9d]'
                : 'text-white/50 hover:text-white hover:bg-white/[0.07]'
            }`}
          >
            <Menu className="w-4 h-4" />
          </button>
        </nav>

      </div>
      {/* Gradient Bar */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#16ff9d] to-[#f645de]" />
    </header>
  );
}
