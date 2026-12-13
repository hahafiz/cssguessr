import {
  ROUND_SCORE,
  SCORE_TIERS,
  type ScoreTier,
} from "@cssguessr/shared-types";

export function getScoreTier(score: number): ScoreTier {
  const ratio = score / ROUND_SCORE;

  return SCORE_TIERS.find((tier) => ratio >= tier.min) ?? SCORE_TIERS.at(-1)!;
}
