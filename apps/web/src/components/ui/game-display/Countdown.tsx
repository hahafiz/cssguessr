import type { CountdownProps } from "@cssguessr/shared-types";
import { Timer } from "lucide-react";

export default function Countdown({ duration, remainder }: CountdownProps) {
  if (remainder === undefined) return null;
  const msLeft = Math.max(0, duration - remainder);
  const secondsLeft = (Math.floor(msLeft / 100) / 10).toFixed(1);

  return (
    <div className="flex items-center gap-1 bg-neutral-950 p-2 rounded-full text-red-300">
      <Timer size={16} />
      <p className=" min-w-[4ch] text-right font-mono tabular-nums text-md">
        {secondsLeft}s
      </p>
    </div>
  );
}
