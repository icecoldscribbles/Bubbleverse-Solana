import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Wallet, Loader2, AlertCircle } from 'lucide-react';
import { useStore } from '@/store/useStore';

type WalletId = 'phantom' | 'solflare' | 'backpack';

interface WalletOption {
  id: WalletId;
  name: string;
  available: boolean;
  connect: () => Promise<string | null>;
}

// ── Official-style SVG wallet logos ──────────────────────────────────────────

const PhantomLogo = ({ spinning }: { spinning?: boolean }) =>
  spinning ? (
    <Loader2 className="w-5 h-5 text-white animate-spin" />
  ) : (
    <svg viewBox="0 0 128 128" className="w-9 h-9" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="128" height="128" rx="26" fill="url(#ph-bg)" />
      <defs>
        <linearGradient id="ph-bg" x1="0" y1="0" x2="128" y2="128" gradientUnits="userSpaceOnUse">
          <stop stopColor="#534bb1" />
          <stop offset="1" stopColor="#551bf9" />
        </linearGradient>
      </defs>
      {/* Ghost body */}
      <path
        d="M64 24C44.1 24 28 40.1 28 60v30l8-8 8 8 8-8 8 8 8-8 8 8 8-8 8 8V60C104 40.1 87.9 24 64 24z"
        fill="white"
      />
      {/* Eyes */}
      <circle cx="52" cy="58" r="7" fill="#7c6ff7" />
      <circle cx="76" cy="58" r="7" fill="#7c6ff7" />
      <circle cx="54" cy="56" r="3" fill="white" />
      <circle cx="78" cy="56" r="3" fill="white" />
    </svg>
  );

const SolflareLogo = ({ spinning }: { spinning?: boolean }) =>
  spinning ? (
    <Loader2 className="w-5 h-5 text-white animate-spin" />
  ) : (
    <svg viewBox="0 0 128 128" className="w-9 h-9" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="128" height="128" rx="26" fill="url(#sf-bg)" />
      <defs>
        <linearGradient id="sf-bg" x1="0" y1="0" x2="128" y2="128" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FC8628" />
          <stop offset="1" stopColor="#F6B012" />
        </linearGradient>
      </defs>
      {/* Flame / sun shape */}
      <path
        d="M64 22 C64 22 50 38 50 54 C50 62 55 68 60 70 C57 65 58 58 62 54 C62 66 68 74 72 80 C78 74 82 66 82 56 C82 44 74 34 70 28 C70 28 74 42 68 50 C66 42 64 22 64 22Z"
        fill="white"
        fillOpacity="0.95"
      />
      <ellipse cx="64" cy="88" rx="14" ry="8" fill="white" fillOpacity="0.7" />
    </svg>
  );

const BackpackLogo = ({ spinning }: { spinning?: boolean }) =>
  spinning ? (
    <Loader2 className="w-5 h-5 text-white animate-spin" />
  ) : (
    <svg viewBox="0 0 128 128" className="w-9 h-9" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="128" height="128" rx="26" fill="#111111" />
      {/* Backpack shape */}
      {/* Strap top arc */}
      <path
        d="M48 44 C48 32 80 32 80 44"
        stroke="#E84444" strokeWidth="8" strokeLinecap="round" fill="none"
      />
      {/* Main body */}
      <rect x="34" y="44" width="60" height="56" rx="10" fill="#E84444" />
      {/* Front pocket */}
      <rect x="44" y="66" width="40" height="24" rx="6" fill="#c62828" />
      {/* Pocket zipper pull */}
      <circle cx="64" cy="66" r="3" fill="#E84444" />
      {/* Top handle */}
      <rect x="56" y="36" width="16" height="6" rx="3" fill="#E84444" />
    </svg>
  );

const WALLET_LOGOS: Record<WalletId, React.ComponentType<{ spinning?: boolean }>> = {
  phantom:  PhantomLogo,
  solflare: SolflareLogo,
  backpack: BackpackLogo,
};

// ─────────────────────────────────────────────────────────────────────────────

function detectWallets(): WalletOption[] {
  const win      = window as unknown as Window & Record<string, unknown>;
  const phantom  = (win.phantom as Record<string, unknown>)?.solana as Record<string, unknown> | undefined;
  const solana   = win.solana as Record<string, unknown> | undefined;
  const solflare = win.solflare as Record<string, unknown> | undefined;
  const backpack = win.backpack as Record<string, unknown> | undefined;

  return [
    {
      id: 'phantom',
      name: 'Phantom',
      available: !!(phantom?.isPhantom || solana?.isPhantom),
      connect: async () => {
        const provider = phantom ?? solana;
        if (!provider) { window.open('https://phantom.app', '_blank', 'noopener'); return null; }
        const resp = (await (provider.connect as () => Promise<{ publicKey: { toString(): string } }>)()) as { publicKey: { toString(): string } };
        return resp.publicKey.toString();
      },
    },
    {
      id: 'solflare',
      name: 'Solflare',
      available: !!(solflare as Record<string, unknown>)?.isSolflare,
      connect: async () => {
        if (!solflare) { window.open('https://solflare.com', '_blank', 'noopener'); return null; }
        await (solflare.connect as () => Promise<void>)();
        return ((solflare.publicKey as Record<string, unknown>)?.toString as () => string)?.() ?? null;
      },
    },
    {
      id: 'backpack',
      name: 'Backpack',
      available: !!(backpack as Record<string, unknown>)?.isBackpack,
      connect: async () => {
        if (!backpack) { window.open('https://backpack.app', '_blank', 'noopener'); return null; }
        const resp = await (backpack.connect as () => Promise<{ publicKey: { toString(): string } }>)();
        return resp.publicKey.toString();
      },
    },
  ];
}

