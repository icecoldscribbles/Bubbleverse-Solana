import React, { useEffect, useRef, useState, useCallback } from 'react';
import { NFTCollection } from '@/lib/types';
import { useStore } from '@/store/useStore';
import { CollectionAvatar } from './CollectionAvatar';
import { BadgeCheck } from 'lucide-react';

// ─── Physics constants ────────────────────────────────────────────────────────
const MIN_SPEED       = 0.28;   // px/frame floor — bubbles never stop
const MAX_SPEED       = 7.0;    // px/frame cap — no explosions
const DAMPING         = 0.9945; // per-frame velocity retain (much lighter than before)
const HOVER_DAMPING   = 0.90;   // stronger slow-down while hovering
const WALL_BOUNCE     = 0.78;   // restitution off walls
const ELASTICITY      = 0.82;   // collision restitution (0=inelastic, 1=elastic)
const DRIFT_RANDOM    = 0.044;  // random noise magnitude per axis per frame
const DRIFT_SINE      = 0.020;  // sine-wave drift amplitude per frame
const CENTER_PULL     = 0.000072; // weak gravity toward centre
const ANTI_CLUMP_BUFF = 8;      // px separation buffer beyond contact
const ANTI_CLUMP_K    = 0.055;  // repulsion spring constant
const INJECT_MS       = 7_000;  // ms between global energy injections
const INJECT_STR      = 0.55;   // strength of energy injection kick

// ─── Types ────────────────────────────────────────────────────────────────────
interface BubbleUniverseProps { collections: NFTCollection[]; }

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
  seed: number;        // unique per-bubble drift seed for sine wandering
  element: HTMLDivElement | null;
  dragging: boolean;
  dragOffsetX: number;
  dragOffsetY: number;
  hovered: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmtChange = (v: number | null | undefined) => {
  if (v == null) return '0.00%';
  return `${v > 0 ? '+' : ''}${v.toFixed(2)}%`;
};
const fmtFloor = (c: NFTCollection) => {
  if (c.floorPrice == null) return '';
  return `${c.floorPrice} ${c.floorCurrency ?? 'ETH'}`;
};
const clampSpeed = (b: PhysicsBubble) => {
  const spd = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
  if (spd > MAX_SPEED) {
    const f = MAX_SPEED / spd;
    b.vx *= f; b.vy *= f;
  } else if (spd < MIN_SPEED && spd > 0.0001) {
    const f = MIN_SPEED / spd;
    b.vx *= f; b.vy *= f;
  } else if (spd < 0.0001) {
    const a = Math.random() * Math.PI * 2;
    b.vx = Math.cos(a) * MIN_SPEED;
    b.vy = Math.sin(a) * MIN_SPEED;
  }
};

