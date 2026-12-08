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
        <ColorSwatch color={backgroundColor} />
        <div className="w-full flex flex-col gap-2 justify-center rounded-lg text-neutral-200 text-sm">
          <p className="font-mono">{backgroundColor}</p>
          <p className="font-mono">{rgbStringToHex(backgroundColor)}</p>
        </div>
      </div>
      <div className="flex-1 flex flex-col gap-2">
        <h3 className="text-neutral-400 text-xs">YOUR GUESS</h3>
        <ColorSwatch color={rgbToHex(userGuess)} />
        <div className="w-full flex flex-col gap-2 justify-center rounded-lg text-neutral-200 text-sm">
          <p className="font-mono">{rgbToRgbString(userGuess)}</p>
          <p className="font-mono">{rgbToHex(userGuess)}</p>
        </div>
      </div>
    </div>
  );
}
