import { useState } from "react";
import { Link } from "wouter";
import { useWallet } from "@solana/wallet-adapter-react";
import { useStore } from "@/store/useStore";
import { Search, Settings, Menu, Copy, ExternalLink, LogOut, Package } from "lucide-react";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { abbreviateAddress } from "@/lib/format";

export function Navbar() {
  const {
    searchQuery, setSearchQuery,
    settingsOpen, setSettingsOpen,
    menuOpen, setMenuOpen,
    walletAddress, setWalletModalOpen,
    setAppMode,
  } = useStore();

  const { disconnect } = useWallet();

  const [walletMenuOpen, setWalletMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!walletAddress) return;
    navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const handleDisconnect = async () => {
    setWalletMenuOpen(false);
    await disconnect();
    // WalletSync handles clearing walletAddress + setAppMode("market")
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#071d43] shadow-md">
      <div className="flex items-center justify-between px-4 lg:px-6 h-14">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 cursor-pointer">
          <svg width="36" height="36" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-label="BubbleVerse">
            <circle cx="16" cy="18" r="13" fill="#16ff9d"/>
            <circle cx="32" cy="32" r="14" fill="#f645de"/>
          </svg>
          <span className="hidden sm:block text-white font-bold text-xl tracking-tight select-none">
            bubbleverse
          </span>
        </Link>

        {/* Search */}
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

        {/* Right cluster */}
        <div className="flex items-center gap-2 shrink-0">

          {walletAddress ? (
            /* ── Connected wallet chip + dropdown ── */
            <div className="relative">
              <button
                onClick={() => setWalletMenuOpen(v => !v)}
                className="flex items-center gap-2 h-9 pl-1.5 pr-3 rounded-full bg-[#0f2245] border border-[#16ff9d]/30 hover:border-[#16ff9d]/60 transition-all shadow-[0_0_10px_rgba(22,255,157,0.08)]"
              >
                {/* Gradient avatar */}
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#16ff9d] to-[#f645de] flex items-center justify-center shrink-0">
                  <span className="text-[9px] font-black text-[#041128] leading-none">
                    {walletAddress.slice(0, 2).toUpperCase()}
                  </span>
                </div>
                <span className="text-xs font-mono font-semibold text-white/90 tracking-tight">
                  {abbreviateAddress(walletAddress)}
                </span>
              </button>

              {/* Dropdown menu */}
              <AnimatePresence>
                {walletMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-[60]"
                      onClick={() => setWalletMenuOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.97 }}
                      transition={{ type: 'spring', damping: 26, stiffness: 300, mass: 0.5 }}
                      className="absolute top-11 right-0 z-[61] w-56 bg-[#071d43] rounded-2xl border border-white/[0.1] shadow-2xl overflow-hidden"
                    >
                      <div className="h-[2px] w-full bg-gradient-to-r from-[#16ff9d] to-[#f645de]" />
                      <div className="px-3 py-3">
                        {/* Full address label */}
                        <div className="text-[10px] text-white/25 font-mono px-2 pb-2 truncate">
                          {walletAddress}
                        </div>

                        <WalletMenuItem
                          icon={<Copy className="w-4 h-4" />}
                          label={copied ? 'Copied!' : 'Copy Address'}
                          onClick={handleCopy}
                        />
                        <a
                          href={`https://solscan.io/account/${walletAddress}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setWalletMenuOpen(false)}
                          className="w-full flex items-center gap-2.5 px-2 py-2.5 rounded-xl hover:bg-white/[0.06] text-white/65 hover:text-white transition-all text-sm"
                        >
                          <ExternalLink className="w-4 h-4 shrink-0 text-white/35" />
                          View on Solscan
                        </a>
                        <WalletMenuItem
                          icon={<Package className="w-4 h-4" />}
                          label="Portfolio View"
                          onClick={() => { setWalletMenuOpen(false); setAppMode('portfolio'); }}
                        />

                        <div className="h-px bg-white/[0.06] my-1.5" />

                        <WalletMenuItem
                          icon={<LogOut className="w-4 h-4" />}
                          label="Disconnect"
                          onClick={handleDisconnect}
                          danger
                        />
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          ) : (
            /* ── Connect Wallet button ── */
            <button
              onClick={() => setWalletModalOpen(true)}
              className="h-9 px-4 rounded-full bg-gradient-to-r from-[#16ff9d] to-[#f645de] text-[#041128] text-sm font-bold hover:opacity-90 active:scale-95 transition-all"
            >
              Connect Wallet
            </button>
          )}

          <button
            onClick={() => { setSettingsOpen(!settingsOpen); if (menuOpen) setMenuOpen(false); }}
            title="Settings"
            className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all ${
              settingsOpen ? 'bg-[#16ff9d]/15 text-[#16ff9d]' : 'text-white/50 hover:text-white hover:bg-white/[0.07]'
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            onClick={() => { setMenuOpen(!menuOpen); if (settingsOpen) setSettingsOpen(false); }}
            title="Menu"
            className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all ${
              menuOpen ? 'bg-[#16ff9d]/15 text-[#16ff9d]' : 'text-white/50 hover:text-white hover:bg-white/[0.07]'
            }`}
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Gradient bar */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#16ff9d] to-[#f645de]" />
    </header>
  );
}

function WalletMenuItem({
  icon, label, onClick, danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-2 py-2.5 rounded-xl transition-all text-sm text-left ${
        danger
          ? 'text-white/50 hover:text-[#f645de] hover:bg-[#f645de]/10'
          : 'text-white/65 hover:text-white hover:bg-white/[0.06]'
      }`}
    >
      <span className={`shrink-0 ${danger ? '' : 'text-white/35'}`}>{icon}</span>
      {label}
    </button>
  );
}