// ─── BubbleNode (render only — physics data lives in the ref) ─────────────────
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
  const showName    = r > 38;
  const showChange  = r > 30;
  const showFloor   = r > 58;
  const showVerified = r > 52 && collection.verified;
  const avatarSize  = r > 60 ? 'lg' : r > 44 ? 'md' : 'sm';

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
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{ background: `radial-gradient(circle at 50% 50%, ${glowColor}0a 0%, transparent 70%)` }}
      />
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
  const containerRef  = useRef<HTMLDivElement>(null);
  const bubblesRef    = useRef<PhysicsBubble[]>([]);
  const animRef       = useRef<number | null>(null);
  const dimRef        = useRef({ w: 0, h: 0 });
  const dragRef       = useRef<{
    id: string; pvx: number; pvy: number;
  } | null>(null);
  const lastInjectRef = useRef(0);

  const [renderedIds, setRenderedIds] = useState<string[]>([]);
  const { sizeMetric, selectedCollection, setSelectedCollection } = useStore();

  const selectedCollectionRef = useRef(selectedCollection);
  useEffect(() => { selectedCollectionRef.current = selectedCollection; }, [selectedCollection]);

  // ── Container measurement ────────────────────────────────────────────────
  const measure = useCallback(() => {
    const el = containerRef.current;
    if (el) dimRef.current = { w: el.clientWidth, h: el.clientHeight };
  }, []);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [measure]);

  // ── Build / rebuild bubbles on data or metric change ─────────────────────
  useEffect(() => {
    if (!collections.length) { bubblesRef.current = []; setRenderedIds([]); return; }

    requestAnimationFrame(() => {
      measure();
      const { w, h } = dimRef.current;
      if (!w || !h) return;

      const rawVals = collections.map(
        (c) => Math.max(0, ((c as unknown) as Record<string, number>)[sizeMetric] ?? 0),
      );
      const maxVal = Math.max(...rawVals, 1);
      const BASE   = Math.min(w, h) * 0.2;
      const prevMap = new Map(bubblesRef.current.map((b) => [b.id, b]));

      const next: PhysicsBubble[] = collections.map((c, i) => {
        const val = rawVals[i];
        let r = BASE * Math.sqrt(val / maxVal);
        r = Math.max(30, Math.min(Math.min(w, h) * 0.22, r));

        const chg   = c.floorChange24h ?? 0;
        const score = c.bubbleScore ?? 0;

        let glowColor: string; let color: string;
        if      (score > 85)  { glowColor = '#f5a623'; color = 'rgba(245,166,35,0.38)'; }
        else if (chg > 5)     { glowColor = '#16ff9d'; color = 'rgba(22,255,157,0.48)'; }
        else if (chg > 0)     { glowColor = '#16ff9d'; color = 'rgba(22,255,157,0.28)'; }
        else if (chg < -5)    { glowColor = '#f645de'; color = 'rgba(246,69,222,0.48)'; }
        else if (chg < 0)     { glowColor = '#f645de'; color = 'rgba(246,69,222,0.28)'; }
        else                  { glowColor = '#6193ea'; color = 'rgba(97,147,234,0.22)'; }

        const prev   = prevMap.get(c.id);
        const margin = r + 4;
        // Spawn with a meaningful initial velocity so nothing starts stationary
        const spawnSpd  = MIN_SPEED * 3 + Math.random() * 1.2;
        const spawnAngle = Math.random() * Math.PI * 2;

        return {
          id: c.id,
          collection: c,
          x:    prev ? prev.x  : margin + Math.random() * (w - margin * 2),
          y:    prev ? prev.y  : margin + Math.random() * (h - margin * 2),
          vx:   prev ? prev.vx : Math.cos(spawnAngle) * spawnSpd,
          vy:   prev ? prev.vy : Math.sin(spawnAngle) * spawnSpd,
          radius: r,
          color,
          glowColor,
          mass:         r * r,
          seed:         prev?.seed ?? i * 2.3999 + Math.random() * 0.5,
          element:      prev?.element ?? null,
          dragging:     false,
          dragOffsetX:  0,
          dragOffsetY:  0,
          hovered:      false,
        };
      });

      bubblesRef.current = next;
      setRenderedIds(next.map((b) => b.id));
    });
  }, [collections, sizeMetric, measure]);

  // ── Physics loop ────────────────────────────────────────────────────────
  useEffect(() => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 16, 3);
      last = now;
      const { w: W, h: H } = dimRef.current;
      if (!W || !H) { animRef.current = requestAnimationFrame(tick); return; }

      const bs         = bubblesRef.current;
      const t          = now * 0.001;   // seconds, for sine drift
      const selectedId = selectedCollectionRef.current?.id ?? '';

      // ── 1. Periodic global energy injection (prevents long-term settling) ──
      if (now - lastInjectRef.current > INJECT_MS) {
        lastInjectRef.current = now;
        for (let i = 0; i < bs.length; i++) {
          const b = bs[i];
          if (b.dragging || b.hovered) continue;
          const a = Math.random() * Math.PI * 2;
          b.vx += Math.cos(a) * INJECT_STR * (0.7 + Math.random() * 0.6);
          b.vy += Math.sin(a) * INJECT_STR * (0.7 + Math.random() * 0.6);
        }
      }

      // ── 2. Per-bubble motion forces ────────────────────────────────────────
      for (let i = 0; i < bs.length; i++) {
        const b = bs[i];
        if (b.dragging) continue;

        if (b.hovered) {
          // Slow down while hovering but NEVER below MIN_SPEED
          b.vx *= Math.pow(HOVER_DAMPING, dt);
          b.vy *= Math.pow(HOVER_DAMPING, dt);
          clampSpeed(b);
          b.x += b.vx * dt;
          b.y += b.vy * dt;
        } else {
          // Sine-based wandering drift: each bubble follows its own Lissajous path
          b.vx += Math.cos(t * 0.38 + b.seed)               * DRIFT_SINE * dt;
          b.vy += Math.sin(t * 0.27 + b.seed * 1.618)       * DRIFT_SINE * dt;
          // Additional random noise for organic feel
          b.vx += (Math.random() - 0.5) * DRIFT_RANDOM * dt;
          b.vy += (Math.random() - 0.5) * DRIFT_RANDOM * dt;
          // Weak centre pull — keeps bubbles in the viewport
          b.vx += (W * 0.5 - b.x) * CENTER_PULL * dt;
          b.vy += (H * 0.5 - b.y) * CENTER_PULL * dt;
          // Light damping — just enough to smooth jitter
          const d = Math.pow(DAMPING, dt);
          b.vx *= d;
          b.vy *= d;
          // Enforce min/max speed
          clampSpeed(b);
          b.x += b.vx * dt;
          b.y += b.vy * dt;
        }

        // ── Wall bounce with good restitution ──────────────────────────────
        if (b.x - b.radius < 0) {
          b.x  = b.radius;
          b.vx = Math.abs(b.vx) * WALL_BOUNCE;
          if (b.vx < MIN_SPEED) b.vx = MIN_SPEED; // guarantee it leaves the wall
        }
        if (b.x + b.radius > W) {
          b.x  = W - b.radius;
          b.vx = -Math.abs(b.vx) * WALL_BOUNCE;
          if (-b.vx < MIN_SPEED) b.vx = -MIN_SPEED;
        }
        if (b.y - b.radius < 0) {
          b.y  = b.radius;
          b.vy = Math.abs(b.vy) * WALL_BOUNCE;
          if (b.vy < MIN_SPEED) b.vy = MIN_SPEED;
        }
        if (b.y + b.radius > H) {
          b.y  = H - b.radius;
          b.vy = -Math.abs(b.vy) * WALL_BOUNCE;
          if (-b.vy < MIN_SPEED) b.vy = -MIN_SPEED;
        }
      }

      // ── 3. Bubble–bubble collision + anti-clump ────────────────────────────
      for (let i = 0; i < bs.length; i++) {
        for (let j = i + 1; j < bs.length; j++) {
          const a = bs[i], b = bs[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distSq = dx * dx + dy * dy;
          const minD   = a.radius + b.radius;

          // Anti-clump soft repulsion: always active when within buffer zone
          const buffD = minD + ANTI_CLUMP_BUFF;
          if (distSq < buffD * buffD && distSq > 0.0001) {
            const dist  = Math.sqrt(distSq);
            const nx    = dx / dist;
            const ny    = dy / dist;
            const pen   = buffD - dist;  // penetration into buffer
            const force = ANTI_CLUMP_K * pen * dt;

            if (!a.dragging) { a.vx -= nx * force; a.vy -= ny * force; }
            if (!b.dragging) { b.vx += nx * force; b.vy += ny * force; }
          }

          // Hard collision: only when actually overlapping
          if (distSq < minD * minD && distSq > 0.0001) {
            const dist   = Math.sqrt(distSq);
            const nx     = dx / dist;
            const ny     = dy / dist;
            const totalM = a.mass + b.mass;

            // ── Full positional separation (resolve 100% of overlap) ────────
            const overlap = minD - dist;
            if (!a.dragging) {
              a.x -= nx * overlap * (b.mass / totalM);
              a.y -= ny * overlap * (b.mass / totalM);
            }
            if (!b.dragging) {
              b.x += nx * overlap * (a.mass / totalM);
              b.y += ny * overlap * (a.mass / totalM);
            }

            // ── Elastic velocity impulse (proper physics formula) ───────────
            const relVn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (relVn < 0) {
              // Only apply impulse when approaching (prevents double-applying)
              const j = -(1 + ELASTICITY) * relVn / (1 / a.mass + 1 / b.mass);
              if (!a.dragging) {
                a.vx -= (j / a.mass) * nx;
                a.vy -= (j / a.mass) * ny;
              }
              if (!b.dragging) {
                b.vx += (j / b.mass) * nx;
                b.vy += (j / b.mass) * ny;
              }
            }

            // ── Post-collision speed floor — guarantee both keep moving ──────
            clampSpeed(a);
            clampSpeed(b);
          }
        }
      }

      // ── 4. DOM update — transform + glow ────────────────────────────────────
      for (let i = 0; i < bs.length; i++) {
        const b = bs[i];
        if (!b.element) continue;

        const isSelected = b.id === selectedId;
        const scale = (b.hovered || isSelected) ? 1.08 : 1;
        b.element.style.transform =
          `translate3d(${b.x - b.radius}px,${b.y - b.radius}px,0) scale(${scale})`;
        b.element.style.zIndex = (b.hovered || isSelected) ? '40' : '10';

        if (b.hovered) {
          b.element.style.boxShadow =
            `0 0 0 2px ${b.glowColor}90, 0 0 44px ${b.glowColor}cc, 0 0 80px ${b.glowColor}55, inset 0 0 28px ${b.glowColor}22`;
          b.element.style.borderColor = b.glowColor;
        } else if (isSelected) {
          b.element.style.boxShadow =
            `0 0 0 3px ${b.glowColor}40, 0 0 36px ${b.glowColor}80, inset 0 0 22px ${b.glowColor}20`;
          b.element.style.borderColor = b.glowColor;
        } else {
          b.element.style.boxShadow =
            `0 0 20px ${b.glowColor}60, inset 0 0 14px ${b.glowColor}12`;
          b.element.style.borderColor = `${b.glowColor}50`;
        }
      }

      animRef.current = requestAnimationFrame(tick);
    };

    animRef.current = requestAnimationFrame(tick);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, []);

  // ── Pointer events ──────────────────────────────────────────────────────────
  const handlePointerDown = useCallback((id: string) => (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const b = bubblesRef.current.find((x) => x.id === id);
    if (!b) return;
    b.dragging = true;
    b.vx = 0; b.vy = 0;
    const rect = containerRef.current!.getBoundingClientRect();
    b.dragOffsetX = e.clientX - rect.left - b.x;
    b.dragOffsetY = e.clientY - rect.top  - b.y;
    dragRef.current = { id, pvx: 0, pvy: 0 };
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
      const ny = e.clientY - rect.top  - b.dragOffsetY;
      d.pvx = nx - b.x;
      d.pvy = ny - b.y;
      b.x = Math.max(b.radius, Math.min(dimRef.current.w - b.radius, nx));
      b.y = Math.max(b.radius, Math.min(dimRef.current.h - b.radius, ny));
    };

    const onUp = () => {
      const d = dragRef.current;
      if (!d) return;
      const b = bubblesRef.current.find((x) => x.id === d.id);
      if (b) {
        b.dragging = false;
        // Release with throw velocity, then clamp to valid range
        b.vx = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, d.pvx * 0.55));
        b.vy = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, d.pvy * 0.55));
        clampSpeed(b); // ensure at least MIN_SPEED after release
      }
      dragRef.current = null;
    };

    container.addEventListener('pointermove', onMove);
    container.addEventListener('pointerup',   onUp);
    container.addEventListener('pointercancel', onUp);
    return () => {
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerup',   onUp);
      container.removeEventListener('pointercancel', onUp);
    };
  }, []);

  const handlePointerEnter = useCallback((id: string) => () => {
    const b = bubblesRef.current.find((x) => x.id === id);
    if (b) b.hovered = true;
  }, []);

  const handlePointerLeave = useCallback((id: string) => () => {
    const b = bubblesRef.current.find((x) => x.id === id);
    if (b) {
      b.hovered = false;
      // Restore at least MIN_SPEED after hover damping
      clampSpeed(b);
    }
  }, []);

  // ── Render ──────────────────────────────────────────────────────────────────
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
              const url =
                b.collection.marketplaces?.openSea ??
                b.collection.marketplaceUrl ??
                `https://opensea.io/collection/${b.collection.slug}`;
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
