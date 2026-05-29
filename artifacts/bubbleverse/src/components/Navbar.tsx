import { useState, useCallback, useEffect } from "react";
import { Link } from "wouter";
import { useStore } from "@/store/useStore";
import { Search, Settings, Menu, X } from "lucide-react";
import { BvLogo } from "@/components/BvLogo";

export function Navbar() {
  const {
    searchQuery, setSearchQuery,
    settingsOpen, setSettingsOpen,
    menuOpen, setMenuOpen,
  } = useStore();

  const [inputValue, setInputValue] = useState(searchQuery);

  // Keep the visible input in sync when searchQuery is cleared/changed elsewhere
  // (e.g. the "Exit wallet" button in AppPage calls setSearchQuery("")).
  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  const handleInputChange = useCallback((value: string) => {
    setInputValue(value);
    setSearchQuery(value);
  }, [setSearchQuery]);

  const clearSearch = useCallback(() => {
    setInputValue("");
    setSearchQuery("");
  }, [setSearchQuery]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div className="relative bg-[#071d43] h-[64px] sm:h-[68px] shadow-[0_2px_18px_rgba(0,0,0,0.35)]">
        <div className="h-full w-full px-4 sm:px-6 lg:px-8 flex items-center gap-3 sm:gap-5">

          {/* Logo + wordmark */}
          <Link href="/" className="flex items-center gap-2 shrink-0 cursor-pointer group">
            <BvLogo size={32} className="sm:!w-[38px] sm:!h-[38px] transition-transform group-hover:scale-[1.04]" />
            <span className="text-white font-black text-[15px] sm:text-[20px] tracking-tight select-none lowercase">
              bubbleverse
            </span>
          </Link>

          {/* Centered collection search */}
          <div className="hidden md:block flex-1 max-w-[560px] mx-auto relative">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6193ea] group-focus-within:text-[#16ff9d] transition-colors pointer-events-none" />
              <input
                type="text"
                placeholder="Search NFT collection or paste a wallet address…"
                value={inputValue}
                onChange={(e) => handleInputChange(e.target.value)}
                className="w-full bg-[#0c1f40] rounded-full border border-white/[0.08] text-white placeholder:text-[#6193ea] placeholder:text-[13px] pl-11 pr-10 h-9 sm:h-10 text-[13px] focus:outline-none focus:border-[#16ff9d]/40 focus:ring-2 focus:ring-[#16ff9d]/15 transition-all"
              />
              {inputValue && (
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center rounded-full hover:bg-white/10 text-white/40 hover:text-white transition-all"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Mobile spacer */}
          <div className="flex-1 md:hidden" />

          {/* Right cluster */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              onClick={() => { setSettingsOpen(!settingsOpen); if (menuOpen) setMenuOpen(false); }}
              title="Settings"
              className={`w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg transition-all ${
                settingsOpen ? 'bg-[#16ff9d]/15 text-[#16ff9d]' : 'text-white/70 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              <Settings className="w-[18px] h-[18px]" />
            </button>

            <button
              onClick={() => { setMenuOpen(!menuOpen); if (settingsOpen) setSettingsOpen(false); }}
              title="Menu"
              className={`w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg transition-all ${
                menuOpen ? 'bg-[#16ff9d]/15 text-[#16ff9d]' : 'text-white/70 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              <Menu className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
      </div>

      {/* Thin neon divider */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-[#16ff9d]/60 to-transparent" />
    </header>
  );
}
