import { useState, useRef, useEffect, useCallback } from "react";
import { Link } from "wouter";
import { PublicKey } from "@solana/web3.js";
import { useStore } from "@/store/useStore";
import { Search, Settings, Menu, Copy, ExternalLink, X, Wallet } from "lucide-react";
import { Input } from "@/components/ui/input";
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
    walletInputFocusTick,
  } = useStore();

  const inputRef = useRef<HTMLInputElement>(null);

  // Local input state — decoupled from both searchQuery and searchedWalletAddress
  const [inputValue, setInputValue] = useState(searchQuery);
  const [isValidAddress, setIsValidAddress] = useState(false);
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [copied, setCopied] = useState(false);

  // When walletInputFocusTick increments (triggered by ControlsBar / MenuPanel),
  // focus and clear the search input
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
    // Only update collection search query when NOT a wallet address
    if (!valid) {
      setSearchQuery(value);
    }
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
    if (e.key === "Enter") {
      if (isValidAddress) {
        submitWalletAddress(inputValue);
      }
      // Non-address: collection search already live-filtered via setSearchQuery above
    }
    if (e.key === "Escape") {
      setShowSuggestion(false);
      inputRef.current?.blur();
    }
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

        {/* Smart search bar */}
        <div className="flex-1 max-w-md mx-3 lg:mx-6 relative">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6193ea] group-focus-within:text-[#16ff9d] transition-colors pointer-events-none" />
            <Input
              ref={inputRef}
              type="text"
              placeholder="Search collections or paste wallet address..."
              value={inputValue}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => {
                if (isValidAddress && inputValue.trim().length > 0) setShowSuggestion(true);
              }}
              onBlur={() => {
                // Small delay so click on suggestion registers first
                setTimeout(() => setShowSuggestion(false), 150);
              }}
              className="w-full bg-[#0f2245] border-none text-white placeholder:text-[#6193ea] pl-10 h-9 text-sm focus-visible:ring-1 focus-visible:ring-[#16ff9d]"
            />
            {inputValue && (
              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => { setInputValue(""); setSearchQuery(""); setIsValidAddress(false); setShowSuggestion(false); }}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center rounded-full hover:bg-white/10 text-white/30 hover:text-white/60 transition-all"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Wallet address suggestion dropdown */}
          <AnimatePresence>
            {showSuggestion && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.12 }}
                className="absolute top-11 left-0 right-0 z-[70] bg-[#071d43] rounded-xl border border-[#16ff9d]/30 shadow-2xl overflow-hidden"
              >
                <div className="h-[2px] w-full bg-gradient-to-r from-[#16ff9d] to-[#f645de]" />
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
                    <div className="text-white/35 text-xs font-mono mt-0.5 truncate max-w-[280px]">
                      {inputValue.trim()}
                    </div>
                  </div>
                  <div className="ml-auto text-[#16ff9d]/50 text-xs shrink-0">↵ Enter</div>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right cluster */}
        <div className="flex items-center gap-2 shrink-0">

          {searchedWalletAddress ? (
            /* ── Viewing wallet pill ── */
            <div className="relative group">
              <div className="flex items-center gap-1 h-9 pl-1.5 pr-1.5 rounded-full bg-[#0f2245] border border-[#16ff9d]/30">
                {/* Gradient avatar */}
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#16ff9d] to-[#f645de] flex items-center justify-center shrink-0">
                  <span className="text-[9px] font-black text-[#041128] leading-none">
                    {searchedWalletAddress.slice(0, 2).toUpperCase()}
                  </span>
                </div>
                <div className="flex flex-col px-1.5">
                  <span className="text-[9px] text-white/35 leading-none">Viewing</span>
                  <span className="text-xs font-mono font-semibold text-white/90 tracking-tight leading-tight">
                    {abbreviateAddress(searchedWalletAddress)}
                  </span>
                </div>
                {/* Action buttons */}
                <div className="flex items-center gap-0.5 ml-0.5">
                  <button
                    onClick={handleCopyAddress}
                    title="Copy address"
                    className="w-6 h-6 flex items-center justify-center rounded-full text-white/30 hover:text-[#16ff9d] hover:bg-[#16ff9d]/10 transition-all"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  <a
                    href={`https://solscan.io/account/${searchedWalletAddress}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="View on Solscan"
                    className="w-6 h-6 flex items-center justify-center rounded-full text-white/30 hover:text-[#16ff9d] hover:bg-[#16ff9d]/10 transition-all"
                  >
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    onClick={handleClearWallet}
                    title="Change wallet"
                    className="w-6 h-6 flex items-center justify-center rounded-full text-white/30 hover:text-[#f645de] hover:bg-[#f645de]/10 transition-all"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
              {/* Copy feedback */}
              <AnimatePresence>
                {copied && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute top-11 right-0 bg-[#071d43] border border-[#16ff9d]/20 rounded-lg px-2 py-1 text-[10px] text-[#16ff9d] whitespace-nowrap"
                  >
                    Copied!
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            /* ── Wallet Lookup button ── */
            <button
              onClick={() => { inputRef.current?.focus(); inputRef.current?.select(); }}
              className="h-9 px-4 rounded-full bg-gradient-to-r from-[#16ff9d] to-[#f645de] text-[#041128] text-sm font-bold hover:opacity-90 active:scale-95 transition-all flex items-center gap-1.5"
            >
              <Wallet className="w-3.5 h-3.5" />
              View Wallet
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
