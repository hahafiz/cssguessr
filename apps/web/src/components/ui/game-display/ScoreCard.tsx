import type { ScoreCardProps } from "@cssguessr/shared-types";

export function ScoreCard({ score }: ScoreCardProps) {
  return (
    <div className="flex-1 flex justify-between rounded-lg p-4 text-neutral-200 bg-linear-to-r from-primary-400/20 to-primary-400/5">
      <div className="flex gap-2 items-center">
        <h3 className="text-neutral-300 text-sm">SCORE</h3>
        <p className="text-neutral-50 text-2xl font-mono font-bold">
          +{score} PTS
        </p>
      </div>
      <span className="px-2 py-1 rounded-sm flex items-center bg-primary-500/20 text-primary-100 text-sm">
        WAY OFF // CLOSE // SPOT ON
      </span>
    </div>
  );
}
