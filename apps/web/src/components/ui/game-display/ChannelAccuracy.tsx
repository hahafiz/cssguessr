import {
  CHANNELS,
  MAX_CHANNEL,
  type ChannelAccuracyProps,
  type ChannelRowProps,
} from "@cssguessr/shared-types";

const toPercent = (value: number) => (value / MAX_CHANNEL) * 100;

function ChannelRow({ label, name, track, target, guess }: ChannelRowProps) {
  const delta = guess - target;
  const sign = delta > 0 ? "+" : "-";
  const deltaText = delta === 0 ? "0" : `${sign}${Math.abs(delta)}`;
  const spoken =
    delta === 0
      ? "exact match"
      : `${Math.abs(delta)} too ${delta > 0 ? "high" : "low"}`;

  return (
    <li className="flex items-center gap-3">
      <span className="sr-only">
        {name}: target {target}, your guess {guess}, {spoken};
      </span>
      <span
        aria-hidden="true"
        className="w-4 font-mono text-sm font-bold text-neutral-300"
      >
        {label}
      </span>
      <div aria-hidden="true" className="relative mx-2 h-5 flex-1">
        {/* TRACK */}
        <div
          className={`absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-linear-to-r ring-1 ring-white/15 ${track}`}
        />
        {/* GAP */}
        <div
          className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-white/70"
          style={{
            left: `${toPercent(Math.min(target, guess))}%`,
            width: `${toPercent(Math.abs(delta))}%`,
          }}
        />
        {/* TARGET */}
        <span
          className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-primary-400 ring-2 ring-neutral-950"
          style={{ left: `${toPercent(target)}%` }}
        />
        {/* GUESS */}
        <span
          className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-2 ring-neutral-950"
          style={{ left: `${toPercent(guess)}%` }}
        />
      </div>
      <span
        aria-hidden="true"
        className="w-12 text-right font-mono text-sm tabular-nums text-neutral-50"
      >
        {deltaText}
      </span>
    </li>
  );
}
export function ChannelAccuracy({ target, guess }: ChannelAccuracyProps) {
  return (
    <section
      aria-label="Accuracy per color channel"
      className="rounded-lg border border-white/10 bg-neutral-900/60 p-4"
    >
      <div
        aria-hidden="true"
        className="flex items-center justify-between text-xs uppercase tracking-wider text-neutral-300"
      >
        <span className="font-medium">Channel accuracy</span>
        <span className="flex items-center gap-3 normal-case tracking-normal">
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded-full border-2 border-white bg-primary-400" />
            Target
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-white" />
            Guess
          </span>
        </span>
      </div>
      <ul className="mt-3 flex flex-col gap-3">
        {CHANNELS.map((channel, i) => (
          <ChannelRow
            key={channel.label}
            {...channel}
            target={target[i]}
            guess={guess[i]}
          />
        ))}
      </ul>
    </section>
  );
}