export function WalletConnectModal() {
  const { walletModalOpen, setWalletModalOpen, setWalletAddress, setAppMode } = useStore();
  const [wallets, setWallets]       = useState<WalletOption[]>([]);
  const [connecting, setConnecting] = useState<WalletId | null>(null);
  const [error, setError]           = useState<string | null>(null);

  useEffect(() => {
    if (walletModalOpen) {
      setWallets(detectWallets());
      setError(null);
      setConnecting(null);
    }
  }, [walletModalOpen]);

  const close = useCallback(() => {
    if (connecting) return;
    setWalletModalOpen(false);
  }, [connecting, setWalletModalOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [close]);

  const handleConnect = async (wallet: WalletOption) => {
    setConnecting(wallet.id);
    setError(null);
    try {
      const addr = await wallet.connect();
      if (addr) {
        setWalletAddress(addr);
        setWalletModalOpen(false);
        setAppMode('portfolio');
      } else if (!wallet.available) {
        setWalletModalOpen(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection declined or failed.');
    } finally {
      setConnecting(null);
    }
  };

  const installed    = wallets.filter((w) => w.available);
  const notInstalled = wallets.filter((w) => !w.available);

  return (
    <AnimatePresence>
      {walletModalOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300, mass: 0.7 }}
            className="fixed inset-0 z-[61] flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="relative w-full max-w-[360px] bg-[#071d43] rounded-2xl border border-white/[0.1] shadow-2xl overflow-hidden pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="h-[3px] w-full bg-gradient-to-r from-[#16ff9d] to-[#f645de]" />

              <div className="flex items-center justify-between px-5 pt-5 pb-3">
                <div>
                  <h2 className="text-base font-black text-white tracking-tight">Connect Wallet</h2>
                  <p className="text-xs text-white/40 mt-0.5">Connect your Solana wallet to view your personal BubbleVerse.</p>
                </div>
                <button
                  onClick={close}
                  disabled={!!connecting}
                  className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors disabled:opacity-30"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-5 pb-5 space-y-2">
                {error && (
                  <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#f645de]/10 border border-[#f645de]/20 text-[#f645de] text-xs mb-3">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {installed.length > 0 && (
                  <>
                    <div className="text-[10px] text-white/30 uppercase tracking-widest font-medium pb-1">Detected wallets</div>
                    {installed.map((w) => {
                      const Logo = WALLET_LOGOS[w.id];
                      const isConnecting = connecting === w.id;
                      return (
                        <button
                          key={w.id}
                          onClick={() => handleConnect(w)}
                          disabled={!!connecting}
                          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.07] hover:border-[#16ff9d]/30 transition-all disabled:opacity-50 disabled:cursor-wait"
                        >
                          <div className="shrink-0">
                            <Logo spinning={isConnecting} />
                          </div>
                          <div className="text-left min-w-0">
                            <div className="text-sm font-semibold text-white leading-none">
                              {w.name}
                            </div>
                            {isConnecting && (
                              <div className="text-xs text-white/40 mt-0.5">Connecting…</div>
                            )}
                          </div>
                          {!isConnecting && (
                            <div className="ml-auto text-[10px] text-[#16ff9d] font-semibold bg-[#16ff9d]/10 px-2 py-0.5 rounded-full shrink-0">
                              Installed
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </>
                )}

                {notInstalled.length > 0 && (
                  <>
                    <div className="text-[10px] text-white/30 uppercase tracking-widest font-medium pb-1 pt-2">Get a wallet</div>
                    {notInstalled.map((w) => {
                      const Logo = WALLET_LOGOS[w.id];
                      return (
                        <button
                          key={w.id}
                          onClick={() => handleConnect(w)}
                          disabled={!!connecting}
                          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.05] transition-all disabled:opacity-40"
                        >
                          <div className="shrink-0 opacity-40">
                            <Logo />
                          </div>
                          <div className="text-sm font-semibold text-white/50">{w.name}</div>
                          <div className="ml-auto">
                            <Wallet className="w-3.5 h-3.5 text-white/20" />
                          </div>
                        </button>
                      );
                    })}
                  </>
                )}

                {wallets.length === 0 && (
                  <div className="text-center py-6 text-white/40 text-sm">
                    No Solana wallets detected. Install Phantom or Solflare to get started.
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
