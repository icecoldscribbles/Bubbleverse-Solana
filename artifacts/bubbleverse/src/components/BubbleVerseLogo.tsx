import { useId } from "react";

type Variant = "full" | "icon" | "wordmark";

interface Props {
  variant?: Variant;
  /** Height of the mark in px (wordmark scales to match). */
  size?: number;
  className?: string;
  glow?: boolean;
}

/**
 * The BubbleVerse mark: a teal droplet above an overlapping magenta circle.
 * Pure SVG so it stays crisp at any size and matches the favicon exactly.
 */
export function BubbleVerseMark({
  size = 32,
  className = "",
  glow = false,
}: {
  size?: number;
  className?: string;
  glow?: boolean;
}) {
  const id = useId();
  const teal = `teal-${id}`;
  const pink = `pink-${id}`;
  return (
    <svg
      width={size}
      height={(size * 64) / 56}
      viewBox="0 0 56 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none ${className}`}
      aria-hidden="true"
      style={glow ? { filter: "drop-shadow(0 0 14px rgba(22,255,157,0.18))" } : undefined}
    >
      <defs>
        <linearGradient id={teal} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3DF5A0" />
          <stop offset="1" stopColor="#12D98E" />
        </linearGradient>
        <linearGradient id={pink} x1="0.2" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor="#FF6AE6" />
          <stop offset="1" stopColor="#E114CF" />
        </linearGradient>
      </defs>
      <path
        d="M13 4 H28 A20 20 0 0 1 48 24 A20 20 0 0 1 28 44 A20 20 0 0 1 8 24 L8 9 A5 5 0 0 1 13 4 Z"
        fill={`url(#${teal})`}
      />
      <circle cx="21" cy="50" r="13" fill={`url(#${pink})`} />
    </svg>
  );
}

/**
 * Reusable BubbleVerse logo lockup. Use `variant` to render the icon only,
 * the wordmark only, or the full horizontal lockup.
 */
export function BubbleVerseLogo({
  variant = "full",
  size = 32,
  className = "",
  glow = false,
}: Props) {
  const wordmark = (
    <span
      className="font-brand font-bold lowercase tracking-[-0.01em] leading-none text-white"
      style={{ fontSize: size * 0.62 }}
    >
      bubbleverse
    </span>
  );

  if (variant === "wordmark") {
    return <span className={className}>{wordmark}</span>;
  }
  if (variant === "icon") {
    return <BubbleVerseMark size={size} className={className} glow={glow} />;
  }
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <BubbleVerseMark size={size} glow={glow} />
      {wordmark}
    </span>
  );
}
