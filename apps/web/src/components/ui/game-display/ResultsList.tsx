import type { ResultsListProps } from "@cssguessr/shared-types";
import ScoreRow from "./ScoreRow";
import { resultRank } from "../../../utils/result-rank";

export default function ResultsList({
  roundResults,
  myPublicId,
}: ResultsListProps) {
  if (roundResults?.status !== "complete") {
    return <p className="text-white">Waiting for results...</p>;
  }

  return (
    <ol className="flex flex-col gap-4">
      {resultRank(roundResults.scores, (p) => p.total_score).map((p) => (
        <ScoreRow
          key={p.public_id}
          rank={p.rank}
          name={p.name}
          isYou={p.public_id === myPublicId}
          total={p.total_score}
          roundScore={p.score}
          guess={p.guess}
        />
      ))}
    </ol>
  );
}
