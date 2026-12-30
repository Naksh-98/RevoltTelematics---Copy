import type { CSSProperties } from "react";

type IconProps = {
  name: string;
  className?: string;
  style?: CSSProperties;
  filled?: boolean;
};

/** Material Symbols Outlined glyph (same icon set the Stitch designs use). */
export function Icon({ name, className = "", style, filled }: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={`material-symbols-outlined ${className}`}
      style={filled ? { fontVariationSettings: '"FILL" 1', ...style } : style}
    >
      {name}
    </span>
  );
}
