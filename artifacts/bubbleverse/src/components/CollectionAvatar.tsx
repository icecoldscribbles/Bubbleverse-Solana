import React, { useState, useEffect } from 'react';

interface CollectionAvatarProps {
  src: string | null;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  style?: React.CSSProperties;
}

const sizeMap = {
  sm: { cls: 'w-[28px] h-[28px]', text: 'text-[10px]' },
  md: { cls: 'w-[40px] h-[40px]', text: 'text-xs'     },
  lg: { cls: 'w-[56px] h-[56px]', text: 'text-base'   },
  xl: { cls: 'w-[80px] h-[80px]', text: 'text-xl'     },
};

function getInitials(name: string): string {
  if (!name) return '??';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

// Deterministic hue from collection name — stable across re-renders
function nameToHue(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % 360;
}

export const CollectionAvatar = React.memo(function CollectionAvatar({
  src,
  name,
  size = 'md',
  className = '',
  style,
}: CollectionAvatarProps) {
  const [error, setError] = useState(false);

  // Bug fix #6: reset error state when src changes so that if a transient
  // failure occurred, a fresh src will be retried rather than showing fallback
  // indefinitely. For null → null transitions this is a no-op.
  useEffect(() => {
    setError(false);
  }, [src]);

  const { cls, text } = sizeMap[size];
  const base = `rounded-full flex-shrink-0 ${cls} ${className}`;

  if (src && !error) {
    return (
      <img
        src={src}
        alt={name}
        draggable={false}
        // object-cover + rounded-full keep logos centred and clipped
        className={`${base} object-cover`}
        style={style}
        onError={() => setError(true)}
      />
    );
  }

  // Gradient-initials fallback — always visible, no external requests
  const hue = nameToHue(name);
  const gradient = `linear-gradient(135deg,
    hsl(${hue},70%,52%) 0%,
    hsl(${(hue + 40) % 360},70%,38%) 100%)`;

  return (
    <div
      className={`${base} ${text} flex items-center justify-center font-bold text-white`}
      style={{ background: gradient, ...style }}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
});
