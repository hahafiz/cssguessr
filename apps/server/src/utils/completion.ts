// TO CHECK IF THE ROUND OR GAME IS COMPLETED BY ALL PLAYERS

import {
  SEQUENCE_LENGTH,
  ROUND_DURATION_MS,
  REVEAL_DURATION_MS,
} from "@cssguessr/shared-types";
import { scoreCountQuery, playerCountQuery } from "./queries.ts";

const ROUND_CYCLE_MS = ROUND_DURATION_MS + REVEAL_DURATION_MS;

function toMs(startedAt: string | null): number | null {
  return startedAt
    ? new Date(startedAt.replace(" ", "T") + "Z").getTime()
    : null;
}

// guessing window of this round has closed
export function hasRoundEnded(
  startedAt: string | null,
  round: number,
  now = Date.now(),
): boolean {
  const start = toMs(startedAt);
  if (start === null) return false;
  return now >= start + (round - 1) * ROUND_CYCLE_MS + ROUND_DURATION_MS;
}

export function hasGameEnded(
  startedAt: string | null,
  now = Date.now(),
): boolean {
  const start = toMs(startedAt);
  if (start === null) return false;
  return now >= start + SEQUENCE_LENGTH * ROUND_CYCLE_MS;
}

export async function getSubmittedPlayerCount(
  room_id: string,
  round_number: number | null = null,
): Promise<number> {
  const result = await scoreCountQuery
    .bind(room_id, round_number, round_number)
    .first<{ player_count: number }>();

  return result?.player_count ?? 0;
}

export async function getPlayerCount(room_id: string): Promise<number> {
  const result = await playerCountQuery
    .bind(room_id)
    .first<{ count: number }>();

  return result?.count ?? 0;
}

export async function isRoundComplete(
  room_id: string,
  round_number: number | null = null,
): Promise<boolean> {
  const submitted = await getSubmittedPlayerCount(room_id, round_number);
  const totalPlayers = await getPlayerCount(room_id);

  return totalPlayers > 0 && submitted === totalPlayers;
}

export function isGameComplete(room_id: string): Promise<boolean> {
  return isRoundComplete(room_id, SEQUENCE_LENGTH);
}
