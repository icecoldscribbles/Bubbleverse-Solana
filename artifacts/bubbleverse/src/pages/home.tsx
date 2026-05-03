import { useState, useEffect, useRef } from "react";
import { FloatingNav } from "@/components/FloatingNav";
import { StatsRibbon } from "@/components/StatsRibbon";
import { BubbleCanvas } from "@/components/BubbleCanvas";
import { DetailPanel } from "@/components/DetailPanel";
import { nfts, NFT } from "@/lib/nft-data";

export default function Home() {
  const [selectedNft, setSelectedNft] = useState<NFT | null>(null);

  // Background stars parallax
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#02040a] text-foreground font-sans">
      {/* Deep Space Background */}
      <div 
        className="absolute inset-0 z-0 opacity-40 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))]"
        style={{
          backgroundImage: 'radial-gradient(ellipse at center, #1a103c 0%, #02040a 100%)',
          transform: `translate(${mousePos.x}px, ${mousePos.y}px)`,
          transition: 'transform 0.1s ease-out'
        }}
      />
      
      {/* Stars Layer */}
      <div 
        className="absolute inset-0 z-0 opacity-30 mix-blend-screen"
        style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'100\' height=\'100\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Ccircle cx=\'50\' cy=\'50\' r=\'1\' fill=\'%23ffffff\' opacity=\'0.5\'/%3E%3Ccircle cx=\'20\' cy=\'80\' r=\'1.5\' fill=\'%23ffffff\' opacity=\'0.3\'/%3E%3Ccircle cx=\'80\' cy=\'20\' r=\'0.8\' fill=\'%23ffffff\' opacity=\'0.8\'/%3E%3C/svg%3E")',
          backgroundSize: '100px 100px',
          transform: `translate(${mousePos.x * 2}px, ${mousePos.y * 2}px)`,
        }}
      />

      <FloatingNav />
      
      <main className="relative z-10 w-full h-screen">
        <BubbleCanvas 
          nfts={nfts} 
          onSelect={setSelectedNft} 
          selectedId={selectedNft?.id} 
        />
      </main>

      <StatsRibbon />

      <DetailPanel 
        nft={selectedNft} 
        onClose={() => setSelectedNft(null)} 
      />
    </div>
  );
}
