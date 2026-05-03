import { motion, AnimatePresence } from 'framer-motion';
import { X, Wallet, Shield, FileText, Lock, User } from 'lucide-react';
import { Link } from 'wouter';
import { useState } from 'react';
import { useStore } from '@/store/useStore';

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${on ? 'bg-[#16ff9d]' : 'bg-white/15'}`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${on ? 'translate-x-5' : 'translate-x-0'}`}
      />
    </button>
  );
}

export function MenuPanel() {
  const { menuOpen, setMenuOpen } = useStore();
  const [authTab, setAuthTab] = useState<'signup' | 'signin'>('signin');
  const [twoFA, setTwoFA] = useState(false);
  const [walletLinked] = useState(false);

  return (
    <AnimatePresence>
      {menuOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, x: 40, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.97 }}
            transition={{ type: 'spring', damping: 28, stiffness: 260, mass: 0.7 }}
            className="fixed bottom-16 right-4 z-50 w-[300px] bg-[#071d43] rounded-2xl border border-white/[0.1] shadow-2xl overflow-hidden"
          >
            <div className="h-[3px] w-full bg-gradient-to-r from-[#16ff9d] to-[#f645de]" />

            <div className="flex items-center justify-between px-5 pt-4 pb-2">
              <h3 className="text-base font-black text-white tracking-tight">Menu</h3>
              <button
                onClick={() => setMenuOpen(false)}
                className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 pb-5 space-y-1">
              {/* Auth tabs */}
              <div className="mb-4">
                <div className="text-[10px] text-white/30 uppercase tracking-widest font-medium mb-2">Signed as</div>
                <div className="flex items-center bg-[#0a1c3e] rounded-xl border border-white/[0.08] overflow-hidden">
                  <button
                    onClick={() => setAuthTab('signup')}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition-all ${
                      authTab === 'signup' ? 'bg-[#16ff9d]/10 text-[#16ff9d]' : 'text-white/40 hover:text-white/70'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    Sign Up
                  </button>
                  <div className="w-px h-6 bg-white/[0.08]" />
                  <button
                    onClick={() => setAuthTab('signin')}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition-all ${
                      authTab === 'signin' ? 'bg-[#16ff9d]/10 text-[#16ff9d]' : 'text-white/40 hover:text-white/70'
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Sign In
                  </button>
                </div>
              </div>

              {/* Linked Wallet */}
              <div className="flex items-center justify-between py-3.5 border-b border-white/[0.06]">
                <div className="flex items-center gap-3">
                  <Wallet className="w-4 h-4 text-white/40" />
                  <span className="text-sm font-medium text-white/80">Linked Wallet</span>
                </div>
                <div className={`w-8 h-4 rounded-full flex items-center ${walletLinked ? 'bg-[#16ff9d] justify-end' : 'bg-white/15 justify-start'} px-0.5`}>
                  <span className="w-3 h-3 rounded-full bg-white shadow-sm" />
                </div>
              </div>

              {/* 2FA */}
              <div className="flex items-center justify-between py-3.5 border-b border-white/[0.06]">
                <div className="flex items-center gap-3">
                  <Shield className="w-4 h-4 text-white/40" />
                  <span className="text-sm font-medium text-white/80">2FA Security</span>
                </div>
                <Toggle on={twoFA} onToggle={() => setTwoFA(!twoFA)} />
              </div>

              {/* Links */}
              <Link
                href="/paperworks"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 py-3.5 border-b border-white/[0.06] group"
              >
                <FileText className="w-4 h-4 text-white/40 group-hover:text-white/60 transition-colors" />
                <span className="text-sm font-medium text-white/70 group-hover:text-white transition-colors">Terms & Conditions</span>
              </Link>

              <Link
                href="/paperworks"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 py-3.5 group"
              >
                <Lock className="w-4 h-4 text-white/40 group-hover:text-white/60 transition-colors" />
                <span className="text-sm font-medium text-white/70 group-hover:text-white transition-colors">Privacy Policy</span>
              </Link>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
