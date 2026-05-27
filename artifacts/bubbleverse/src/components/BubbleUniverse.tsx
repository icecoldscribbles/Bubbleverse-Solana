import React, { useEffect, useRef, useState, useCallback } from 'react';
import { NFTCollection } from '@/lib/types';
import { useStore } from '@/store/useStore';
import { CollectionAvatar } from './CollectionAvatar';
import { BadgeCheck, Package } from 'lucide-react';
import { formatPercent, formatFloor, formatUsd, getChangeForTimeframe } from '@/lib/format';

// ─── Physics constants ────────────────────────────────────────────────────────
const MIN_SPEED        = 0.06;
const MAX_SPEED        = 0.9;
const DAMPING          = 0.988;
const HOVER_DAMPING    = 0.82;
const WALL_BOUNCE      = 0.50;
const ELASTICITY       = 0.40;
const DRIFT_RANDOM     = 0.005;
const DRIFT_SINE       = 0.004;
const EDGE_BUFFER      = 60;
const EDGE_K           = 0.0006;
const ANTI_CLUMP_BUFF  = 18;
const ANTI_CLUMP_K     = 0.032;
const SPREAD_RADIUS_SQ = 160 * 160;
const SPREAD_K         = 0.003;
const SPREAD_THRESH    = 4;
const INJECT_MS        = 8_000;
const INJECT_STR       = 0.10;
const RELAX_PASSES     = 8;

// Reduce-motion modifiers
const RM_MAX_SPEED    = 0.22;
const RM_MIN_SPEED    = 0.015;
const RM_DRIFT_RANDOM = 0.001;
const RM_INJECT_STR   = 0.03;

// ─── Debug mode — enabled via ?debug=true in the URL ─────────────────────────
const IS_DEBUG = typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('debug') === 'true';

// ─── Types ────────────────────────────────────────────────────────────────────
interface BubbleUniverseProps { collections: NFTCollection[]; }

interface PhysicsBubble {
  id: string;
  collection: NFTCollection;
  x: number; y: number;
  vx: number; vy: number;
  radius: number;
  color: string;
  glowColor: string;
  mass: number;
  seed: number;
  element: HTMLDivElement | null;
  dragging: boolean;
  dragOffsetX: number;
  dragOffsetY: number;
  hovered: boolean;
}

type BubbleHandlers = {
  pointerDown: (e: React.PointerEvent) => void;
  pointerEnter: () => void;
  pointerLeave: () => void;
  click: () => void;
  dblClick: () => void;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const makeClampSpeed = (maxSpd: number, minSpd: number) => (b: PhysicsBubble) => {
  const spd = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
  if (spd > maxSpd) {
    const f = maxSpd / spd; b.vx *= f; b.vy *= f;
  } else if (spd < minSpd && spd > 0.0001) {
    const f = minSpd / spd; b.vx *= f; b.vy *= f;
  } else if (spd < 0.0001) {
    const a = Math.random() * Math.PI * 2;
    b.vx = Math.cos(a) * minSpd;
    b.vy = Math.sin(a) * minSpd;
  }
};

// ─── Debug Overlay ────────────────────────────────────────────────────────────
const DebugOverlay = React.memo(function DebugOverlay({
  collection,
  radius,
  timeframe,
}: {
  collection: NFTCollection;
  radius: number;
  timeframe: string;
}) {
  const chg = getChangeForTimeframe(collection, timeframe);
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-end pb-2 text-center pointer-events-none"
      style={{ fontSize: 7, color: 'rgba(255,255,255,0.55)', zIndex: 2 }}
    >
      <div>r={radius.toFixed(0)}</div>
      <div>chg={chg?.toFixed(2) ?? 'N/A'}%</div>
      <div className="font-mono break-all px-1" style={{ fontSize: 6 }}>{collection.slug.slice(0, 14)}</div>
    </div>
  );
});

