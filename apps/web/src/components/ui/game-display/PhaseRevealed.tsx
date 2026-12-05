import { type PhaseRevealedProps } from "@cssguessr/shared-types";
import { ColorSwatch } from "./ColorSwatch";

export default function PhaseRevealed({
  backgroundColor,
  userGuess,
}: PhaseRevealedProps) {
  return (
    <div className="w-full flex flex-col gap-4 items-center justify-center">
      <ColorSwatch color={backgroundColor} />
      {/* TODO: CAN SEE OTHER PLAYERS' GUESS
          REQUIRE SCHEMA AND BE CHANGES */}
      <div className="w-full flex flex-col gap-2 justify-center rounded-lg text-gray-200 p-4">
        <p>Answer: {backgroundColor}</p>
        <p>Your guess: rgb({userGuess})</p>
      </div>
    </div>
  );
}
