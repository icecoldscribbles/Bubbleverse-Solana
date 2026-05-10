import { motion, AnimatePresence } from 'framer-motion';
import { X, LayoutGrid, Wallet, Star, Settings, FileText, Info, Shield, Lock } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { useEffect } from 'react';
import { useStore } from '@/store/useStore';

interface MenuItemProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
  danger?: boolean;
}

function MenuItem({ icon, label, onClick, active, danger }: MenuItemProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all text-left ${
        active
          ? 'bg-[#16ff9d]/10 text-[#16ff9d] border border-[#16ff9d]/20'
          : danger
          ? 'hover:bg-[#f645de]/10 text-white/60 hover:text-[#f645de]'
          : 'hover:bg-white/[0.06] text-white/70 hover:text-white'
      }`}
    >
      <span className={`w-4 h-4 shrink-0 ${active ? 'text-[#16ff9d]' : ''}`}>{icon}</span>
      <span className="text-sm font-medium">{label}</span>
      {active && (
        <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#16ff9d]" />
      )}
    </button>
  );
}

function LinkItem({ icon, label, href, onClick }: { icon: React.ReactNode; label: string; href: string; onClick: () => void }) {
  return (
    <Link href={href}>
      <button
        onClick={onClick}
        className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-white/[0.06] text-white/60 hover:text-white transition-all text-left"
      >
        <span className="w-4 h-4 shrink-0 text-white/40">{icon}</span>
        <span className="text-sm font-medium">{label}</span>
      </button>
    </Link>
  );
}

export function MenuPanel() {
  const {
    menuOpen, setMenuOpen,
    appMode, setAppMode,
    searchedWalletAddress, bumpWalletInputFocus,
    settingsOpen, setSettingsOpen,
    watchlistOnly, setWatchlistOnly,
  } = useStore();

  const [location] = useLocation();

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen, setMenuOpen]);

  const close = () => setMenuOpen(false);

  const handleMarketView = () => {
    setAppMode('market');
    setWatchlistOnly(false);
    close();
  };

  const handlePortfolioView = () => {
    if (!searchedWalletAddress) {
      close();
      bumpWalletInputFocus();
    } else {
      setAppMode('portfolio');
      close();
    }
  };

  const handleWatchlist = () => {
    setAppMode('market');
    setWatchlistOnly(true);
    close();
  };

  const handleSettings = () => {
    close();
    setSettingsOpen(!settingsOpen);
  };

  return (
    <AnimatePresence>
      {menuOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, x: 40, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.97 }}
            transition={{ type: 'spring', damping: 28, stiffness: 260, mass: 0.7 }}
            className="fixed top-[60px] right-4 z-[51] w-[260px] bg-[#071d43] rounded-2xl border border-white/[0.1] shadow-2xl overflow-hidden"
          >
            <div className="h-[3px] w-full bg-gradient-to-r from-[#16ff9d] to-[#f645de]" />

            <div className="flex items-center justify-between px-4 pt-4 pb-2">
              <h3 className="text-sm font-black text-white tracking-tight">Menu</h3>
              <button
                onClick={close}
                className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-3 pb-4">
              {/* Views */}
              <div className="mb-1">
                <div className="text-[10px] text-white/25 uppercase tracking-widest font-medium px-1 py-2">Views</div>
                <MenuItem
                  icon={<LayoutGrid />}
                  label="Market View"
                  onClick={handleMarketView}
                  active={appMode === 'market' && location === '/app' && !watchlistOnly}
                />
                <MenuItem
                  icon={<Wallet />}
                  label="Portfolio View"
                  onClick={handlePortfolioView}
                  active={appMode === 'portfolio'}
                />
                <MenuItem
                  icon={<Star />}
                  label="Watchlist"
                  onClick={handleWatchlist}
                  active={watchlistOnly}
                />
              </div>

              <div className="h-px bg-white/[0.06] my-2" />

              {/* App */}
              <div className="mb-1">
                <div className="text-[10px] text-white/25 uppercase tracking-widest font-medium px-1 py-2">App</div>
                <MenuItem
                  icon={<Settings />}
                  label="Settings"
                  onClick={handleSettings}
                />
                <LinkItem icon={<Info />} label="About BubbleVerse" href="/about" onClick={close} />
              </div>

              <div className="h-px bg-white/[0.06] my-2" />

              {/* Legal */}
              <div>
                <div className="text-[10px] text-white/25 uppercase tracking-widest font-medium px-1 py-2">Legal</div>
                <LinkItem icon={<FileText />} label="Paperworks" href="/paperworks" onClick={close} />
                <LinkItem icon={<Shield />} label="Terms & Conditions" href="/paperworks" onClick={close} />
                <LinkItem icon={<Lock />} label="Privacy Policy" href="/paperworks" onClick={close} />
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
