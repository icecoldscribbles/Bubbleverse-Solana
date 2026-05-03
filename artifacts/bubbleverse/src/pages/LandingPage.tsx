import { Navbar } from "@/components/Navbar";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Activity, ArrowRight, BarChart2, Globe, Sparkles, Zap } from "lucide-react";
import { motion } from "framer-motion";

export default function LandingPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#041128] text-white">
      <Navbar />
      
      <main className="flex-1 pt-16">
        {/* Hero Section */}
        <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#071d43] to-[#041128] z-0" />
          
          {/* Decorative Background Bubbles */}
          <motion.div 
            animate={{ y: [0, -20, 0], x: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
            className="absolute top-1/4 left-1/4 w-32 h-32 rounded-full bg-[rgba(22,255,157,0.1)] shadow-[0_0_50px_rgba(22,255,157,0.3)] blur-sm"
          />
          <motion.div 
            animate={{ y: [0, 30, 0], x: [0, -15, 0] }}
            transition={{ repeat: Infinity, duration: 10, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full bg-[rgba(246,69,222,0.1)] shadow-[0_0_60px_rgba(246,69,222,0.3)] blur-sm"
          />
          <motion.div 
            animate={{ y: [0, 15, 0], x: [0, 20, 0] }}
            transition={{ repeat: Infinity, duration: 9, ease: "easeInOut", delay: 2 }}
            className="absolute top-1/3 right-1/3 w-24 h-24 rounded-full bg-[rgba(97,147,234,0.1)] shadow-[0_0_40px_rgba(97,147,234,0.3)] blur-sm"
          />

          <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-5xl md:text-7xl font-black tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/70"
            >
              See what's popping.
              <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#16ff9d] to-[#f645de]">
                Instantly explore NFTs.
              </span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl md:text-2xl text-white/60 mb-10 max-w-2xl mx-auto"
            >
              BubbleVerse turns NFT market data into a living bubble universe — floor moves, volume spikes, sales flow, and collection momentum at a glance.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href="/app">
                <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-lg bg-[#16ff9d] hover:bg-[#12e08a] text-[#071d43] font-bold rounded-full">
                  Launch App <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/trending">
                <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 px-8 text-lg bg-[#071d43] border-white/10 hover:bg-white/10 hover:text-white rounded-full">
                  View Trending
                </Button>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 px-4 bg-[#071d43] relative">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">Why BubbleVerse</h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  icon: <Zap className="w-8 h-8 text-[#16ff9d]" />,
                  title: "Instant Recognition",
                  desc: "Size is volume. Color is price action. Your brain processes the entire market instantly."
                },
                {
                  icon: <Activity className="w-8 h-8 text-[#f645de]" />,
                  title: "Live Data",
                  desc: "Watch the universe shift as sales happen. No more refreshing lists."
                },
                {
                  icon: <BarChart2 className="w-8 h-8 text-[#6193ea]" />,
                  title: "Deep Analytics",
                  desc: "Click any bubble to drill into holders, supply, market cap, and trading history."
                },
                {
                  icon: <Sparkles className="w-8 h-8 text-[#f5a623]" />,
                  title: "Bubble Score",
                  desc: "Our proprietary momentum metric helps you spot the collections heating up fastest."
                }
              ].map((feature, i) => (
                <div key={i} className="bg-[#041128] p-8 rounded-2xl border border-white/5 hover:border-white/10 transition-colors">
                  <div className="mb-6 p-4 bg-[#071d43] rounded-full inline-block">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-white/60 leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Future Section */}
        <section className="py-24 px-4 relative overflow-hidden">
          <div className="max-w-4xl mx-auto text-center">
            <Globe className="w-16 h-16 mx-auto mb-8 text-[#6193ea]" />
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Marketplace-Agnostic Future</h2>
            <p className="text-xl text-white/60 mb-8 leading-relaxed">
              We're starting with OpenSea, but the universe is expanding. Soon, BubbleVerse will aggregate data across Blur, Magic Eden, Blur, and Tensor to give you the ultimate cross-chain vantage point.
            </p>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-[#071d43] py-12 px-4 border-t border-white/5">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#16ff9d] to-[#f645de]" />
              <span className="font-['Avenir_LT_Pro',sans-serif] text-xl font-black tracking-tight">bubbleverse</span>
            </div>
            
            <div className="text-sm text-white/40 text-center md:text-right max-w-md">
              Bubbleverse is an independent analytics platform. Not financial advice. Do your own research before trading NFTs.
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}