import { NFT } from "@/lib/nft-data";
import { motion, AnimatePresence } from "framer-motion";
import { X, ExternalLink, Activity, Heart, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface DetailPanelProps {
  nft: NFT | null;
  onClose: () => void;
}

export function DetailPanel({ nft, onClose }: DetailPanelProps) {
  return (
    <AnimatePresence>
      {nft && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            data-testid="overlay-close"
          />
          <motion.div
            initial={{ x: "100%", opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0.5 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full md:w-[480px] bg-background/95 backdrop-blur-2xl border-l border-white/10 z-50 overflow-y-auto shadow-2xl flex flex-col"
            data-testid={`panel-detail-${nft.id}`}
          >
            <div className="p-4 flex items-center justify-between border-b border-white/5 sticky top-0 bg-background/50 backdrop-blur-xl z-10">
              <span className="text-xs font-mono text-muted-foreground tracking-wider uppercase">Item details</span>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-muted-foreground hover:text-white hover:bg-white/10">
                  <Heart className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-muted-foreground hover:text-white hover:bg-white/10">
                  <Share2 className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 rounded-full text-muted-foreground hover:text-white hover:bg-white/10" data-testid="button-close-panel">
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col">
              <motion.div 
                layoutId={`bubble-img-${nft.id}`}
                className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.5)] mb-8 border border-white/10"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                <img
                  src={nft.imageUrl}
                  alt={nft.name}
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <Badge 
                  className="absolute top-4 left-4 z-20 bg-black/50 backdrop-blur-md text-white border-white/20"
                  style={{ 
                    color: nft.rarity === 'Legendary' ? '#fbbf24' : 
                           nft.rarity === 'Epic' ? '#c084fc' : 
                           nft.rarity === 'Rare' ? '#60a5fa' : 'white'
                  }}
                >
                  {nft.rarity}
                </Badge>
              </motion.div>

              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-2 text-primary text-sm font-medium">
                    {nft.collection}
                    <Activity className="h-3 w-3" />
                  </div>
                  <h2 className="text-3xl font-bold tracking-tight text-white mb-1">{nft.name}</h2>
                  <div className="flex items-center text-sm text-muted-foreground">
                    Owned by <span className="text-white ml-1 font-mono">{nft.creator}</span>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm relative overflow-hidden">
                  <div className="absolute inset-0 opacity-20" style={{ background: `radial-gradient(circle at top right, ${nft.color}, transparent 70%)` }} />
                  <div className="relative z-10">
                    <div className="text-sm text-muted-foreground mb-1">Current price</div>
                    <div className="flex items-end gap-3 mb-4">
                      <div className="text-4xl font-bold text-white tracking-tighter">Ξ {nft.priceEth}</div>
                      <div className="text-muted-foreground mb-1">${nft.priceUsd.toLocaleString()}</div>
                    </div>
                    <div className="flex gap-3">
                      <Button className="flex-1 bg-white text-black hover:bg-white/90 font-semibold h-12 rounded-xl" data-testid="button-buy-now">
                        Buy now
                      </Button>
                      <Button variant="outline" className="flex-1 border-white/20 bg-transparent hover:bg-white/10 h-12 rounded-xl text-white" data-testid="button-make-offer">
                        Make offer
                      </Button>
                    </div>
                  </div>
                </div>

                <Separator className="bg-white/10" />

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">Last sale</div>
                    <div className="text-lg font-medium text-white">Ξ {nft.lastSaleEth}</div>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">Token ID</div>
                    <div className="text-lg font-mono text-white">#{nft.id}</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    Description
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    A beautiful piece from the {nft.collection} collection, representing a unique manifestation of digital art in the Bubbleverse. 
                    This {nft.rarity.toLowerCase()} tier asset exhibits unique visual characteristics and distinct cosmic properties.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
