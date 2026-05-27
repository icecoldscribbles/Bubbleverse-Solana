import { useState, useRef, useEffect, useCallback } from "react";
import { Link } from "wouter";
import { PublicKey } from "@solana/web3.js";
import { useStore } from "@/store/useStore";
import { Search, Settings, Menu, Copy, ExternalLink, X, Wallet } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { abbreviateAddress } from "@/lib/format";
import { BvLogo } from "@/components/BvLogo";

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
      <div className="relative bg-[#071d43] h-[64px] sm:h-[68px] shadow-[0_2px_18px_rgba(0,0,0,0.35)]">
        <div className="h-full w-full px-4 sm:px-6 lg:px-8 flex items-center gap-3 sm:gap-5">

          {/* Logo + wordmark */}
          <Link href="/" className="flex items-center gap-2 shrink-0 cursor-pointer group">
            <BvLogo size={32} className="sm:!w-[38px] sm:!h-[38px] transition-transform group-hover:scale-[1.04]" />
            <span className="text-white font-black text-[15px] sm:text-[20px] tracking-tight select-none lowercase">
              bubbleverse
            </span>
          </Link>

          {/* Centered search — hidden on small screens to leave room for actions */}
          <div className="hidden md:block flex-1 max-w-[560px] mx-auto relative">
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
                className="w-full bg-[#0c1f40] rounded-full border border-white/[0.08] text-white placeholder:text-[#6193ea] placeholder:text-[13px] pl-11 pr-10 h-9 sm:h-10 text-[13px] focus:outline-none focus:border-[#16ff9d]/40 focus:ring-2 focus:ring-[#16ff9d]/15 transition-all"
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

          {/* Mobile spacer — pushes right cluster to the edge when search is hidden */}
          <div className="flex-1 md:hidden" />

          {/* Right cluster */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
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
                className="h-8 sm:h-10 px-3 sm:px-5 rounded-full bg-gradient-to-r from-[#16ff9d] via-[#3df0c4] to-[#f645de] text-[#041128] font-bold text-[12px] sm:text-[13px] tracking-tight transition-all shadow-[0_0_18px_rgba(22,255,157,0.30)] hover:shadow-[0_0_28px_rgba(246,69,222,0.45)] hover:brightness-110 whitespace-nowrap"
              >
                <span className="hidden xs:inline sm:inline">connect wallet</span>
                <span className="inline xs:hidden sm:hidden">connect</span>
              </button>
            )}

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
