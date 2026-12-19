import type { SwatchCardProps } from "@cssguessr/shared-types";
import { rgbStringToHex } from "../../../utils/colors";
import { ColorSwatch } from "./ColorSwatch";

export function SwatchCard({ title, color, css, phase }: SwatchCardProps) {
  return (
    <div className={`flex-1 relative ` + css}>
      <ColorSwatch color={color} />
      {phase !== "guessing" && (
        <div className="w-48 flex flex-col gap-2 justify-center rounded-lg p-3 text-neutral-200 bg-neutral-800/80 text-xs absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <h3 className="text-neutral-400 text-xs">{title}</h3>
          <p className="font-mono text-nowrap">{color}</p>
          <p className="font-mono">{rgbStringToHex(color)}</p>
        </div>
      )}
    </div>
  );
}
