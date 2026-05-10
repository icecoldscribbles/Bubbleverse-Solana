import { motion, AnimatePresence } from 'framer-motion';
import { X, Globe, DollarSign, EyeOff, Zap, Wallet } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { abbreviateAddress } from '@/lib/format';

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${on ? 'bg-[#16ff9d]' : 'bg-white/15'}`}
      aria-checked={on}
      role="switch"
    >
      <span
        className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${on ? 'translate-x-5' : 'translate-x-0'}`}
      />
    </button>
  );
}

function Row({ icon, label, sublabel, children }: { icon: React.ReactNode; label: string; sublabel?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-white/[0.06]">
      <div className="flex items-center gap-3 min-w-0">
        <span className="text-white/40 shrink-0">{icon}</span>
        <div className="min-w-0">
          <div className="text-sm font-medium text-white/80">{label}</div>
          {sublabel && <div className="text-[10px] text-white/30 mt-0.5">{sublabel}</div>}
        </div>
      </div>
      {children}
    </div>
  );
}

export function SettingsPanel() {
  const {
    settingsOpen, setSettingsOpen,
    showAsCurrency, setShowAsCurrency,
    hideZeroMovements, setHideZeroMovements,
    reduceMotion, setReduceMotion,
    searchedWalletAddress, bumpWalletInputFocus,
  } = useStore();

  return (
    <AnimatePresence>
      {settingsOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSettingsOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, x: -40, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -40, scale: 0.97 }}
            transition={{ type: 'spring', damping: 28, stiffness: 260, mass: 0.7 }}
            className="fixed top-[60px] left-4 z-[51] w-[300px] bg-[#071d43] rounded-2xl border border-white/[0.1] shadow-2xl overflow-hidden"
          >
            <div className="h-[3px] w-full bg-gradient-to-r from-[#16ff9d] to-[#f645de]" />

            <div className="flex items-center justify-between px-5 pt-4 pb-2">
              <h3 className="text-base font-black text-white tracking-tight">Settings</h3>
              <button
                onClick={() => setSettingsOpen(false)}
                className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 pb-5">
              <Row icon={<Globe className="w-4 h-4" />} label="Language" sublabel="Only English available">
                <div className="flex items-center bg-[#0a1c3e] rounded-lg border border-white/[0.08] overflow-hidden text-xs">
                  <span className="px-2.5 py-1.5 text-[#16ff9d] font-semibold">English</span>
                </div>
              </Row>

              <Row
                icon={<DollarSign className="w-4 h-4" />}
                label="Show as currency"
                sublabel={showAsCurrency ? 'Showing SOL values' : 'Values shown as-is'}
              >
                <Toggle on={showAsCurrency} onToggle={() => setShowAsCurrency(!showAsCurrency)} />
              </Row>

              <Row
                icon={<EyeOff className="w-4 h-4" />}
                label="Hide zero movements"
                sublabel="Hide collections with no change"
              >
                <Toggle on={hideZeroMovements} onToggle={() => setHideZeroMovements(!hideZeroMovements)} />
              </Row>

              <Row
                icon={<Zap className="w-4 h-4" />}
                label="Reduce motion"
                sublabel="Slower bubble movement"
              >
                <Toggle on={reduceMotion} onToggle={() => setReduceMotion(!reduceMotion)} />
              </Row>

              <div className="mt-4">
                <div className="text-[10px] text-white/30 uppercase tracking-widest font-medium mb-2">Wallet Lookup</div>
                {searchedWalletAddress ? (
                  <div className="flex items-center gap-3 bg-[#0a1c3e] rounded-xl border border-white/[0.08] p-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#16ff9d] to-[#f645de] flex items-center justify-center shrink-0">
                      <Wallet className="w-4 h-4 text-[#071d43]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] text-white/40 mb-0.5">Viewing</div>
                      <div className="text-xs text-[#16ff9d] font-mono font-semibold truncate">
                        {abbreviateAddress(searchedWalletAddress)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 bg-[#0a1c3e] rounded-xl border border-white/[0.08] p-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#16ff9d] to-[#f645de] flex items-center justify-center shrink-0">
                      <Wallet className="w-4 h-4 text-[#071d43]" />
                    </div>
                    <div>
                      <div className="text-[10px] text-white/40 mb-0.5">No wallet loaded</div>
                      <button
                        className="text-xs text-[#16ff9d] font-semibold hover:text-[#12e08a] transition-colors"
                        onClick={() => { setSettingsOpen(false); bumpWalletInputFocus(); }}
                      >
                        Look up a wallet
                      </button>
                    </div>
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
