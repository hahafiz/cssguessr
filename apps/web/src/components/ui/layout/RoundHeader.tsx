import {
  REVEAL_DURATION_MS,
  ROUND_DURATION_MS,
  type RoundHeaderProps,
} from "@cssguessr/shared-types";
import RoundProgress from "../game-display/RoundProgress";
import Countdown from "../game-display/Countdown";

export default function RoundHeader({
  currentRound,
  totalRound,
  remainder,
  phase,
  points,
}: RoundHeaderProps) {
  // countdown ends when current phase ends
  const phaseEnd =
    phase === "guessing"
      ? ROUND_DURATION_MS
      : ROUND_DURATION_MS + REVEAL_DURATION_MS;

  return (
    <div className="flex justify-between items-center w-full bg-neutral-900 p-2 rounded-md">
      <div className="font-semibold flex-1">
        <h3 className="text-xs text-slate-400 tracking-widest">ACTIVE MATCH</h3>
        <RoundProgress current={currentRound} total={totalRound} />
      </div>
      <div>
        {remainder !== undefined && (
          <Countdown duration={phaseEnd} remainder={remainder} />
        )}
      </div>
      <div className="font-semibold flex-1">
        <h3 className="text-xs text-slate-400 tracking-widest text-right">
          PTS
        </h3>
        <p className="text-md text-primary-400 font-mono text-right">
          {points != null ? points?.toLocaleString() : "-"}
        </p>
      </div>
    </div>
  );
}
