import type { SwatchStageProps } from "@cssguessr/shared-types";
import { SwatchCard } from "./SwatchCard";
import { rgbToRgbString } from "../../../utils/colors";

export default function SwatchStage({
  phase,
  backgroundColor,
  userGuess,
}: SwatchStageProps) {
  return (
    <div className="w-full flex flex-col flex-1">
      <div className="w-full flex flex-col gap-2 justify-center flex-1">
        <SwatchCard title="TARGET SPECS" color={backgroundColor} />
        <SwatchCard title="YOUR GUESS" color={rgbToRgbString(userGuess)} />
      </div>
    </div>
  );
}
