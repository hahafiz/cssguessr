import {
  ROUND_DURATION_MS,
  type RoundHeaderProps,
} from "@cssguessr/shared-types";
import RoundProgress from "../game-display/RoundProgress";
import Countdown from "../game-display/Countdown";

export default function RoundHeader({
  currentRound,
  totalRound,
  remainder = undefined,
}: RoundHeaderProps) {
  return (
    <div className="flex justify-between items-center w-full bg-neutral-900 p-2 rounded-md">
      <div className="font-semibold">
        <h3 className="text-sm text-slate-400 tracking-widest">ACTIVE MATCH</h3>
        <RoundProgress current={currentRound} total={totalRound} />
      </div>
      <div>
        {remainder !== undefined && (
          <Countdown duration={ROUND_DURATION_MS} remainder={remainder} />
        )}
      </div>
      <div className="font-semibold">
        <h3 className="text-sm text-slate-400 tracking-widest text-right">
          PTS
        </h3>
        <p className="text-md text-white font-mono">1,223</p>
      </div>
    </div>
  );
}
