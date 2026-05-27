import { useState, useRef, useEffect, useCallback } from "react";
import { Link } from "wouter";
import { PublicKey } from "@solana/web3.js";
import { useStore } from "@/store/useStore";
import { Search, Settings, Menu, Copy, ExternalLink, X, Wallet } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { abbreviateAddress } from "@/lib/format";

function isSolanaAddress(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length < 32 || trimmed.length > 44) return false;
  try {
    new PublicKey(trimmed);
    return true;
  } catch {
    return false;
  }
}

export function Navbar() {
  const {
    searchQuery, setSearchQuery,
    settingsOpen, setSettingsOpen,
    menuOpen, setMenuOpen,
    searchedWalletAddress, setSearchedWalletAddress,
    setAppMode,
    walletInputFocusTick, bumpWalletInputFocus,
  } = useStore();

  const inputRef = useRef<HTMLInputElement>(null);

  const [inputValue, setInputValue] = useState(searchQuery);
  const [isValidAddress, setIsValidAddress] = useState(false);
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (walletInputFocusTick === 0) return;
    inputRef.current?.focus();
    inputRef.current?.select();
  }, [walletInputFocusTick]);

  const handleInputChange = useCallback((value: string) => {
    setInputValue(value);
    const valid = isSolanaAddress(value);
    setIsValidAddress(valid);
    setShowSuggestion(valid && value.trim().length > 0);
    if (!valid) setSearchQuery(value);
  }, [setSearchQuery]);

  const submitWalletAddress = useCallback((address: string) => {
    const trimmed = address.trim();
    setSearchedWalletAddress(trimmed);
    setAppMode("portfolio");
    setInputValue("");
    setSearchQuery("");
    setShowSuggestion(false);
    setIsValidAddress(false);
    inputRef.current?.blur();
  }, [setSearchedWalletAddress, setAppMode, setSearchQuery]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && isValidAddress) submitWalletAddress(inputValue);
    if (e.key === "Escape") { setShowSuggestion(false); inputRef.current?.blur(); }
  }, [isValidAddress, inputValue, submitWalletAddress]);

  const handleClearWallet = useCallback(() => {
    setSearchedWalletAddress(null);
    setAppMode("market");
  }, [setSearchedWalletAddress, setAppMode]);

  const handleCopyAddress = useCallback(() => {
    if (!searchedWalletAddress) return;
    navigator.clipboard.writeText(searchedWalletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  }, [searchedWalletAddress]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div className="relative bg-[#071d43] h-[72px] sm:h-[80px] shadow-[0_4px_25px_rgba(0,0,0,0.25)]">
        <div className="h-full max-w-[1440px] mx-auto px-3 sm:px-6 flex items-center gap-3 sm:gap-6">

          {/* Logo + wordmark */}
          <Link href="/" className="flex items-center gap-2 shrink-0 cursor-pointer">
            <svg width="44" height="44" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-label="BubbleVerse" className="sm:w-[56px] sm:h-[56px]">
              <defs>
                <radialGradient id="bv-grad-a" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#16ff9d" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#16ff9d" stopOpacity="0.4" />
                </radialGradient>
                <radialGradient id="bv-grad-b" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f645de" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#f645de" stopOpacity="0.4" />
                </radialGradient>
              </defs>
              <circle cx="17" cy="18" r="13" fill="url(#bv-grad-a)" />
              <circle cx="32" cy="32" r="14" fill="url(#bv-grad-b)" />
            </svg>
            <span className="text-white font-black text-[18px] sm:text-[26px] tracking-tight select-none lowercase">
              bubbleverse
            </span>
          </Link>

          {/* Centered search */}
          <div className="flex-1 max-w-[520px] mx-auto relative">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6193ea] group-focus-within:text-[#16ff9d] transition-colors pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                placeholder="search chain, collection name…"
                value={inputValue}
                onChange={(e) => handleInputChange(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => { if (isValidAddress && inputValue.trim().length > 0) setShowSuggestion(true); }}
                onBlur={() => { setTimeout(() => setShowSuggestion(false), 150); }}
                className="w-full bg-[#0f2245] rounded-full border border-white/[0.06] text-white placeholder:text-[#6193ea] placeholder:text-sm pl-11 pr-10 h-10 sm:h-11 text-sm focus:outline-none focus:border-[#16ff9d]/40 focus:ring-2 focus:ring-[#16ff9d]/20 transition-all"
              />
              {inputValue && (
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => { setInputValue(""); setSearchQuery(""); setIsValidAddress(false); setShowSuggestion(false); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center rounded-full hover:bg-white/10 text-white/40 hover:text-white transition-all"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <AnimatePresence>
              {showSuggestion && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.12 }}
                  className="absolute top-12 left-0 right-0 z-[70] bg-[#071d43] rounded-2xl border border-[#16ff9d]/30 shadow-2xl overflow-hidden"
                >
                  <button
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => submitWalletAddress(inputValue)}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/[0.05] transition-all text-left"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#16ff9d]/20 to-[#f645de]/20 border border-[#16ff9d]/30 flex items-center justify-center shrink-0">
                      <Wallet className="w-4 h-4 text-[#16ff9d]" />
                    </div>
                    <div>
                      <div className="text-white/90 text-sm font-semibold">View wallet portfolio</div>
                      <div className="text-white/35 text-xs font-mono mt-0.5 truncate max-w-[280px]">{inputValue.trim()}</div>
                    </div>
                    <div className="ml-auto text-[#16ff9d]/50 text-xs shrink-0">↵ Enter</div>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right cluster */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {searchedWalletAddress ? (
              <div className="relative hidden md:block">
                <div className="flex items-center gap-1 h-10 pl-1.5 pr-1.5 rounded-full bg-[#0f2245] border border-[#16ff9d]/30">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#16ff9d] to-[#f645de] flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-black text-[#041128] leading-none">
                      {searchedWalletAddress.slice(0, 2).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex flex-col px-1.5">
                    <span className="text-[9px] text-white/35 leading-none">Viewing</span>
                    <span className="text-xs font-mono font-semibold text-white/90 tracking-tight leading-tight">
                      {abbreviateAddress(searchedWalletAddress)}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5 ml-0.5">
                    <button onClick={handleCopyAddress} title="Copy address" className="w-6 h-6 flex items-center justify-center rounded-full text-white/30 hover:text-[#16ff9d] hover:bg-[#16ff9d]/10 transition-all">
                      <Copy className="w-3 h-3" />
                    </button>
                    <a href={`https://solscan.io/account/${searchedWalletAddress}`} target="_blank" rel="noopener noreferrer" title="View on Solscan" className="w-6 h-6 flex items-center justify-center rounded-full text-white/30 hover:text-[#16ff9d] hover:bg-[#16ff9d]/10 transition-all">
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <button onClick={handleClearWallet} title="Clear wallet" className="w-6 h-6 flex items-center justify-center rounded-full text-white/30 hover:text-[#f645de] hover:bg-[#f645de]/10 transition-all">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <AnimatePresence>
                  {copied && (
                    <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute top-12 right-0 bg-[#071d43] border border-[#16ff9d]/20 rounded-lg px-2 py-1 text-[10px] text-[#16ff9d] whitespace-nowrap">
                      Copied!
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                onClick={() => { bumpWalletInputFocus(); inputRef.current?.focus(); }}
                className="h-10 sm:h-11 px-4 sm:px-6 rounded-full bg-[#16ff9d] hover:bg-[#13e58c] text-[#041128] font-bold text-[13px] sm:text-sm tracking-tight transition-all shadow-[0_0_20px_rgba(22,255,157,0.35)] hover:shadow-[0_0_28px_rgba(22,255,157,0.55)] whitespace-nowrap"
              >
                connect wallet
              </button>
            )}

            <button
              onClick={() => { setSettingsOpen(!settingsOpen); if (menuOpen) setMenuOpen(false); }}
              title="Settings"
              className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg transition-all ${
                settingsOpen ? 'bg-[#16ff9d]/15 text-[#16ff9d]' : 'text-white/70 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              <Settings className="w-5 h-5" />
            </button>

            <button
              onClick={() => { setMenuOpen(!menuOpen); if (settingsOpen) setSettingsOpen(false); }}
              title="Menu"
              className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg transition-all ${
                menuOpen ? 'bg-[#16ff9d]/15 text-[#16ff9d]' : 'text-white/70 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Gradient underline */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#16ff9d] via-[#16ff9d]/70 to-[#f645de]" />
    </header>
  );
}
