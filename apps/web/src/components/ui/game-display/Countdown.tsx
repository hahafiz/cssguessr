import type { CountdownProps } from "@cssguessr/shared-types";
import { Timer } from "lucide-react";

export default function Countdown({ duration, remainder }: CountdownProps) {
  if (remainder === undefined) return null;
  const getSecondsLeft = (d: number) => Math.floor((d - remainder) / 1000);

  return (
    <div className="flex items-center gap-1 bg-neutral-800 p-2 rounded-full text-danger">
      <Timer size={16} />
      <p className="font-mono text-md">{getSecondsLeft(duration)}s</p>;
    </div>
  );
}