// ─── BubbleNode ───────────────────────────────────────────────────────────────
const BubbleNode = React.memo(function BubbleNode({
  bubble,
  isSelected,
  handlers,
  timeframe,
  isPortfolio,
}: {
  bubble: PhysicsBubble;
  isSelected: boolean;
  handlers: BubbleHandlers;
  timeframe: string;
  isPortfolio: boolean;
}) {
  const { collection, radius, color, glowColor } = bubble;

  const change = getChangeForTimeframe(collection, timeframe);
  const changeColor = change == null ? '#6193ea' : change > 0 ? '#16ff9d' : change < 0 ? '#f645de' : '#6193ea';
  const r = radius;

  // Label tiers per CryptoBubbles spec:
  //  small  (r ≤ 36) → logo / initials only
  //  medium (r ≤ 60) → symbol + 24h %
  //  large  (r >  60) → symbol + 24h % + compact price
  const showName     = r > 36;
  const showChange   = r > 36;
  const showFloor    = r > 60;
  const showOwned    = isPortfolio && r > 44 && (collection.ownedNftCount ?? 0) > 0;
  const showVerified = r > 52 && collection.verified;
  const avatarSize   = r > 60 ? 'lg' : r > 38 ? 'md' : 'sm';
  const isUsd = (collection.floorCurrency ?? '').toUpperCase() === 'USD';

  return (
    <div
      ref={(el) => { bubble.element = el; }}
      onPointerDown={handlers.pointerDown}
      onClick={handlers.click}
      onDoubleClick={handlers.dblClick}
      onPointerEnter={handlers.pointerEnter}
      onPointerLeave={handlers.pointerLeave}
      data-testid={`bubble-${collection.slug}`}
      className="absolute top-0 left-0 rounded-full select-none touch-none"
      style={{
        width: r * 2,
        height: r * 2,
        cursor: 'grab',
        willChange: 'transform',
        transform: `translate3d(${bubble.x - r}px,${bubble.y - r}px,0)`,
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
        style={{
          background: `radial-gradient(circle at 50% 50%, ${glowColor}0a 0%, transparent 70%)`,
          zIndex: 0,
        }}
      />
      <div
        className="absolute inset-0 flex flex-col items-center justify-center gap-0 px-1"
        style={{ zIndex: 1 }}
      >
        <CollectionAvatar
          src={collection.image}
          name={collection.name}
          size={avatarSize}
          className="shrink-0"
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
            {showVerified && (
              <BadgeCheck className="inline w-2.5 h-2.5 text-[#16ff9d] mr-0.5" />
            )}
            {collection.name.length > 13
              ? collection.name.slice(0, 11) + '…'
              : collection.name}
          </span>
        )}
        {showOwned && (
          <span
            className="flex items-center gap-0.5 leading-none"
            style={{
              fontSize: Math.max(8, Math.min(11, r / 7)),
              color: '#16ff9d',
              textShadow: '0 0 6px rgba(22,255,157,0.6)',
              marginTop: 1,
            }}
          >
            <Package style={{ width: Math.max(7, Math.min(9, r / 8)), height: Math.max(7, Math.min(9, r / 8)) }} />
            {collection.ownedNftCount}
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
            {formatPercent(change)}
          </span>
        )}
        {showFloor && (
          <span
            className="text-white/55 leading-none mt-0.5"
            style={{ fontSize: Math.max(8, Math.min(10, r / 9)) }}
          >
            {isUsd
              ? formatUsd(collection.floorPrice)
              : formatFloor(collection.floorPrice, collection.floorCurrency)}
          </span>
        )}
      </div>

      {/* Debug overlay — only when ?debug=true */}
      {IS_DEBUG && (
        <DebugOverlay collection={collection} radius={r} timeframe={timeframe} />
      )}
    </div>
  );
});

