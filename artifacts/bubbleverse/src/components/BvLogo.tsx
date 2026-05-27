import logoUrl from "@/assets/bubbleverse-logo-new.png";

interface Props {
  size?: number;
  className?: string;
}

export function BvLogo({ size = 40, className = "" }: Props) {
  return (
    <img
      src={logoUrl}
      alt="BubbleVerse"
      width={size}
      height={size}
      className={`object-contain select-none ${className}`}
      draggable={false}
      style={{ filter: "drop-shadow(0 0 14px rgba(22,255,157,0.18))" }}
    />
  );
}
