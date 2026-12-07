import { type PhaseRevealedProps } from "@cssguessr/shared-types";
import { ColorSwatch } from "./ColorSwatch";
import { rgbToHex } from "../../../utils/colors";

export default function PhaseRevealed({
  backgroundColor,
  userGuess,
}: PhaseRevealedProps) {
  return (
    <div className="w-full flex flex-col gap-4 items-center justify-center">
      <div className="flex gap-4 w-full">
        <ColorSwatch color={backgroundColor} />
        <ColorSwatch color={"#" + rgbToHex(userGuess)} />
      </div>
      <div className="w-full flex flex-col gap-2 justify-center rounded-lg text-gray-200 p-4">
        <p>Answer: {backgroundColor}</p>
        <p>Your guess: rgb({userGuess.join(", ")})</p>``
      </div>
    </div>
  );
}
