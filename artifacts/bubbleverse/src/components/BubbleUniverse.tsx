import React, { useEffect, useRef, useState, useCallback } from 'react';
import { NFTCollection } from '@/lib/types';
import { useStore } from '@/store/useStore';
import { CollectionAvatar } from './CollectionAvatar';

interface BubbleUniverseProps {
  collections: NFTCollection[];
}

interface PhysicsBubble {
  id: string;
  collection: NFTCollection;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  mass: number;
  element: HTMLDivElement | null;
}

const formatChange = (change: number | null | undefined) => {
  if (change == null) return '0.00%';
  return `${change > 0 ? '+' : ''}${change.toFixed(2)}%`;
};

const BubbleNode = React.memo(function BubbleNode({
  bubble,
  isSelected,
  onClick,
}: {
  bubble: PhysicsBubble;
  isSelected: boolean;
  onClick: () => void;
}) {
  const { collection, radius, color } = bubble;
  const change = collection.floorChange24h ?? 0;
  const isPositive = change > 0;

  return (
    <div
      ref={(el) => { bubble.element = el; }}
      className={`absolute top-0 left-0 rounded-full cursor-pointer select-none
        flex flex-col items-center justify-center text-center
        border backdrop-blur-md
        transition-shadow duration-200 hover:scale-110
        ${isSelected ? 'ring-2 ring-white z-40' : 'z-10'}
      `}
      style={{
        width: radius * 2,
        height: radius * 2,
        background: 'rgba(7,29,67,0.55)',
        borderColor: `${color}60`,
        boxShadow: isSelected
          ? `0 0 40px ${color}, 0 0 20px ${color}`
          : `0 0 20px ${color}80`,
        willChange: 'transform',
      }}
      onClick={onClick}
      data-testid={`bubble-${collection.slug}`}
    >
      <CollectionAvatar
        src={collection.image}
        name={collection.name}
        size={radius > 55 ? 'lg' : radius > 40 ? 'md' : 'sm'}
        className="mb-1 border border-white/20 flex-shrink-0"
      />

      {radius > 45 && (
        <span
          className="text-white font-bold leading-tight truncate px-1"
          style={{ fontSize: Math.max(9, Math.min(12, radius / 7)) }}
        >
          {collection.name.length > 14 ? collection.name.substring(0, 12) + '…' : collection.name}
        </span>
      )}

      {radius > 32 && (
        <span
          className={`font-bold leading-none ${isPositive ? 'text-[#16ff9d]' : change < 0 ? 'text-[#f645de]' : 'text-white/70'}`}
          style={{ fontSize: Math.max(9, Math.min(12, radius / 7)) }}
        >
          {formatChange(change)}
        </span>
      )}

      {radius > 65 && collection.floorPrice != null && (
        <span className="text-white/50 leading-none mt-0.5" style={{ fontSize: 9 }}>
          {collection.floorPrice} {collection.floorCurrency ?? 'ETH'}
        </span>
      )}
    </div>
  );
});

