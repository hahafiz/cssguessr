import type { ScoreRowProps } from "@cssguessr/shared-types";
import { formatGuess } from "../../../utils/colors";

export default function ScoreRow({
  rank,
  name,
  isYou,
  total,
  roundScore,
  guess,
}: ScoreRowProps) {
  const isFirst = rank === 1;

  return (
    <li className="">
      <div className="w-full relative group inline-block">
        {/* glow layer */}
        {isFirst && (
          <div className="absolute -inset-1 bg-linear-to-r from-primary-400 to-primary-800 rounded-lg blur opacity-20 group-hover:opacity-40 transition duration-200"></div>
        )}

        {/* element */}
        <div className="relative overflow-hidden flex items-center gap-4 rounded-lg p-4 text-white bg-neutral-700">
          {/* strip + fade */}
          <span
            aria-hidden="true"
            className={`absolute inset-y-0 left-0 ${isFirst ? "text-primary-400" : "text-neutral-400"}`}
          >
            <span className="absolute inset-y-0 left-0 w-1 bg-current" />
            {isFirst && (
              <span className="absolute inset-y-0 left-1 w-40 bg-linear-to-r from-current/10 to-transparent" />
            )}
          </span>
          <span className="font-bold text-primary-500 tabular-nums">
            #{rank}
          </span>
          <div className="flex-1 flex justify-between items-center">
            <div className="flex flex-col gap-0.5">
              <div className="flex gap-1 items-center text-md">
                {name}
                {isYou && (
                  <strong className="ml-1 px-1 py-0.5 rounded-sm bg-primary-500 text-primary-800 text-xs">
                    YOU
                  </strong>
                )}
              </div>
              {guess !== undefined && (
                <div className="flex items-center gap-2 text-sm text-neutral-400">
                  {guess && (
                    <span
                      aria-hidden="true"
                      className="size-4 rounded-sm border border-white/20"
                      style={{ backgroundColor: `rgb(${guess.join(", ")})` }}
                    />
                  )}
                  <span className="tabular nums">
                    {guess ? formatGuess(guess) : "No guess"}
                  </span>
                </div>
              )}
            </div>
            <p className="tabular-nums">
              {roundScore !== undefined && (
                <span className="pr-2 font-semibold text-green-400">
                  [+{roundScore}]
                </span>
              )}
              {total} <span className="text-xs text-neutral-400">PTS</span>
            </p>
          </div>
        </div>
      </div>
    </li>
  );
}
