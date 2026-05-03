import React, { useState } from 'react';

interface CollectionAvatarProps {
  src: string | null;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  style?: React.CSSProperties;
}

const sizeClasses = {
  sm: 'w-[28px] h-[28px] text-[10px]',
  md: 'w-[40px] h-[40px] text-xs',
  lg: 'w-[56px] h-[56px] text-base',
  xl: 'w-[80px] h-[80px] text-xl',
};

function getInitials(name: string) {
  if (!name) return '??';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function getGradient(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h = Math.abs(hash) % 360;
  return `linear-gradient(135deg, hsl(${h}, 70%, 50%), hsl(${(h + 40) % 360}, 70%, 40%))`;
}

export const CollectionAvatar = React.memo(function CollectionAvatar({
  src,
  name,
  size = 'md',
  className = '',
  style,
}: CollectionAvatarProps) {
  const [error, setError] = useState(false);

  const base = `rounded-full object-cover flex-shrink-0 ${sizeClasses[size]} ${className}`;

  if (src && !error) {
    return (
      <img
        src={src}
        alt={name}
        className={base}
        style={style}
        onError={() => setError(true)}
        draggable={false}
      />
    );
  }

  return (
    <div
      className={`${base} flex items-center justify-center font-bold text-white`}
      style={{ background: getGradient(name), ...style }}
    >
      {getInitials(name)}
    </div>
  );
});
