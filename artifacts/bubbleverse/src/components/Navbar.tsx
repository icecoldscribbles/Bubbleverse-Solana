import { Link } from "wouter";
import { useRef } from "react";
import { useStore } from "@/store/useStore";
import { Search, Settings, Menu, Wallet } from "lucide-react";
import { Input } from "@/components/ui/input";
import { abbreviateAddress } from "@/lib/format";
import { WalletConnectModal } from "./WalletConnectModal";
import { WalletMenu } from "./WalletMenu";

export function Navbar() {
  const {
    searchQuery, setSearchQuery,
    settingsOpen, setSettingsOpen,
    menuOpen, setMenuOpen,
    walletAddress,
    walletModalOpen, setWalletModalOpen,
    walletMenuOpen, setWalletMenuOpen,
  } = useStore();

  const walletChipRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#071d43] shadow-md">
        <div className="flex items-center justify-between px-4 lg:px-6 h-14">

          {/* Left: Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 cursor-pointer">
            <svg width="36" height="36" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-label="BubbleVerse">
              <circle cx="16" cy="18" r="13" fill="#16ff9d"/>
              <circle cx="32" cy="32" r="14" fill="#f645de"/>
            </svg>
            <span className="hidden sm:block text-white font-bold text-xl tracking-tight select-none">
              bubbleverse
            </span>
          </Link>

          {/* Center: Search */}
          <div className="flex-1 max-w-md mx-3 lg:mx-6">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6193ea] group-focus-within:text-[#16ff9d] transition-colors pointer-events-none" />
              <Input
                type="text"
                placeholder="Search Solana collections..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#0f2245] border-none text-white placeholder:text-[#6193ea] pl-10 h-9 text-sm focus-visible:ring-1 focus-visible:ring-[#16ff9d]"
              />
            </div>
          </div>

          {/* Right: Nav + wallet + icon buttons */}
          <nav className="flex items-center gap-1 sm:gap-2 shrink-0">
            <Link href="/trending" className="text-sm font-medium text-white/70 hover:text-white transition-colors hidden sm:block px-2 py-1">
              Trending
            </Link>
            <Link href="/watchlist" className="text-sm font-medium text-white/70 hover:text-white transition-colors hidden md:block px-2 py-1">
              Watchlist
            </Link>

            <div className="w-px h-5 bg-white/[0.1] mx-1 hidden sm:block" />

            {/* Wallet state */}
            {walletAddress ? (
              <button
                ref={walletChipRef}
                onClick={() => setWalletMenuOpen(!walletMenuOpen)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono font-semibold transition-all ${
                  walletMenuOpen
                    ? 'bg-[#16ff9d]/20 border-[#16ff9d]/60 text-[#16ff9d]'
                    : 'bg-[#16ff9d]/10 border-[#16ff9d]/30 text-[#16ff9d] hover:bg-[#16ff9d]/20'
                }`}
              >
                <Wallet className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{abbreviateAddress(walletAddress)}</span>
              </button>
            ) : (
              <button
                onClick={() => setWalletModalOpen(true)}
                className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#16ff9d]/10 border border-[#16ff9d]/30 text-[#16ff9d] text-xs font-semibold hover:bg-[#16ff9d]/20 transition-all"
              >
                <Wallet className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Connect Wallet</span>
              </button>
            )}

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

      {/* Wallet modals/menus rendered outside header for proper z-index */}
      <WalletConnectModal />
      <WalletMenu anchorRef={walletChipRef} />
    </>
  );
}
