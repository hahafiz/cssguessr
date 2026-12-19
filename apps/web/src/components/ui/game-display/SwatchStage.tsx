import type { SwatchStageProps } from "@cssguessr/shared-types";
import { SwatchCard } from "./SwatchCard";
import { rgbToRgbString } from "../../../utils/colors";

export default function SwatchStage({
  phase,
  backgroundColor,
  userGuess,
}: SwatchStageProps) {
  return (
    <div className="w-full flex flex-col flex-1 h-full">
      <div
        className={`w-full flex flex-col justify-center flex-1 transition-all duration-200 ease-in-out ${phase === "guessing" ? "gap-0" : "gap-2"}`}
      >
        <SwatchCard
          title="TARGET SPECS"
          color={backgroundColor}
          css="grow-1"
          phase={phase}
        />
        <SwatchCard
          title="YOUR GUESS"
          color={rgbToRgbString(userGuess)}
          css={`transition-all duration-200 ease-in-out ${phase === "guessing" ? "grow-0 min-h-0 overflow-hidden" : "grow-1"} `}
        />
      </div>
    </div>
  );
}
