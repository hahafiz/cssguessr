import { Button } from "../ui/button/Button";
import {
  UserRound,
  PaintBucket,
  Palette,
  Component,
  type LucideIcon,
} from "lucide-react";
import Logo from "../ui/Logo";
import ModeCard from "../ui/button/ModeCard";

export interface MenuOptionsConfig {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
}

export default function MainMenu() {
  const MenuOptions: MenuOptionsConfig[] = [
    {
      id: "singleplayer",
      label: "Singleplayer",
      path: "/setup?mode=solo",
      icon: PaintBucket,
    },
    {
      id: "party",
      label: "Create Party",
      path: "/setup?mode=party",
      icon: Component,
    },
    { id: "practice", label: "Practice", path: "/practice", icon: Palette },
  ];

  return (
    <div className="flex flex-col gap-4 p-4 w-screen">
      <div className="flex items-center justify-between">
        <Logo />
        <Button variant="primary" size="xs" aria-label="profile button">
          <UserRound className="size-4" />
        </Button>
      </div>
      {MenuOptions.map((c) => (
        <ModeCard
          key={c.id}
          id={c.id}
          label={c.label}
          path={c.path}
          icon={c.icon}
        />
      ))}
      <div>
        <h2>How to play</h2>
        <p>See a color. Guess its values. Score points</p>
        <ol>
          <li>1. Look at the color on screen</li>
          <li>2. Guess what it's made of</li>
          <li>3. Submit to see how close you were</li>
        </ol>
        <p>
          A game has <strong>10 rounds</strong>, worth up to{" "}
          <strong>1,000 points</strong> each. The closer your guess, the higher
          your score.
        </p>
        <h3>Playing with friends ?</h3>
        <p>
          You get <strong>10 seconds</strong> to guess each round. When time
          runs out, whatever is on your sliders gets submitted.
        </p>
      </div>
      <div>
        <h2>How to guess</h2>
        <p>
          Every color on screen is a mix of <strong>Red, Green and Blue</strong>{" "}
          light, each from 0 to 255.
        </p>
        <ul>
          <li>All at 0 → Black</li>
          <li>All at 255 → White</li>
          <li>All equal → Grey</li>
          <li>255, 128, 0 → Orange</li>
        </ul>
        <p>
          <strong>Tip:</strong> Find the strongest color first, then adjust the
          other two.
        </p>

        <h2>Hex code</h2>
        <p>
          Hex is RGB written in a shorter way: <strong>#RRGGBB</strong>. Each
          pair goes from <strong>00</strong> (none) to <strong>FF</strong>{" "}
          (full), using <strong>0-9</strong> then <strong>A-F</strong>
        </p>
        <ul>
          <li>#000000 → Black</li>
          <li>#FFFFFF → White</li>
          <li>#FF8000 → Orange</li>
        </ul>
        <p>
          <strong>Tip:</strong> The first character of each pair matters most.{" "}
          <strong>80</strong> is about half
        </p>

        <h2>HSL (Hue, Saturation, Lightness)</h2>
        <p>HSL describes a color the way you'd say it out loud.</p>
        <ul>
          <li>
            <strong>Hue (0-360)</strong>: which color. 0 is red, 120 is green,
            240 is blue
          </li>
          <li>
            <strong>Saturation (0-100%)</strong>: how vivid. 0% is grey
          </li>
          <li>
            <strong>Lightness (0-100%)</strong>: how bright. 0% is black, 100%
            is white
          </li>
          <li>
            <strong>30, 100%, 50%</strong> → Orange
          </li>
        </ul>
        <p>
          <strong>Tip:</strong> Pick the hue first, then lightness, then
          saturation
        </p>
      </div>
    </div>
  );
}