// ─── BubbleUniverse ───────────────────────────────────────────────────────────
export function BubbleUniverse({ collections }: BubbleUniverseProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bubblesRef   = useRef<PhysicsBubble[]>([]);
  const animRef      = useRef<number | null>(null);
  const dimRef       = useRef({ w: 0, h: 0 });
  const dragRef      = useRef<{ id: string; pvx: number; pvy: number } | null>(null);
  const lastInjectRef = useRef(0);
  const handlersRef = useRef<Map<string, BubbleHandlers>>(new Map());

  const [renderedIds, setRenderedIds] = useState<string[]>([]);
  const { sizeMetric, timeframe, selectedCollection, setSelectedCollection, appMode, reduceMotion } = useStore();

  const isPortfolio = appMode === 'portfolio';

  // Keep refs in sync so physics tick always sees current value
  const selectedCollectionRef = useRef(selectedCollection);
  useEffect(() => { selectedCollectionRef.current = selectedCollection; }, [selectedCollection]);

  const reduceMotionRef = useRef(reduceMotion);
  useEffect(() => { reduceMotionRef.current = reduceMotion; }, [reduceMotion]);

  // ── Container measurement ─────────────────────────────────────────────────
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

  // ── Build / rebuild bubbles ───────────────────────────────────────────────
  useEffect(() => {
    if (!collections.length) {
      bubblesRef.current = [];
      setRenderedIds([]);
      return;
    }

    // Extract build logic into a closure so we can call it synchronously first,
    // then fall back to a single rAF retry if the container hasn't laid out yet.
    // NOTE: useEffect fires after browser paint so clientWidth/clientHeight should
    // always be available here — the rAF path is just a safety net.
    const doBuild = (): boolean => {
      measure();
      const { w, h } = dimRef.current;
      if (!w || !h) return false;

      const isPercentMetric = !isPortfolio && (sizeMetric === 'floorChange' || sizeMetric === 'floorChange24h');
      const rawVals = collections.map((c) => {
        if (isPortfolio) {
          const owned = c.ownedNftCount ?? 1;
          const floor = c.floorPrice ?? 0;
          return Math.max(owned, owned * floor);
        }
        if (isPercentMetric) {
          return Math.abs(getChangeForTimeframe(c, timeframe) ?? 0);
        }
        // Defensive: if the requested sizeMetric field is missing on this
        // collection (e.g. HomePage left store.sizeMetric="marketCapEstimate"
        // and we're now rendering NFTs that don't have that field), fall back
        // to a known size signal so bubbles never collapse to min-radius.
        const rec = (c as unknown) as Record<string, number | null | undefined>;
        const primary = rec[sizeMetric];
        const fallback =
          rec.marketCapEstimate ?? rec.volume24h ?? rec.floorPrice ?? 0;
        return Math.max(0, (primary ?? fallback) ?? 0);
      });
      const maxVal = Math.max(...rawVals, 1);
      // Scale the base radius down a touch as we render more bubbles so a
      // dense full-screen hero doesn't have one mega bubble eating the
      // whole viewport. Min/max caps live below at line ~332.
      // Looser density: bubbles should breathe. We target 45–65 bubbles on
      // desktop, so the >60 branch is rare and even then we keep the base
      // radius generous instead of cramming everything together.
      const densityFactor = collections.length > 55 ? 0.135 : collections.length > 35 ? 0.16 : collections.length > 20 ? 0.18 : 0.20;
      const BASE   = Math.min(w, h) * densityFactor;
      const prevMap = new Map(bubblesRef.current.map((b) => [b.id, b]));

      const n = collections.length;
      const aspect = w / h;
      const cols = Math.max(1, Math.ceil(Math.sqrt(n * aspect)));
      const rows = Math.max(1, Math.ceil(n / cols));
      const cellW = w / cols;
      const cellH = h / rows;

      const cells = Array.from({ length: n }, (_, i) => i);
      for (let i = cells.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = cells[i]; cells[i] = cells[j]; cells[j] = tmp;
      }

      const next: PhysicsBubble[] = collections.map((c, i) => {
        const val = rawVals[i];
        // Use a compressed exponent (~0.38) instead of sqrt(0.5) so a token
        // with 100× the volume of the median doesn't end up 10× the radius —
        // it ends up ~5×. This prevents BONK/FARTCOIN/TRUMP from visually
        // dominating and keeps the whole field readable.
        // Responsive sizing per spec:
        //   desktop (w ≥ 1024): min 28, max 115
        //   tablet  (w ≥ 640):  min 24, max  90
        //   mobile  (w <  640): min 20, max  72
        const isDesktop = w >= 1024;
        const isTablet  = w >= 640;
        const MIN_R = isDesktop ? 28 : isTablet ? 24 : 20;
        const MAX_R_CAP = isDesktop ? 115 : isTablet ? 90 : 72;
        const MAX_R = Math.min(MAX_R_CAP, Math.min(w, h) * 0.14);
        const ratio = val > 0 ? Math.pow(val / maxVal, 0.38) : 0;
        let r = val > 0 ? BASE * ratio : MIN_R;
        r = Math.max(MIN_R, Math.min(MAX_R, r));

        const chg = getChangeForTimeframe(c, timeframe) ?? 0;
        let glowColor: string; let color: string;

        if (isPortfolio) {
          if      (chg > 5)  { glowColor = '#16ff9d'; color = 'rgba(22,255,157,0.38)'; }
          else if (chg > 0)  { glowColor = '#16ff9d'; color = 'rgba(22,255,157,0.22)'; }
          else if (chg < -5) { glowColor = '#f645de'; color = 'rgba(246,69,222,0.38)'; }
          else if (chg < 0)  { glowColor = '#f645de'; color = 'rgba(246,69,222,0.22)'; }
          else               { glowColor = '#6193ea'; color = 'rgba(97,147,234,0.30)'; }
        } else {
          if      (chg > 5)  { glowColor = '#16ff9d'; color = 'rgba(22,255,157,0.48)'; }
          else if (chg > 0)  { glowColor = '#16ff9d'; color = 'rgba(22,255,157,0.28)'; }
          else if (chg < -5) { glowColor = '#f645de'; color = 'rgba(246,69,222,0.48)'; }
          else if (chg < 0)  { glowColor = '#f645de'; color = 'rgba(246,69,222,0.28)'; }
          else               { glowColor = '#6193ea'; color = 'rgba(97,147,234,0.22)'; }
        }

        const prev   = prevMap.get(c.id);
        const margin = r + 2;

        const cellIdx = cells[i];
        const col = cellIdx % cols;
        const row = Math.floor(cellIdx / cols);
        const spawnX = cellW * (col + 0.5) + (Math.random() - 0.5) * cellW * 0.6;
        const spawnY = cellH * (row + 0.5) + (Math.random() - 0.5) * cellH * 0.6;

        const spawnSpd   = MIN_SPEED * 1.5 + Math.random() * 0.10;
        const spawnAngle = Math.random() * Math.PI * 2;

        return {
          id: c.id,
          collection: c,
          x:  prev ? prev.x  : Math.max(margin, Math.min(w - margin, spawnX)),
          y:  prev ? prev.y  : Math.max(margin, Math.min(h - margin, spawnY)),
          vx: prev ? prev.vx : Math.cos(spawnAngle) * spawnSpd,
          vy: prev ? prev.vy : Math.sin(spawnAngle) * spawnSpd,
          radius: r,
          color,
          glowColor,
          mass:        r,
          seed:        prev?.seed ?? i * 2.3999 + Math.random() * 0.5,
          element:     prev?.element ?? null,
          dragging:    false,
          dragOffsetX: 0,
          dragOffsetY: 0,
          hovered:     false,
        };
      });

      // Pre-animation overlap relaxation (only for newly spawned bubbles)
      for (let pass = 0; pass < RELAX_PASSES; pass++) {
        for (let i = 0; i < next.length; i++) {
          const a = next[i];
          if (prevMap.has(a.id)) continue;
          for (let j = i + 1; j < next.length; j++) {
            const b = next[j];
            const dx = b.x - a.x, dy = b.y - a.y;
            const distSq = dx * dx + dy * dy;
            const minD = a.radius + b.radius + 3;
            if (distSq < minD * minD && distSq > 0.001) {
              const dist = Math.sqrt(distSq);
              const nx = dx / dist, ny = dy / dist;
              const push = (minD - dist) * 0.55;
              a.x -= nx * push; a.y -= ny * push;
              if (!prevMap.has(b.id)) {
                b.x += nx * push; b.y += ny * push;
                b.x = Math.max(b.radius, Math.min(w - b.radius, b.x));
                b.y = Math.max(b.radius, Math.min(h - b.radius, b.y));
              }
              a.x = Math.max(a.radius, Math.min(w - a.radius, a.x));
              a.y = Math.max(a.radius, Math.min(h - a.radius, a.y));
            }
          }
        }
      }

      bubblesRef.current = next;

      const nextIds = new Set(next.map((b) => b.id));
      for (const b of next) {
        if (handlersRef.current.has(b.id)) continue;
        const id = b.id;
        handlersRef.current.set(id, {
          pointerDown: (e: React.PointerEvent) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            const bbl = bubblesRef.current.find((x) => x.id === id);
            if (!bbl) return;
            bbl.dragging = true;
            bbl.vx = 0; bbl.vy = 0;
            const rect = containerRef.current!.getBoundingClientRect();
            bbl.dragOffsetX = e.clientX - rect.left - bbl.x;
            bbl.dragOffsetY = e.clientY - rect.top  - bbl.y;
            dragRef.current = { id, pvx: 0, pvy: 0 };
          },
          pointerEnter: () => {
            const bbl = bubblesRef.current.find((x) => x.id === id);
            if (bbl) bbl.hovered = true;
          },
          pointerLeave: () => {
            const bbl = bubblesRef.current.find((x) => x.id === id);
            if (bbl) { bbl.hovered = false; }
          },
          click: () => {
            const bbl = bubblesRef.current.find((x) => x.id === id);
            if (bbl) setSelectedCollection(bbl.collection);
          },
          dblClick: () => {
            const bbl = bubblesRef.current.find((x) => x.id === id);
            if (!bbl) return;
            const url =
              bbl.collection.marketplaces?.magicEden ??
              bbl.collection.marketplaceUrl ??
              `https://magiceden.io/marketplace/${bbl.collection.slug}`;
            window.open(url, '_blank', 'noopener');
          },
        });
      }
      for (const hid of handlersRef.current.keys()) {
        if (!nextIds.has(hid)) handlersRef.current.delete(hid);
      }

      setRenderedIds(next.map((b) => b.id));
      return true;
    };

    // Try synchronously first — useEffect runs post-paint so dims are normally ready.
    // If the container hasn't laid out yet (e.g. initial remount edge-case), retry once.
    let rafId: number | null = null;
    if (!doBuild()) {
      rafId = requestAnimationFrame(() => { doBuild(); });
    }
    return () => { if (rafId !== null) cancelAnimationFrame(rafId); };
  }, [collections, sizeMetric, timeframe, measure, setSelectedCollection, isPortfolio]);

  // ── Physics loop ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    let last = performance.now();

    const tick = (now: number) => {
      const rm = reduceMotionRef.current;
      const maxSpd = rm ? RM_MAX_SPEED : MAX_SPEED;
      const minSpd = rm ? RM_MIN_SPEED : MIN_SPEED;
      const driftRnd = rm ? RM_DRIFT_RANDOM : DRIFT_RANDOM;
      const injectStr = rm ? RM_INJECT_STR : INJECT_STR;
      const clampSpeed = makeClampSpeed(maxSpd, minSpd);

      const dt = Math.min((now - last) / 16, 3);
      last = now;
      const { w: W, h: H } = dimRef.current;
      if (!W || !H) { animRef.current = requestAnimationFrame(tick); return; }

      const bs         = bubblesRef.current;
      const t          = now * 0.001;
      const selectedId = selectedCollectionRef.current?.id ?? '';

      // ── 1. Periodic global energy injection ─────────────────────────────
      if (now - lastInjectRef.current > INJECT_MS) {
        lastInjectRef.current = now;
        for (let i = 0; i < bs.length; i++) {
          const b = bs[i];
          if (b.dragging || b.hovered) continue;
          const a = Math.random() * Math.PI * 2;
          b.vx += Math.cos(a) * injectStr * (0.6 + Math.random() * 0.8);
          b.vy += Math.sin(a) * injectStr * (0.6 + Math.random() * 0.8);
        }
      }

      // ── 2. Per-bubble forces + position update ───────────────────────────
      for (let i = 0; i < bs.length; i++) {
        const b = bs[i];
        if (b.dragging) continue;

        if (b.hovered) {
          b.vx *= Math.pow(HOVER_DAMPING, dt);
          b.vy *= Math.pow(HOVER_DAMPING, dt);
        } else {
          b.vx += Math.cos(t * 0.38 + b.seed)         * DRIFT_SINE * dt;
          b.vy += Math.sin(t * 0.27 + b.seed * 1.618) * DRIFT_SINE * dt;
          b.vx += (Math.random() - 0.5) * driftRnd * dt;
          b.vy += (Math.random() - 0.5) * driftRnd * dt;
          if (b.x < EDGE_BUFFER)           b.vx += (EDGE_BUFFER - b.x)           * EDGE_K * dt;
          else if (b.x > W - EDGE_BUFFER)  b.vx -= (b.x - (W - EDGE_BUFFER))     * EDGE_K * dt;
          if (b.y < EDGE_BUFFER)           b.vy += (EDGE_BUFFER - b.y)           * EDGE_K * dt;
          else if (b.y > H - EDGE_BUFFER)  b.vy -= (b.y - (H - EDGE_BUFFER))     * EDGE_K * dt;
          const d = Math.pow(DAMPING, dt);
          b.vx *= d; b.vy *= d;
        }

        clampSpeed(b);
        b.x += b.vx * dt;
        b.y += b.vy * dt;

        if (b.x - b.radius < 0) {
          b.x  = b.radius;
          b.vx = Math.max(minSpd * 1.5, Math.abs(b.vx) * WALL_BOUNCE);
        } else if (b.x + b.radius > W) {
          b.x  = W - b.radius;
          b.vx = -Math.max(minSpd * 1.5, Math.abs(b.vx) * WALL_BOUNCE);
        }
        if (b.y - b.radius < 0) {
          b.y  = b.radius;
          b.vy = Math.max(minSpd * 1.5, Math.abs(b.vy) * WALL_BOUNCE);
        } else if (b.y + b.radius > H) {
          b.y  = H - b.radius;
          b.vy = -Math.max(minSpd * 1.5, Math.abs(b.vy) * WALL_BOUNCE);
        }
      }

      // ── 3. Density spreading ─────────────────────────────────────────────
      for (let i = 0; i < bs.length; i++) {
        const a = bs[i];
        if (a.dragging || a.hovered) continue;
        let cx = 0, cy = 0, count = 0;
        for (let j = 0; j < bs.length; j++) {
          if (i === j) continue;
          const bj = bs[j];
          const dx = bj.x - a.x, dy = bj.y - a.y;
          if (dx * dx + dy * dy < SPREAD_RADIUS_SQ) {
            cx += bj.x; cy += bj.y; count++;
          }
        }
        if (count >= SPREAD_THRESH) {
          cx /= count; cy /= count;
          const dx = a.x - cx, dy = a.y - cy;
          const d  = Math.sqrt(dx * dx + dy * dy);
          if (d > 0.1) {
            a.vx += (dx / d) * SPREAD_K * dt;
            a.vy += (dy / d) * SPREAD_K * dt;
          }
        }
      }

      // ── 4. Bubble–bubble collision ───────────────────────────────────────
      for (let i = 0; i < bs.length; i++) {
        for (let j = i + 1; j < bs.length; j++) {
          const a = bs[i], b = bs[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const distSq = dx * dx + dy * dy;
          const minD   = a.radius + b.radius;
          const buffD  = minD + ANTI_CLUMP_BUFF;

          if (distSq >= buffD * buffD || distSq < 0.0001) continue;

          const dist = Math.sqrt(distSq);
          const nx = dx / dist, ny = dy / dist;

          const pen   = buffD - dist;
          const force = ANTI_CLUMP_K * pen * dt;
          if (!a.dragging) { a.vx -= nx * force; a.vy -= ny * force; }
          if (!b.dragging) { b.vx += nx * force; b.vy += ny * force; }

          if (dist < minD) {
            const totalM = a.mass + b.mass;
            const overlap = minD - dist;

            if (!a.dragging) {
              a.x -= nx * overlap * (b.mass / totalM);
              a.y -= ny * overlap * (b.mass / totalM);
            }
            if (!b.dragging) {
              b.x += nx * overlap * (a.mass / totalM);
              b.y += ny * overlap * (a.mass / totalM);
            }

            const relVn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (relVn < 0) {
              const impulse = -(1 + ELASTICITY) * relVn / (1 / a.mass + 1 / b.mass);
              if (!a.dragging) { a.vx -= (impulse / a.mass) * nx; a.vy -= (impulse / a.mass) * ny; }
              if (!b.dragging) { b.vx += (impulse / b.mass) * nx; b.vy += (impulse / b.mass) * ny; }
            }

            clampSpeed(a);
            clampSpeed(b);
          }
        }
      }

      // ── 5. DOM update ─────────────────────────────────────────────────────
      for (let i = 0; i < bs.length; i++) {
        const b = bs[i];
        if (!b.element) continue;
        const sel   = b.id === selectedId;
        const scale = (b.hovered || sel) ? 1.08 : 1;
        b.element.style.transform =
          `translate3d(${b.x - b.radius}px,${b.y - b.radius}px,0) scale(${scale})`;
        b.element.style.zIndex = (b.hovered || sel) ? '40' : '10';

        if (b.hovered) {
          b.element.style.boxShadow =
            `0 0 0 2px ${b.glowColor}90, 0 0 44px ${b.glowColor}cc, 0 0 80px ${b.glowColor}55, inset 0 0 28px ${b.glowColor}22`;
          b.element.style.borderColor = b.glowColor;
        } else if (sel) {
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

  // ── Drag ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onMove = (e: PointerEvent) => {
      const dr = dragRef.current;
      if (!dr) return;
      const b = bubblesRef.current.find((x) => x.id === dr.id);
      if (!b) return;
      const rect = container.getBoundingClientRect();
      const nx = e.clientX - rect.left - b.dragOffsetX;
      const ny = e.clientY - rect.top  - b.dragOffsetY;
      dr.pvx = nx - b.x;
      dr.pvy = ny - b.y;
      b.x = Math.max(b.radius, Math.min(dimRef.current.w - b.radius, nx));
      b.y = Math.max(b.radius, Math.min(dimRef.current.h - b.radius, ny));
    };

    const onUp = () => {
      const dr = dragRef.current;
      if (!dr) return;
      const b = bubblesRef.current.find((x) => x.id === dr.id);
      if (b) {
        b.dragging = false;
        const maxSpd = reduceMotionRef.current ? RM_MAX_SPEED : MAX_SPEED;
        b.vx = Math.max(-maxSpd, Math.min(maxSpd, dr.pvx * 0.55));
        b.vy = Math.max(-maxSpd, Math.min(maxSpd, dr.pvy * 0.55));
      }
      dragRef.current = null;
    };

    container.addEventListener('pointermove', onMove);
    container.addEventListener('pointerup',     onUp);
    container.addEventListener('pointercancel', onUp);
    return () => {
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerup',     onUp);
      container.removeEventListener('pointercancel', onUp);
    };
  }, []);

  // ── Render ────────────────────────────────────────────────────────────────
  const bubbleMap = new Map(bubblesRef.current.map((b) => [b.id, b]));

  return (
    <div className="w-full h-full relative overflow-hidden" ref={containerRef}>
      {renderedIds.map((id) => {
        const b        = bubbleMap.get(id);
        const handlers = handlersRef.current.get(id);
        if (!b || !handlers) return null;
        return (
          <BubbleNode
            key={b.id}
            bubble={b}
            isSelected={selectedCollection?.id === b.id}
            handlers={handlers}
            timeframe={timeframe}
            isPortfolio={isPortfolio}
          />
        );
      })}
    </div>
  );
}
