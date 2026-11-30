import type { RoundProgressProps } from "@cssguessr/shared-types";

export default function RoundProgress({ current, total }: RoundProgressProps) {
  return (
    <p className="text-md text-white font-mono">
      ROUND {current} / {total}
    </p>
  );
}
