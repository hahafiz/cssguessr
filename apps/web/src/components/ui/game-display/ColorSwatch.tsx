import type { ColorSwatchProps } from "@cssguessr/shared-types";

export function ColorSwatch({ color, children, textColor }: ColorSwatchProps) {
  return (
    <div
      className="flex items-center justify-center w-full h-full rounded-lg p-2 outline-2 -outline-offset-2 outline-white/30 transition-colors duration-150 ease-out motion-reduce:transition-none"
      style={{ backgroundColor: color, color: textColor }}
    >
      {children}
    </div>
  );
}
