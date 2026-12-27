import {
  LUMINANCE_THRESHOLD,
  RGB_CHANNELS,
  type RGBColor,
} from "@cssguessr/shared-types";
import { ColorSwatch } from "../ui/game-display/ColorSwatch";
import { GuessInput } from "../ui/game-display/GuessInput";
import { Button } from "../ui/button/Button";
import { useState } from "react";
import { useNavigate } from "react-router";
import { getRelativeLuminance, rgbToHex } from "../../utils/colors";
import { HexLabel } from "../HexLabel";
import Logo from "../ui/Logo";
import { UserRound } from "lucide-react";

export default function PracticeMode() {
  const navigate = useNavigate();
  const [rgbGuess, setRgbGuess] = useState<RGBColor>([0, 0, 0]);

  const backgroundColor = `rgb(${rgbGuess.join(", ")})`;
  const textColor =
    getRelativeLuminance(rgbGuess) > LUMINANCE_THRESHOLD
      ? "#000000"
      : "#FFFFFF";

  const handleSliderChange = (index: number, newValue: number) => {
    setRgbGuess((prev) => {
      const nextGuess = [...prev] as RGBColor;
      nextGuess[index] = newValue;
      return nextGuess;
    });
  };

  return (
    <div className="flex flex-col gap-4 justify-center items-center h-screen w-screen p-4">
      <div className="flex items-center justify-between w-full">
        <Logo />
        <Button variant="primary" size="xs" aria-label="profile button">
          <UserRound className="size-4" />
        </Button>
      </div>
      <ColorSwatch color={backgroundColor} textColor={textColor}>
        <HexLabel hex={rgbToHex(rgbGuess)} />
      </ColorSwatch>
      <div className="flex flex-col gap-8 justify-center rounded-lg w-full">
        <GuessInput
          values={rgbGuess}
          channels={RGB_CHANNELS}
          onSliderChange={handleSliderChange}
        />
        <Button variant="secondary" onClick={() => navigate("/")}>
          Return
        </Button>
      </div>
    </div>
  );
}
