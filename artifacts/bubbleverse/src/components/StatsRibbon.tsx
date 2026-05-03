import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export function StatsRibbon() {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <motion.div 
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40"
    >
      <div className="flex items-center gap-6 px-8 py-3 rounded-full bg-background/60 backdrop-blur-xl border border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.5)] text-sm font-medium tracking-wide">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">Items</span>
          <span className="text-white font-mono">12,847</span>
        </div>
        <div className="w-1 h-1 rounded-full bg-white/20" />
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">Volume</span>
          <span className="text-white font-mono">Ξ 2.4M</span>
        </div>
        <div className="w-1 h-1 rounded-full bg-white/20" />
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">Owners</span>
          <span className="text-white font-mono">3,219</span>
        </div>
        <div className="w-1 h-1 rounded-full bg-white/20" />
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">Floor</span>
          <span className="text-white font-mono">Ξ 0.08</span>
        </div>
      </div>
    </motion.div>
  );
}
