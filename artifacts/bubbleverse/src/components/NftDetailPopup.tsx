import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink } from 'lucide-react';
import { WalletNft } from '@/lib/types';
import { Button } from '@/components/ui/button';

interface NftDetailPopupProps {
  nft: WalletNft | null;
  onClose: () => void;
}

function shortMint(mint: string): string {
  if (mint.length < 12) return mint;
  return `${mint.slice(0, 6)}…${mint.slice(-6)}`;
}

export function NftDetailPopup({ nft, onClose }: NftDetailPopupProps) {
  return (
    <AnimatePresence>
      {nft && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[80]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 16 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300, mass: 0.7 }}
            className="fixed inset-0 z-[81] flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="relative w-full max-w-[320px] bg-[#071d43] rounded-2xl border border-white/[0.1] shadow-2xl overflow-hidden pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="h-[3px] w-full bg-gradient-to-r from-[#16ff9d] to-[#f645de]" />

              <div className="flex items-center justify-between px-5 pt-4 pb-2">
                <span className="text-xs text-white/40 uppercase tracking-widest font-medium">NFT Detail</span>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* NFT Image */}
              <div className="px-5 pb-3 flex justify-center">
                {nft.image ? (
                  <img
                    src={nft.image}
                    alt={nft.name}
                    className="w-40 h-40 rounded-xl object-cover border border-white/10 shadow-lg"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                ) : (
                  <div className="w-40 h-40 rounded-xl bg-gradient-to-br from-[#16ff9d]/20 to-[#f645de]/20 border border-white/10 flex items-center justify-center">
                    <span className="text-4xl font-black text-white/20">{nft.name.slice(0, 2).toUpperCase()}</span>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="px-5 pb-4 space-y-3">
                <div>
                  <h3 className="text-base font-black text-white leading-tight">{nft.name}</h3>
                  {nft.collectionName && (
                    <p className="text-xs text-white/50 mt-0.5">{nft.collectionName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between py-2 border-b border-white/[0.06]">
                    <span className="text-xs text-white/40">Mint</span>
                    <span className="text-xs font-mono text-white/70">{shortMint(nft.mint)}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-white/[0.06]">
                    <span className="text-xs text-white/40">Owner</span>
                    <span className="text-xs font-mono text-white/70">{shortMint(nft.owner)}</span>
                  </div>
                  {nft.compressed && (
                    <div className="flex items-center justify-between py-2 border-b border-white/[0.06]">
                      <span className="text-xs text-white/40">Type</span>
                      <span className="text-xs text-[#16ff9d]/80">Compressed NFT</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between py-2">
                    <span className="text-xs text-white/40">Listing data</span>
                    <span className="text-xs text-white/40">Unavailable</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full bg-white/5 border-white/10 text-white/70 hover:text-white hover:bg-white/10 gap-2 text-xs"
                    onClick={() => window.open(`https://solscan.io/token/${nft.mint}`, '_blank', 'noopener')}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    View on Solscan
                  </Button>

                  {nft.marketplaceUrl && (
                    <Button
                      size="sm"
                      className="w-full bg-gradient-to-r from-[#16ff9d] to-[#0fd882] text-[#071d43] font-bold gap-2 text-xs hover:opacity-90"
                      onClick={() => window.open(nft.marketplaceUrl!, '_blank', 'noopener')}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      View on Magic Eden
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
