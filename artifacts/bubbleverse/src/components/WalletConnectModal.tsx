import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Wallet, Loader2, AlertCircle, ExternalLink } from "lucide-react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletReadyState, type WalletName } from "@solana/wallet-adapter-base";
import { useStore } from "@/store/useStore";

// Install links for wallets that aren't detected
const INSTALL_URLS: Record<string, string> = {
  Phantom:  "https://phantom.app",
  Solflare: "https://solflare.com",
  Backpack: "https://backpack.app",
};

export function WalletConnectModal() {
  const {
    walletModalOpen, setWalletModalOpen,
    setAppMode,
    walletError, setWalletError,
  } = useStore();

  const {
    wallets,
    select,
    connecting,
    connected,
    wallet: activeWallet,
  } = useWallet();

  // Which wallet row is showing the spinner
  const [pendingName, setPendingName] = useState<WalletName | null>(null);
  // Error shown inside the modal
  const [localError, setLocalError]   = useState<string | null>(null);

  // Track previous connecting value to detect end-of-attempt
  const wasConnecting = useRef(false);

  // ── Lift errors from SolanaProvider's onError into the modal ─────────────
  useEffect(() => {
    if (!walletError) return;
    setLocalError(walletError);
    setWalletError(null);
    setPendingName(null);
  }, [walletError, setWalletError]);

  // ── Close modal and switch to portfolio on successful connection ──────────
  useEffect(() => {
    if (connected && walletModalOpen) {
      setPendingName(null);
      setLocalError(null);
      setWalletModalOpen(false);
      setAppMode("portfolio");
    }
  }, [connected, walletModalOpen, setWalletModalOpen, setAppMode]);

  // ── Clear pending spinner when a connection attempt ends without success ──
  // (connecting: true → false, but connected is still false)
  useEffect(() => {
    if (wasConnecting.current && !connecting && !connected) {
      // Attempt finished with no success; error (if any) comes via walletError above
      setPendingName(null);
    }
    wasConnecting.current = connecting;
  }, [connecting, connected]);

  // ── Keyboard close ────────────────────────────────────────────────────────
  const close = useCallback(() => {
    if (connecting) return;
    setWalletModalOpen(false);
    setLocalError(null);
    setPendingName(null);
  }, [connecting, setWalletModalOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [close]);

  // ── Wallet click ──────────────────────────────────────────────────────────
  // Pattern: call select(name) only. autoConnect={true} in WalletProvider will
  // automatically call connect() when the adapter changes — this keeps the
  // connect() call inside wallet-adapter's own effect, which is the correct
  // pattern for ensuring the extension popup fires properly.
  const handleWalletClick = useCallback((name: WalletName, readyState: WalletReadyState) => {
    if (
      readyState === WalletReadyState.NotDetected ||
      readyState === WalletReadyState.Unsupported
    ) {
      window.open(INSTALL_URLS[name as string] ?? "https://phantom.app", "_blank", "noopener");
      return;
    }

    setLocalError(null);
    setWalletError(null);
    setPendingName(name);
    select(name);
    // autoConnect handles connect() — do NOT call connect() manually here.
    // Calling connect() from a secondary useEffect creates a race condition
    // with autoConnect and can prevent the extension popup from appearing.
  }, [select, setWalletError]);

  // ── Partition wallets by readyState ──────────────────────────────────────
  const installed   = wallets.filter((w) => w.readyState === WalletReadyState.Installed);
  const loadable    = wallets.filter((w) => w.readyState === WalletReadyState.Loadable);
  const notDetected = wallets.filter((w) => w.readyState === WalletReadyState.NotDetected);

  const isConnecting = (name: WalletName) =>
    pendingName === name && (connecting || activeWallet?.adapter.name === name);

  return (
    <AnimatePresence>
      {walletModalOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: "spring", damping: 26, stiffness: 300, mass: 0.7 }}
            className="fixed inset-0 z-[61] flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="relative w-full max-w-[360px] bg-[#071d43] rounded-2xl border border-white/[0.1] shadow-2xl overflow-hidden pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Gradient bar */}
              <div className="h-[3px] w-full bg-gradient-to-r from-[#16ff9d] to-[#f645de]" />

              {/* Header */}
              <div className="flex items-center justify-between px-5 pt-5 pb-3">
                <div>
                  <h2 className="text-base font-black text-white tracking-tight">Connect Wallet</h2>
                  <p className="text-xs text-white/40 mt-0.5">
                    Connect your Solana wallet to view your personal BubbleVerse.
                  </p>
                </div>
                <button
                  onClick={close}
                  disabled={connecting}
                  className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors disabled:opacity-30"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="px-5 pb-5 space-y-2">
                {/* Error banner */}
                {localError && (
                  <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-[#f645de]/10 border border-[#f645de]/20 text-[#f645de] text-xs mb-3">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{localError}</span>
                  </div>
                )}

                {/* Detected / Installed wallets */}
                {installed.length > 0 && (
                  <>
                    <div className="text-[10px] text-white/30 uppercase tracking-widest font-medium pb-1">
                      Detected wallets
                    </div>
                    {installed.map((w) => {
                      const spinning = isConnecting(w.adapter.name);
                      return (
                        <button
                          key={w.adapter.name}
                          onClick={() => handleWalletClick(w.adapter.name, w.readyState)}
                          disabled={connecting}
                          className="w-full flex items-center gap-4 px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.07] hover:border-[#16ff9d]/30 transition-all disabled:opacity-50 disabled:cursor-wait"
                        >
                          <WalletIcon icon={w.adapter.icon} name={w.adapter.name} spinning={spinning} />
                          <div className="text-left min-w-0 flex-1">
                            <div className="text-sm font-semibold text-white leading-none">
                              {w.adapter.name}
                            </div>
                            {spinning && (
                              <div className="text-xs text-white/40 mt-0.5">Connecting…</div>
                            )}
                          </div>
                          {!spinning && (
                            <span className="text-[10px] text-[#16ff9d] font-semibold bg-[#16ff9d]/10 px-2 py-0.5 rounded-full shrink-0">
                              Installed
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </>
                )}

                {/* Loadable (not installed in browser but supported) */}
                {loadable.length > 0 && (
                  <>
                    <div className="text-[10px] text-white/30 uppercase tracking-widest font-medium pb-1 pt-1">
                      More wallets
                    </div>
                    {loadable.map((w) => {
                      const spinning = isConnecting(w.adapter.name);
                      return (
                        <button
                          key={w.adapter.name}
                          onClick={() => handleWalletClick(w.adapter.name, w.readyState)}
                          disabled={connecting}
                          className="w-full flex items-center gap-4 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] hover:border-[#16ff9d]/20 transition-all disabled:opacity-40"
                        >
                          <WalletIcon icon={w.adapter.icon} name={w.adapter.name} spinning={spinning} />
                          <div className="text-sm font-semibold text-white/70 flex-1">{w.adapter.name}</div>
                          {spinning && <Loader2 className="ml-auto w-4 h-4 text-white/40 animate-spin" />}
                        </button>
                      );
                    })}
                  </>
                )}

                {/* Not detected — show install links */}
                {notDetected.length > 0 && (
                  <>
                    <div className="text-[10px] text-white/30 uppercase tracking-widest font-medium pb-1 pt-2">
                      Get a wallet
                    </div>
                    {notDetected.map((w) => (
                      <button
                        key={w.adapter.name}
                        onClick={() => handleWalletClick(w.adapter.name, w.readyState)}
                        className="w-full flex items-center gap-4 px-4 py-3 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.05] transition-all"
                      >
                        <div className="opacity-40">
                          <WalletIcon icon={w.adapter.icon} name={w.adapter.name} />
                        </div>
                        <div className="text-sm font-semibold text-white/50 flex-1">{w.adapter.name}</div>
                        <ExternalLink className="w-3.5 h-3.5 text-white/20" />
                      </button>
                    ))}
                  </>
                )}

                {/* No wallets at all */}
                {wallets.length === 0 && (
                  <div className="text-center py-6 text-white/40 text-sm">
                    No Solana wallets detected.
                    <br />
                    <a
                      href="https://phantom.app"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#16ff9d]/70 hover:text-[#16ff9d] underline mt-1 inline-block"
                    >
                      Install Phantom to get started
                    </a>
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

function WalletIcon({
  icon,
  name,
  spinning,
}: {
  icon: string;
  name: string;
  spinning?: boolean;
}) {
  return (
    <div className="relative w-10 h-10 shrink-0 rounded-xl overflow-hidden bg-white/5 flex items-center justify-center">
      {icon ? (
        <img src={icon} alt={name} className="w-7 h-7 object-contain" draggable={false} />
      ) : (
        <Wallet className="w-5 h-5 text-white/30" />
      )}
      {spinning && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-xl">
          <Loader2 className="w-4 h-4 text-white animate-spin" />
        </div>
      )}
    </div>
  );
}
