import { type PhaseRevealedProps } from "@cssguessr/shared-types";
import { ColorSwatch } from "./ColorSwatch";
import {
  rgbStringToHex,
  rgbToHex,
  rgbToRgbString,
} from "../../../utils/colors";

export default function PhaseRevealed({
  backgroundColor,
  userGuess,
}: PhaseRevealedProps) {
  return (
    <div className="w-full flex gap-4 items-center justify-center">
      <div className="flex-1 flex flex-col gap-2">
        <h3 className="text-neutral-400 text-xs">TARGET SPECS</h3>
        <div className="flex-1 relative">
          <ColorSwatch color={backgroundColor} />
          <div className="flex flex-col gap-2 justify-center rounded-lg p-4 text-neutral-200 bg-neutral-700/70 text-sm absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <p className="font-mono text-nowrap">{backgroundColor}</p>
            <p className="font-mono">{rgbStringToHex(backgroundColor)}</p>
          </div>
        </div>
      </div>
      <div className="flex-1 flex flex-col gap-2">
        <h3 className="text-neutral-400 text-xs">YOUR GUESS</h3>
        <div className="flex-1 flex flex-col gap-2 relative">
          <ColorSwatch color={rgbToHex(userGuess)} />
          <div className="flex flex-col gap-2 justify-center rounded-lg p-4 text-neutral-200 bg-neutral-700/70 text-sm absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <p className="font-mono text-nowrap">{rgbToRgbString(userGuess)}</p>
            <p className="font-mono">{rgbToHex(userGuess)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
