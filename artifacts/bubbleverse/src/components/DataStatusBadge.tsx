import React from 'react';

interface DataStatusBadgeProps {
  source: 'opensea' | 'mock' | null;
  className?: string;
}

export function DataStatusBadge({ source, className = '' }: DataStatusBadgeProps) {
  if (!source) return null;

  const isLive = source === 'opensea';
  
  return (
    <div className={`flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#071d43] border border-white/5 ${className}`}>
      <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-[#16ff9d] animate-pulse' : 'bg-amber-500'}`} />
      <span className="text-xs text-white/80 font-medium">
        {isLive ? 'OpenSea live' : 'Demo data'}
      </span>
    </div>
  );
}
