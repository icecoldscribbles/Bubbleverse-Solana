import { Sparkles, ArrowRight, Image as ImageIcon } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

export function HeroSection() {
  return (
    <section className="px-3 sm:px-6 pt-4 sm:pt-6">
      <div className="max-w-[1440px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col items-start gap-3 sm:gap-4"
        >
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-[#16ff9d]/25 text-[11px] sm:text-[12px] font-bold tracking-[0.15em] uppercase text-[#16ff9d]">
            <Sparkles className="w-3.5 h-3.5" />
            Solana Meme Coin Radar
          </span>

          <h1 className="text-white font-black tracking-tight text-[28px] sm:text-[44px] lg:text-[56px] leading-[1.05] max-w-3xl">
            See what's <span className="bg-gradient-to-r from-[#16ff9d] to-[#f645de] bg-clip-text text-transparent">popping</span> on Solana
          </h1>

          <p className="text-white/55 text-[13px] sm:text-[16px] leading-relaxed max-w-2xl">
            Live meme coin bubbles for price action, volume, liquidity and market moves — all in one view.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href="#meme-bubbles"
              className="inline-flex items-center gap-2 h-10 sm:h-11 px-5 sm:px-6 rounded-full bg-[#16ff9d] hover:bg-[#13e58c] text-[#041128] font-bold text-[13px] sm:text-sm transition-all shadow-[0_0_22px_rgba(22,255,157,0.35)] hover:shadow-[0_0_30px_rgba(22,255,157,0.55)]"
            >
              Explore Meme Coins
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              href="/nfts"
              className="inline-flex items-center gap-2 h-10 sm:h-11 px-5 sm:px-6 rounded-full bg-white/[0.04] border border-white/10 text-white/85 hover:text-white hover:border-white/25 font-semibold text-[13px] sm:text-sm transition-all"
            >
              <ImageIcon className="w-4 h-4" />
              View NFTs
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