export function BubbleUniverse({ collections }: BubbleUniverseProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bubblesRef = useRef<PhysicsBubble[]>([]);
  const animationRef = useRef<number | null>(null);
  const dimensionsRef = useRef({ width: 0, height: 0 });

  // State only for triggering re-render of bubble list
  const [renderedIds, setRenderedIds] = useState<string[]>([]);

  const { sizeMetric, selectedCollection, setSelectedCollection } = useStore();

  const handleResize = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    dimensionsRef.current = { width: el.clientWidth, height: el.clientHeight };
  }, []);

  useEffect(() => {
    handleResize();
    const observer = new ResizeObserver(handleResize);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [handleResize]);

  // Initialize / update bubbles when collections or metric changes
  useEffect(() => {
    if (!collections.length) return;
    // Wait one frame for dimensions
    requestAnimationFrame(() => {
      handleResize();
      const { width, height } = dimensionsRef.current;
      if (!width || !height) return;

      const values = collections.map(c => ((c as unknown) as Record<string, unknown>)[sizeMetric] as number || 0);
      const maxVal = Math.max(...values, 1);
      const BASE = Math.min(width, height) * 0.18;

      const prevMap = new Map(bubblesRef.current.map(b => [b.id, b]));

      const newBubbles: PhysicsBubble[] = collections.map((c, i) => {
        const val = values[i];
        let r = BASE * Math.sqrt(val / maxVal);
        r = Math.max(32, Math.min(110, r));

        let color = '#6193ea';
        const score = c.bubbleScore ?? 0;
        const chg = c.floorChange24h ?? 0;
        if (score > 85) color = '#f5a623';
        else if (chg > 0) color = '#16ff9d';
        else if (chg < 0) color = '#f645de';

        const prev = prevMap.get(c.id);
        return {
          id: c.id,
          collection: c,
          x: prev ? prev.x : Math.random() * (width - r * 2) + r,
          y: prev ? prev.y : Math.random() * (height - r * 2) + r,
          vx: prev ? prev.vx : (Math.random() - 0.5) * 1.5,
          vy: prev ? prev.vy : (Math.random() - 0.5) * 1.5,
          radius: r,
          color,
          mass: r * r,
          element: prev ? prev.element : null,
        };
      });

      bubblesRef.current = newBubbles;
      setRenderedIds(newBubbles.map(b => b.id));
    });
  }, [collections, sizeMetric, handleResize]);

  // Physics loop — never touches React state
  useEffect(() => {
    if (animationRef.current) cancelAnimationFrame(animationRef.current);

    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 16, 3);
      lastTime = now;

      const { width: W, height: H } = dimensionsRef.current;
      if (!W || !H) {
        animationRef.current = requestAnimationFrame(tick);
        return;
      }

      const bubbles = bubblesRef.current;

      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];

        b.vx += (Math.random() - 0.5) * 0.04 * dt;
        b.vy += (Math.random() - 0.5) * 0.04 * dt;
        // Centre pull
        b.vx += (W / 2 - b.x) * 0.00008 * dt;
        b.vy += (H / 2 - b.y) * 0.00008 * dt;
        // Damping
        const damp = Math.pow(0.985, dt);
        b.vx *= damp;
        b.vy *= damp;

        b.x += b.vx * dt;
        b.y += b.vy * dt;

        if (b.x - b.radius < 0) { b.x = b.radius; b.vx = Math.abs(b.vx) * 0.7; }
        if (b.x + b.radius > W) { b.x = W - b.radius; b.vx = -Math.abs(b.vx) * 0.7; }
        if (b.y - b.radius < 0) { b.y = b.radius; b.vy = Math.abs(b.vy) * 0.7; }
        if (b.y + b.radius > H) { b.y = H - b.radius; b.vy = -Math.abs(b.vy) * 0.7; }
      }

      // Collision
      for (let i = 0; i < bubbles.length; i++) {
        for (let j = i + 1; j < bubbles.length; j++) {
          const a = bubbles[i], b = bubbles[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const minDist = a.radius + b.radius + 2;
          if (dist < minDist && dist > 0.01) {
            const overlap = (minDist - dist) * 0.5;
            const nx = dx / dist, ny = dy / dist;
            const totalM = a.mass + b.mass;
            a.x -= nx * overlap * (b.mass / totalM);
            a.y -= ny * overlap * (b.mass / totalM);
            b.x += nx * overlap * (a.mass / totalM);
            b.y += ny * overlap * (a.mass / totalM);
            const dvx = b.vx - a.vx, dvy = b.vy - a.vy;
            const imp = (dvx * nx + dvy * ny) * 0.75;
            if (imp < 0) {
              a.vx += nx * imp * (b.mass / totalM);
              a.vy += ny * imp * (b.mass / totalM);
              b.vx -= nx * imp * (a.mass / totalM);
              b.vy -= ny * imp * (a.mass / totalM);
            }
          }
        }
      }

      // Update DOM directly — zero React re-renders
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        if (b.element) {
          b.element.style.transform = `translate3d(${b.x - b.radius}px,${b.y - b.radius}px,0)`;
        }
      }

      animationRef.current = requestAnimationFrame(tick);
    };

    animationRef.current = requestAnimationFrame(tick);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <div className="w-full h-full relative overflow-hidden" ref={containerRef}>
      {renderedIds.map(id => {
        const b = bubblesRef.current.find(x => x.id === id);
        if (!b) return null;
        return (
          <BubbleNode
            key={b.id}
            bubble={b}
            isSelected={selectedCollection?.id === b.id}
            onClick={() => setSelectedCollection(b.collection)}
          />
        );
      })}
    </div>
  );
}
