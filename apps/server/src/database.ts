import { env } from "cloudflare:workers";
import type { RawColor, Room, RoomsRow } from "@cssguessr/shared-types";
import { formatColorSequence } from "./utils/colors.ts";

const db = {
  prepare: (sql: string) => ({
    bind: (...values: unknown[]) => env.DB.prepare(sql).bind(...values),
  }),
  batch: <T = unknown>(statements: D1PreparedStatement[]) =>
    env.DB.batch<T>(statements),
};

export function parseRoomRow(room: RoomsRow): Room {
  const parseColor: RawColor[] = JSON.parse(room.color_sequence);
  const formattedColor = formatColorSequence(parseColor, "rgb");
  return { ...room, color_sequence: formattedColor };
}

export default db;
