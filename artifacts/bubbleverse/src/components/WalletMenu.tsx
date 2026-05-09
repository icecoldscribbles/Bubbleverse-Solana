import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, ExternalLink, LayoutGrid, LogOut, Check } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useState } from 'react';

function disconnectSolanaWallet() {
  const win = window as unknown as Window & Record<string, unknown>;
  const phantom  = (win.phantom as Record<string, unknown>)?.solana as Record<string, unknown> | undefined;
  const solflare = win.solflare as Record<string, unknown> | undefined;
  try { (phantom?.disconnect as (() => void) | undefined)?.(); } catch { /* ignore */ }
  try { ((win.solana as Record<string, unknown>)?.disconnect as (() => void) | undefined)?.(); } catch { /* ignore */ }
  try { (solflare?.disconnect as (() => void) | undefined)?.(); } catch { /* ignore */ }
}

interface WalletMenuProps {
  anchorRef?: React.RefObject<HTMLElement | null>;
}

export function WalletMenu({ anchorRef }: WalletMenuProps) {
  const {
    walletMenuOpen, setWalletMenuOpen,
    walletAddress, setWalletAddress,
    setAppMode, setPortfolioCollections,
  } = useStore();

  const menuRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!walletMenuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setWalletMenuOpen(false); };
    const onClick = (e: MouseEvent) => {
      if (
        menuRef.current && !menuRef.current.contains(e.target as Node) &&
        anchorRef?.current && !anchorRef.current.contains(e.target as Node)
      ) {
        setWalletMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [walletMenuOpen, setWalletMenuOpen, anchorRef]);

  const handleCopy = async () => {
    if (!walletAddress) return;
    await navigator.clipboard.writeText(walletAddress).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSolscan = () => {
    window.open(`https://solscan.io/account/${walletAddress}`, '_blank', 'noopener');
    setWalletMenuOpen(false);
  };

  const handlePortfolio = () => {
    setAppMode('portfolio');
    setWalletMenuOpen(false);
  };

  const handleDisconnect = () => {
    disconnectSolanaWallet();
    setWalletAddress(null);
    setPortfolioCollections([]);
    setAppMode('market');
    setWalletMenuOpen(false);
  };

  if (!walletAddress) return null;

  const short = `${walletAddress.slice(0, 4)}…${walletAddress.slice(-4)}`;

  return (
    <AnimatePresence>
      {walletMenuOpen && (
        <motion.div
          ref={menuRef}
          initial={{ opacity: 0, y: -6, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.97 }}
          transition={{ type: 'spring', damping: 28, stiffness: 320, mass: 0.6 }}
          className="fixed top-[57px] right-4 z-[65] w-[230px] bg-[#071d43] rounded-xl border border-white/[0.1] shadow-2xl overflow-hidden"
        >
          <div className="h-[2px] w-full bg-gradient-to-r from-[#16ff9d] to-[#f645de]" />

          {/* Address */}
          <div className="px-4 pt-3 pb-2">
            <div className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Connected</div>
            <div className="font-mono text-sm text-[#16ff9d] font-semibold">{short}</div>
          </div>

          <div className="px-2 pb-2 space-y-0.5">
            <button
              onClick={handleCopy}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-white/[0.06] transition-colors text-left"
            >
              {copied ? <Check className="w-4 h-4 text-[#16ff9d]" /> : <Copy className="w-4 h-4 text-white/40" />}
              <span className="text-sm text-white/80">{copied ? 'Copied!' : 'Copy address'}</span>
            </button>

            <button
              onClick={handleSolscan}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-white/[0.06] transition-colors text-left"
            >
              <ExternalLink className="w-4 h-4 text-white/40" />
              <span className="text-sm text-white/80">View on Solscan</span>
            </button>

            <button
              onClick={handlePortfolio}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-white/[0.06] transition-colors text-left"
            >
              <LayoutGrid className="w-4 h-4 text-white/40" />
              <span className="text-sm text-white/80">Portfolio View</span>
            </button>

            <div className="h-px bg-white/[0.06] mx-1 my-1" />

            <button
              onClick={handleDisconnect}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-[#f645de]/10 transition-colors text-left"
            >
              <LogOut className="w-4 h-4 text-[#f645de]/70" />
              <span className="text-sm text-[#f645de]/80">Disconnect</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
