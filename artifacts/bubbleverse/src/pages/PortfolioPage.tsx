import { Navbar } from "@/components/Navbar";
import { Wallet, PieChart, TrendingUp, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PortfolioPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#041128]">
      <Navbar />
      <main className="flex-1 p-6 mt-16 max-w-6xl mx-auto w-full">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Portfolio Visualizer</h1>
          <p className="text-white/60">See your wallet's NFT holdings as a bubble universe.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8 opacity-50 pointer-events-none grayscale select-none">
          <div className="bg-[#071d43] p-6 rounded-xl border border-white/10">
            <div className="text-white/60 text-sm mb-2 flex items-center gap-2">
              <PieChart className="w-4 h-4" /> Estimated Value
            </div>
            <div className="text-3xl font-bold text-white">4.25 SOL</div>
          </div>
          <div className="bg-[#071d43] p-6 rounded-xl border border-white/10">
            <div className="text-white/60 text-sm mb-2 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> 24h Change
            </div>
            <div className="text-3xl font-bold text-[#16ff9d]">+0.32 SOL</div>
          </div>
          <div className="bg-[#071d43] p-6 rounded-xl border border-white/10">
            <div className="text-white/60 text-sm mb-2 flex items-center gap-2">
              <Wallet className="w-4 h-4" /> Assets
            </div>
            <div className="text-3xl font-bold text-white">12 NFTs</div>
          </div>
        </div>

        <div className="bg-[#071d43] rounded-xl border border-white/10 p-12 text-center flex flex-col items-center max-w-2xl mx-auto mt-12 relative z-10 shadow-2xl shadow-[#16ff9d]/5">
          <div className="w-20 h-20 bg-gradient-to-br from-[#16ff9d] to-[#f645de] rounded-full flex items-center justify-center mb-6 shadow-lg">
            <Wallet className="w-10 h-10 text-[#071d43]" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-4">Wallet Connection Coming Soon</h2>
          <p className="text-white/60 mb-8 leading-relaxed">
            We are currently building secure wallet integration. Soon you'll be able to connect your Solana wallet (Phantom or Solflare) and see your entire NFT portfolio visualised in the BubbleVerse.
          </p>
          <Button disabled className="bg-white/10 text-white/50 cursor-not-allowed">
            Connect Wallet
          </Button>

          <div className="mt-8 pt-6 border-t border-white/5 flex items-start gap-3 text-left w-full">
            <AlertCircle className="w-5 h-5 text-[#6193ea] shrink-0 mt-0.5" />
            <p className="text-xs text-white/40">
              Disclaimer: Portfolio estimates will be based on current floor prices and may not reflect the real liquid sale value of your specific NFTs, especially for rare traits.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}