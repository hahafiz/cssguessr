import { ROUND_SCORE, type ScoreCardProps } from "@cssguessr/shared-types";
import { getScoreTier } from "../../../utils/score-tiers";

export function ScoreCard({ score }: ScoreCardProps) {
  const tier = getScoreTier(score);

  return (
    <div
      role="status"
      className={`flex items-center justify-between gap-3 rounded-lg border p-4 bg-linear-to-r ${tier.gradient} ${tier.border}`}
    >
      {/* for screen reader only. hidden */}
      <span className="sr-only">
        Round score {score} out of {ROUND_SCORE}. {tier.label}.
      </span>
      <div aria-hidden="true" className="flex flex-col">
        <span className="text-xs font-medium uppercase tracking-wider text-neutral-300">
          Round score
        </span>
        <p className="font-mono tabular-nums text-neutral-50">
          <span className="text-4xl font-bold">+{score}</span>
          <span className="ml-1 text-sm text-neutral-300">/ {ROUND_SCORE}</span>
        </p>
      </div>
      <span
        aria-hidden="true"
        className={`rounded-sm bg-neutral-950/40 px-2.5 py-1 text-sm font-semibold ${tier.labelText}`}
      >
        {tier.label}
      </span>
    </div>
  );
}
