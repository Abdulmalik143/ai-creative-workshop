import { asset } from "@/lib/asset";
/* eslint-disable @next/next/no-img-element */
/**
 * The original Rakaya lockup (icon + name): white wordmark + sage ornament, authored for dark grounds.
 * `white` uses the same lockup with every part in white (public/brand/rakaya-white.svg).
 */
export function RakayaLogo({ height = 64, className = "", style, white = false }: { height?: number; className?: string; style?: React.CSSProperties; white?: boolean }) {
  return (
    <img
      src={white ? asset("/brand/rakaya-white.svg") : asset("/brand/rakaya.svg")}
      alt="ركايا"
      height={height}
      style={{ height, width: "auto", ...style }}
      className={className}
      draggable={false}
    />
  );
}

/**
 * The official Takween logo (dark-mode version: white wordmark + coloured blocks), as the owner supplied it
 * (illustrator/شعار تكوين/SVG/DARK MODE/SVG/Asset 4.svg), unaltered.
 */
export function TakweenLogo({ height = 64, className = "", style }: { height?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <img
      src={asset("/brand/takween.svg")}
      alt="تكوين"
      height={height}
      style={{ height, width: "auto", ...style }}
      className={className}
      draggable={false}
    />
  );
}
