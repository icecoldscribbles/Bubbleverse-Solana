import React, { useEffect, useRef, useState, useCallback } from 'react';
import { NFTCollection } from '@/lib/types';
import { useStore } from '@/store/useStore';
import { CollectionAvatar } from './CollectionAvatar';
import { BadgeCheck } from 'lucide-react';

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
  glowColor: string;
  mass: number;
  element: HTMLDivElement | null;
  dragging: boolean;
  dragOffsetX: number;
  dragOffsetY: number;
  hovered: boolean;
}

// ─── helpers ──────────────────────────────────────────────────────────────────

const fmtChange = (v: number | null | undefined) => {
  if (v == null) return '0.00%';
  return `${v > 0 ? '+' : ''}${v.toFixed(2)}%`;
};

const fmtFloor = (c: NFTCollection) => {
  if (c.floorPrice == null) return '';
  return `${c.floorPrice} ${c.floorCurrency ?? 'ETH'}`;
};

// ─── BubbleNode ───────────────────────────────────────────────────────────────

const BubbleNode = React.memo(function BubbleNode({
  bubble,
  isSelected,
  onPointerDown,
  onClick,
  onDoubleClick,
  onPointerEnter,
  onPointerLeave,
}: {
  bubble: PhysicsBubble;
  isSelected: boolean;
  onPointerDown: (e: React.PointerEvent) => void;
  onClick: () => void;
  onDoubleClick: () => void;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
}) {
  const { collection, radius, color, glowColor } = bubble;
  const change = collection.floorChange24h ?? 0;
  const isPositive = change > 0;
  const changeColor = isPositive ? '#16ff9d' : change < 0 ? '#f645de' : '#6193ea';
  const r = radius;
  const showName = r > 38;
  const showChange = r > 30;
  const showFloor = r > 58;
  const showVerified = r > 52 && collection.verified;
  const avatarSize = r > 60 ? 'lg' : r > 44 ? 'md' : 'sm';

  return (
    <div
      ref={(el) => { bubble.element = el; }}
      onPointerDown={onPointerDown}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      data-testid={`bubble-${collection.slug}`}
      className="absolute top-0 left-0 rounded-full select-none touch-none"
      style={{
        width: r * 2,
        height: r * 2,
        cursor: 'grab',
        willChange: 'transform',
        zIndex: isSelected ? 40 : 10,
        background: `
          radial-gradient(circle at 36% 30%, rgba(255,255,255,0.14) 0%, transparent 48%),
          radial-gradient(circle at 55% 65%, ${color} 0%, transparent 72%),
          rgba(6,18,40,0.68)
        `,
        border: `1px solid ${glowColor}50`,
        boxShadow: isSelected
          ? `0 0 0 3px ${glowColor}40, 0 0 36px ${glowColor}80, inset 0 0 22px ${glowColor}20`
          : `0 0 20px ${glowColor}60, inset 0 0 14px ${glowColor}12`,
        backdropFilter: 'blur(6px)',
      }}
    >
      {/* Inner glow ring */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${glowColor}0a 0%, transparent 70%)`,
        }}
      />

      {/* Content stack */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-0 px-1">
        <CollectionAvatar
          src={collection.image}
          name={collection.name}
          size={avatarSize}
          className="shrink-0 shadow-lg"
          style={{ filter: `drop-shadow(0 0 5px ${glowColor}70)` }}
        />

        {showName && (
          <span
            className="text-white font-bold text-center leading-tight mt-0.5"
            style={{
              fontSize: Math.max(9, Math.min(12, r / 7.5)),
              maxWidth: r * 1.6,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              textShadow: '0 1px 4px rgba(0,0,0,0.9)',
            }}
          >
            {showVerified && <BadgeCheck className="inline w-2.5 h-2.5 text-[#16ff9d] mr-0.5" />}
            {collection.name.length > 13 ? collection.name.slice(0, 11) + '…' : collection.name}
          </span>
        )}

        {showChange && (
          <span
            className="font-black leading-none"
            style={{
              fontSize: Math.max(9, Math.min(13, r / 6.5)),
              color: changeColor,
              textShadow: `0 0 8px ${changeColor}90`,
            }}
          >
            {fmtChange(change)}
          </span>
        )}

        {showFloor && (
          <span
            className="text-white/55 leading-none mt-0.5"
            style={{ fontSize: Math.max(8, Math.min(10, r / 9)) }}
          >
            {fmtFloor(collection)}
          </span>
        )}
      </div>
    </div>
  );
});

// ─── BubbleUniverse ───────────────────────────────────────────────────────────

export function BubbleUniverse({ collections }: BubbleUniverseProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bubblesRef = useRef<PhysicsBubble[]>([]);
  const animRef = useRef<number | null>(null);
  const dimRef = useRef({ w: 0, h: 0 });
  const dragRef = useRef<{ id: string; lastX: number; lastY: number; pvx: number; pvy: number } | null>(null);

  const [renderedIds, setRenderedIds] = useState<string[]>([]);
  const { sizeMetric, selectedCollection, setSelectedCollection } = useStore();

  // Keep a ref to selectedCollection so the RAF loop always sees the latest value
  const selectedCollectionRef = useRef(selectedCollection);
  useEffect(() => { selectedCollectionRef.current = selectedCollection; }, [selectedCollection]);

  // ── Measure container ──────────────────────────────────────────────────────
  const measure = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    dimRef.current = { w: el.clientWidth, h: el.clientHeight };
  }, []);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [measure]);

  // ── Build / update bubbles when collections or metric changes ──────────────
  useEffect(() => {
    if (!collections.length) {
      bubblesRef.current = [];
      setRenderedIds([]);
      return;
    }

    requestAnimationFrame(() => {
      measure();
      const { w, h } = dimRef.current;
      if (!w || !h) return;

      const rawVals = collections.map(
        (c) => Math.max(0, ((c as unknown) as Record<string, number>)[sizeMetric] ?? 0)
      );
      const maxVal = Math.max(...rawVals, 1);
      const BASE = Math.min(w, h) * 0.2;

      const prevMap = new Map(bubblesRef.current.map((b) => [b.id, b]));

      const next: PhysicsBubble[] = collections.map((c, i) => {
        const val = rawVals[i];
        let r = BASE * Math.sqrt(val / maxVal);
        r = Math.max(30, Math.min(Math.min(w, h) * 0.22, r));

        const chg = c.floorChange24h ?? 0;
        const score = c.bubbleScore ?? 0;

        // Vivid colour coding: clearly green for up, pink/red for down
        let glowColor: string;
        let color: string;
        if (score > 85)      { glowColor = '#f5a623'; color = 'rgba(245,166,35,0.38)'; }
        else if (chg > 5)    { glowColor = '#16ff9d'; color = 'rgba(22,255,157,0.48)'; }
        else if (chg > 0)    { glowColor = '#16ff9d'; color = 'rgba(22,255,157,0.28)'; }
        else if (chg < -5)   { glowColor = '#f645de'; color = 'rgba(246,69,222,0.48)'; }
        else if (chg < 0)    { glowColor = '#f645de'; color = 'rgba(246,69,222,0.28)'; }
        else                 { glowColor = '#6193ea'; color = 'rgba(97,147,234,0.22)'; }

        const prev = prevMap.get(c.id);
        const margin = r + 4;

        return {
          id: c.id,
          collection: c,
          x: prev ? prev.x : margin + Math.random() * (w - margin * 2),
          y: prev ? prev.y : margin + Math.random() * (h - margin * 2),
          vx: prev ? prev.vx : (Math.random() - 0.5) * 1.2,
          vy: prev ? prev.vy : (Math.random() - 0.5) * 1.2,
          radius: r,
          color,
          glowColor,
          mass: r * r,
          element: prev?.element ?? null,
          dragging: false,
          dragOffsetX: 0,
          dragOffsetY: 0,
          hovered: false,
        };
      });

      bubblesRef.current = next;
      setRenderedIds(next.map((b) => b.id));
    });
  }, [collections, sizeMetric, measure]);

  // ── Physics loop ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 16, 3);
      last = now;
      const { w: W, h: H } = dimRef.current;
      if (!W || !H) { animRef.current = requestAnimationFrame(tick); return; }

      const bs = bubblesRef.current;
      const selectedId = selectedCollectionRef.current?.id ?? '';

      for (let i = 0; i < bs.length; i++) {
        const b = bs[i];
        if (b.dragging) continue;

        if (b.hovered) {
          b.vx *= Math.pow(0.88, dt);
          b.vy *= Math.pow(0.88, dt);
        } else {
          // gentle random drift
          b.vx += (Math.random() - 0.5) * 0.035 * dt;
          b.vy += (Math.random() - 0.5) * 0.035 * dt;
          // centre pull — slightly stronger for natural clustering
          b.vx += (W / 2 - b.x) * 0.00009 * dt;
          b.vy += (H / 2 - b.y) * 0.00009 * dt;
          // damping
          const d = Math.pow(0.988, dt);
          b.vx *= d;
          b.vy *= d;
        }

        b.x += b.vx * dt;
        b.y += b.vy * dt;

        // wall bounce
        if (b.x - b.radius < 0)  { b.x = b.radius;      b.vx = Math.abs(b.vx) * 0.65; }
        if (b.x + b.radius > W)  { b.x = W - b.radius;  b.vx = -Math.abs(b.vx) * 0.65; }
        if (b.y - b.radius < 0)  { b.y = b.radius;      b.vy = Math.abs(b.vy) * 0.65; }
        if (b.y + b.radius > H)  { b.y = H - b.radius;  b.vy = -Math.abs(b.vy) * 0.65; }
      }

      // bubble–bubble collision
      for (let i = 0; i < bs.length; i++) {
        for (let j = i + 1; j < bs.length; j++) {
          const a = bs[i], b = bs[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const distSq = dx * dx + dy * dy;
          const minD = a.radius + b.radius + 1;
          if (distSq >= minD * minD || distSq < 0.0001) continue;

          const dist = Math.sqrt(distSq);
          const nx = dx / dist, ny = dy / dist;
          const overlap = (minD - dist) * 0.5;
          const totalM = a.mass + b.mass;

          if (!a.dragging) {
            a.x -= nx * overlap * (b.mass / totalM);
            a.y -= ny * overlap * (b.mass / totalM);
          }
          if (!b.dragging) {
            b.x += nx * overlap * (a.mass / totalM);
            b.y += ny * overlap * (a.mass / totalM);
          }

          const dvx = b.vx - a.vx, dvy = b.vy - a.vy;
          const imp = (dvx * nx + dvy * ny) * 0.72;
          if (imp < 0) {
            if (!a.dragging) { a.vx += nx * imp * (b.mass / totalM); a.vy += ny * imp * (b.mass / totalM); }
            if (!b.dragging) { b.vx -= nx * imp * (a.mass / totalM); b.vy -= ny * imp * (a.mass / totalM); }
          }
        }
      }

      // DOM update — transform + dynamic glow
      for (let i = 0; i < bs.length; i++) {
        const b = bs[i];
        if (!b.element) continue;

        const isSelected = b.id === selectedId;
        const scale = (b.hovered || isSelected) ? 1.08 : 1;
        b.element.style.transform = `translate3d(${b.x - b.radius}px,${b.y - b.radius}px,0) scale(${scale})`;
        b.element.style.zIndex = (b.hovered || isSelected) ? '40' : '10';

        // Hover glow enhancement — stronger outer and inner glow on hover
        if (b.hovered) {
          b.element.style.boxShadow = `0 0 0 2px ${b.glowColor}90, 0 0 44px ${b.glowColor}cc, 0 0 80px ${b.glowColor}55, inset 0 0 28px ${b.glowColor}22`;
          b.element.style.borderColor = b.glowColor;
        } else if (isSelected) {
          b.element.style.boxShadow = `0 0 0 3px ${b.glowColor}40, 0 0 36px ${b.glowColor}80, inset 0 0 22px ${b.glowColor}20`;
          b.element.style.borderColor = b.glowColor;
        } else {
          b.element.style.boxShadow = `0 0 20px ${b.glowColor}60, inset 0 0 14px ${b.glowColor}12`;
          b.element.style.borderColor = `${b.glowColor}50`;
        }
      }

      animRef.current = requestAnimationFrame(tick);
    };

    animRef.current = requestAnimationFrame(tick);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, []);

  // ── Pointer events (drag) ──────────────────────────────────────────────────
  const handlePointerDown = useCallback((id: string) => (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const b = bubblesRef.current.find((x) => x.id === id);
    if (!b) return;
    b.dragging = true;
    b.vx = 0;
    b.vy = 0;
    const rect = containerRef.current!.getBoundingClientRect();
    b.dragOffsetX = e.clientX - rect.left - b.x;
    b.dragOffsetY = e.clientY - rect.top - b.y;
    dragRef.current = { id, lastX: e.clientX, lastY: e.clientY, pvx: 0, pvy: 0 };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const b = bubblesRef.current.find((x) => x.id === d.id);
      if (!b) return;
      const rect = container.getBoundingClientRect();
      const nx = e.clientX - rect.left - b.dragOffsetX;
      const ny = e.clientY - rect.top - b.dragOffsetY;
      d.pvx = nx - b.x;
      d.pvy = ny - b.y;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      b.x = Math.max(b.radius, Math.min(dimRef.current.w - b.radius, nx));
      b.y = Math.max(b.radius, Math.min(dimRef.current.h - b.radius, ny));
    };

    const onUp = () => {
      const d = dragRef.current;
      if (!d) return;
      const b = bubblesRef.current.find((x) => x.id === d.id);
      if (b) {
        b.dragging = false;
        b.vx = Math.max(-8, Math.min(8, d.pvx * 0.5));
        b.vy = Math.max(-8, Math.min(8, d.pvy * 0.5));
      }
      dragRef.current = null;
    };

    container.addEventListener('pointermove', onMove);
    container.addEventListener('pointerup', onUp);
    container.addEventListener('pointercancel', onUp);
    return () => {
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerup', onUp);
      container.removeEventListener('pointercancel', onUp);
    };
  }, []);

  const handlePointerEnter = useCallback((id: string) => () => {
    const b = bubblesRef.current.find((x) => x.id === id);
    if (b) b.hovered = true;
  }, []);

  const handlePointerLeave = useCallback((id: string) => () => {
    const b = bubblesRef.current.find((x) => x.id === id);
    if (b) b.hovered = false;
  }, []);

  return (
    <div className="w-full h-full relative overflow-hidden" ref={containerRef}>
      {renderedIds.map((id) => {
        const b = bubblesRef.current.find((x) => x.id === id);
        if (!b) return null;
        return (
          <BubbleNode
            key={b.id}
            bubble={b}
            isSelected={selectedCollection?.id === b.id}
            onPointerDown={handlePointerDown(b.id)}
            onClick={() => setSelectedCollection(b.collection)}
            onDoubleClick={() => {
              const url = b.collection.marketplaces?.openSea
                ?? b.collection.marketplaceUrl
                ?? `https://opensea.io/collection/${b.collection.slug}`;
              window.open(url, '_blank', 'noopener');
            }}
            onPointerEnter={handlePointerEnter(b.id)}
            onPointerLeave={handlePointerLeave(b.id)}
          />
        );
      })}
    </div>
  );
}
