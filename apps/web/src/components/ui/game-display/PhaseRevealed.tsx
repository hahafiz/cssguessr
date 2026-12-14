import { type PhaseRevealedProps } from "@cssguessr/shared-types";
import { rgbToRgbString } from "../../../utils/colors";
import { SwatchCard } from "./SwatchCard";

export default function PhaseRevealed({
  backgroundColor,
  userGuess,
}: PhaseRevealedProps) {
  return (
    <div className="w-full flex flex-col flex-1">
      <div className="w-full flex flex-col gap-2 justify-center flex-1">
        <SwatchCard title="TARGET SPECS" color={backgroundColor} />
        <SwatchCard title="YOUR GUESS" color={rgbToRgbString(userGuess)} />
      </div>
      {/* COLOR ACCURACY METRIC HERE */}
    </div>
  );
}
