import { useEffect, useRef, useState, useMemo } from "react";
import { NFT } from "@/lib/nft-data";
import { motion } from "framer-motion";

interface BubbleCanvasProps {
  nfts: NFT[];
  onSelect: (nft: NFT) => void;
  selectedId?: string;
}

export function BubbleCanvas({ nfts, onSelect, selectedId }: BubbleCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 });

  // Initialize bubble positions deterministically so they don't jump around on re-renders,
  // but give them random velocities for physics.
  const bubbles = useMemo(() => {
    return nfts.map((nft, i) => {
      // Create a deterministic but pseudo-random initial position
      const pseudoX = (Math.sin(i * 12.5) * 0.5 + 0.5);
      const pseudoY = (Math.cos(i * 4.3) * 0.5 + 0.5);
      
      return {
        ...nft,
        initialX: pseudoX,
        initialY: pseudoY,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        phase: Math.random() * Math.PI * 2, // for gentle wobbling
        baseRadius: nft.size * 60, // base size based on rarity
      };
    });
  }, [nfts]);

  const [positions, setPositions] = useState<{x: number, y: number}[]>([]);

  useEffect(() => {
    if (!containerRef.current) return;
    
    const updateDimensions = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    
    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // Initialize absolute positions once dimensions are known
  useEffect(() => {
    if (dimensions.width === 0 || positions.length > 0) return;
    
    const initialPos = bubbles.map(b => ({
      x: b.initialX * (dimensions.width - b.baseRadius * 2) + b.baseRadius,
      y: b.initialY * (dimensions.height - b.baseRadius * 2) + b.baseRadius,
    }));
    
    setPositions(initialPos);
  }, [dimensions, bubbles, positions.length]);

  // Physics loop
  useEffect(() => {
    if (positions.length === 0 || dimensions.width === 0) return;
    
    let animationFrameId: number;
    let time = 0;
    
    const tick = () => {
      time += 0.016; // approx 60fps
      
      setPositions(prevPositions => {
        return prevPositions.map((pos, i) => {
          const bubble = bubbles[i];
          let { x, y } = pos;
          
          // Basic velocity
          x += bubble.vx;
          y += bubble.vy;
          
          // Wobble effect
          const wobbleX = Math.sin(time + bubble.phase) * 0.5;
          const wobbleY = Math.cos(time * 0.8 + bubble.phase) * 0.5;
          x += wobbleX;
          y += wobbleY;
          
          // Mouse avoidance (repel)
          const dx = x - mousePos.x;
          const dy = y - mousePos.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const repelRadius = 200;
          
          if (dist < repelRadius && dist > 0) {
            const force = (repelRadius - dist) / repelRadius;
            x += (dx / dist) * force * 5;
            y += (dy / dist) * force * 5;
          }
          
          // Bounding box collision (soft bounce)
          const margin = bubble.baseRadius;
          if (x < margin) { x = margin; bubble.vx *= -1; }
          if (x > dimensions.width - margin) { x = dimensions.width - margin; bubble.vx *= -1; }
          if (y < margin) { y = margin; bubble.vy *= -1; }
          if (y > dimensions.height - margin) { y = dimensions.height - margin; bubble.vy *= -1; }
          
          return { x, y };
        });
      });
      
      animationFrameId = requestAnimationFrame(tick);
    };
    
    animationFrameId = requestAnimationFrame(tick);
    
    return () => cancelAnimationFrame(animationFrameId);
  }, [positions.length, dimensions, bubbles, mousePos]);

  const handleMouseMove = (e: React.MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  };
  
  const handleMouseLeave = () => {
    setMousePos({ x: -1000, y: -1000 });
  };

  if (dimensions.width === 0 || positions.length === 0) {
    return <div ref={containerRef} className="w-full h-full" />;
  }

  return (
    <div 
      ref={containerRef} 
      className="absolute inset-0 w-full h-full overflow-hidden perspective-[1000px]"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {bubbles.map((bubble, i) => {
        const isSelected = selectedId === bubble.id;
        const pos = positions[i] || { x: 0, y: 0 };
        const radius = bubble.baseRadius;
        
        // Z-index sort based on y position to simulate depth
        const zIndex = Math.floor(pos.y);
        
        return (
          <motion.div
            key={bubble.id}
            data-testid={`bubble-nft-${bubble.id}`}
            layoutId={`bubble-img-${bubble.id}`}
            onClick={() => onSelect(bubble)}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ 
              opacity: isSelected ? 0 : 1, // Hide when selected (DetailPanel takes over layoutId)
              scale: isSelected ? 0.8 : 1,
            }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            className={`absolute rounded-full cursor-pointer overflow-hidden group bubble-hover transform-gpu ${isSelected ? 'pointer-events-none' : ''}`}
            style={{
              width: radius * 2,
              height: radius * 2,
              left: 0,
              top: 0,
              transform: `translate3d(${pos.x - radius}px, ${pos.y - radius}px, 0)`,
              zIndex,
              '--bubble-color': bubble.color
            } as React.CSSProperties}
          >
            {/* Inner Glow / Shadow */}
            <div 
              className="absolute inset-0 rounded-full z-20 pointer-events-none transition-all duration-500 group-hover:opacity-0"
              style={{ boxShadow: `inset 0 0 30px ${bubble.color}40, inset 0 0 10px rgba(255,255,255,0.2)` }}
            />
            
            {/* Outline on hover */}
            <div 
              className="absolute inset-0 rounded-full border-2 border-transparent z-20 pointer-events-none transition-all duration-300 group-hover:border-white/50"
            />
            
            <img 
              src={bubble.imageUrl} 
              alt={bubble.name}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              draggable={false}
            />
            
            {/* Tooltip on hover */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-30 flex flex-col items-center justify-center p-4 text-center backdrop-blur-sm">
              <span className="text-white font-bold text-sm truncate w-full px-2" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>
                {bubble.name}
              </span>
              <span className="text-white/80 text-xs font-mono mt-1">
                Ξ {bubble.priceEth}
              </span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
