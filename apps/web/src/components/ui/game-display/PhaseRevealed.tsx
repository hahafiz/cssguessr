import { type PhaseRevealedProps } from "@cssguessr/shared-types";
import { rgbToRgbString } from "../../../utils/colors";
import { SwatchCard } from "./SwatchCard";

export default function PhaseRevealed({
  backgroundColor,
  userGuess,
}: PhaseRevealedProps) {
  return (
    <div className="w-full flex flex-col">
      <div className="w-full flex gap-4 items-center justify-center">
        <SwatchCard title="TARGET SPECS" color={backgroundColor} />
        <SwatchCard title="YOUR GUESS" color={rgbToRgbString(userGuess)} />
      </div>
      {/* COLOR ACCURACY METRIC HERE */}
    </div>
  );
}
