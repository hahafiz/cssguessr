import { Router, Request, Response } from "express";
import {
  hasGameEnded,
  hasRoundEnded,
  isGameComplete,
  isRoundComplete,
} from "../utils/completion.ts";
import {
  RawColor,
  RGBColor,
  RoomsRow,
  SEQUENCE_LENGTH,
  SUBMIT_GRACE_MS,
} from "@cssguessr/shared-types";
import {
  getRoomId,
  insertQuery,
  getPlayerScore,
  getPlayerFinalScore,
  getExistingScore,
  getPlayerRow,
  expireRoom,
  getPlayerTotal,
} from "../utils/queries.ts";
import { calculateScore, hslToRgb } from "../utils/colors.ts";

const router = Router();

// POST /room/:id/score - submit score
router.post(
  "/:id/score",
  async (req: Request, res: Response): Promise<void> => {
    const { id: room_id } = req.params;
    const { player_id, round_number, guessed_r, guessed_g, guessed_b } =
      req.body;

    if (typeof room_id !== "string") {
      res.status(400).json({ error: "ID is not a string" });
      return;
    }

    if (
      typeof player_id !== "string" ||
      !player_id ||
      typeof round_number !== "number" ||
      typeof guessed_r !== "number" ||
      typeof guessed_g !== "number" ||
      typeof guessed_b !== "number"
    ) {
      res.status(400).json({
        error:
          "Missing or invalid field. player_id (string), round_number (number), guessed_r/g/b (number)",
      });
      return;
    }

    const roomRow = await getRoomId.bind(room_id).first<RoomsRow>();
    if (!roomRow) {
      res.status(404).json({ error: "Room not found" });
      return;
    }

    // the player must belong to this room
    if (!(await getPlayerRow.bind(room_id, player_id).first())) {
      res.status(403).json({ error: "Player is not in this room" });
      return;
    }

    // solo rooms (max_players === 1) never get a started_at, so they are exempt
    if (roomRow.max_players > 1 && !roomRow.started_at) {
      res.status(400).json({ error: "Game has not started yet" });
      return;
    }

    const colorSequence: RawColor[] = JSON.parse(roomRow.color_sequence);
    const actualHsl = colorSequence[round_number - 1];
    if (!actualHsl) {
      res.status(400).json({ error: "Invalid round number" });
      return;
    }

    if (
      hasRoundEnded(
        roomRow.started_at,
        round_number,
        Date.now() - SUBMIT_GRACE_MS,
      )
    ) {
      res.status(400).json({ error: "This round is closed" });
      return;
    }

    const channels = [guessed_r, guessed_g, guessed_b];
    if (!channels.every((c) => Number.isInteger(c) && c >= 0 && c <= 255)) {
      res
        .status(400)
        .json({ error: "guessed_r/g/b must be integers from 0 to 255" });
      return;
    }

    const actualRgb = hslToRgb(actualHsl);
    const guessRgb: RGBColor = [guessed_r, guessed_g, guessed_b];
    const score = calculateScore(actualRgb, guessRgb);

    try {
      const { meta } = await insertQuery
        .bind(room_id, player_id, round_number, score, JSON.stringify(guessRgb))
        .run();
      const result = {
        changes: meta.changes,
        lastInsertRowId: meta.last_row_id,
      };

      if (meta.changes === 0) {
        const existing = await getExistingScore
          .bind(room_id, player_id, round_number)
          .first<{ score: number }>();

        res.status(200).json({ ...result, score: existing?.score ?? score });
        return;
      }
      res.status(201).json({ ...result, score });
    } catch (err) {
      if (
        err instanceof Error &&
        err.message.includes("FOREIGN KEY constraint failed")
      ) {
        res.status(404).json({ error: "Room not found" });
        return;
      }

      console.error("Error submitting score: ", err);
      res.status(500).json({ error: "Internal server error" });
    }
  },
);

// GET /room/:id/results - final results
router.get(
  "/:id/results",
  async (req: Request, res: Response): Promise<void> => {
    const { id: room_id } = req.params;

    if (typeof room_id !== "string") {
      res.status(400).json({ error: "ID is not a string" });
      return;
    }

    const room = await getRoomId.bind(room_id).first<RoomsRow>();
    if (!room) {
      res.status(404).json({ error: "Room ID is not found" });
      return;
    }

    try {
      if (!(await isGameComplete(room_id)) && !hasGameEnded(room.started_at)) {
        res.status(200).json({ status: "waiting" });
        return;
      }

      await expireRoom.bind(room_id).run();
      const { results } = await getPlayerFinalScore.bind(room_id).all();
      res.json({ status: "complete", scores: results });
    } catch (err) {
      console.error("Error fetching results: ", err);
      res.status(500).json({ error: "Internal server error" });
    }
  },
);

// GET /room/:id/results/:round - per-round result
router.get(
  "/:id/results/:round",
  async (req: Request, res: Response): Promise<void> => {
    const { id: room_id, round: raw_round_number } = req.params;

    if (typeof room_id !== "string") {
      res.status(400).json({ error: "ID is not a string" });
      return;
    }

    const round_number = Number(raw_round_number);
    if (
      !Number.isInteger(round_number) ||
      round_number < 1 ||
      round_number > SEQUENCE_LENGTH
    ) {
      res
        .status(400)
        .json({ error: `Round number must be 1 to ${SEQUENCE_LENGTH}` });
      return;
    }

    const room = await getRoomId.bind(room_id).first<RoomsRow>();
    if (!room) {
      res.status(404).json({ error: "Room ID is not found" });
      return;
    }

    try {
      if (
        !(await isRoundComplete(room_id, round_number)) &&
        !hasRoundEnded(room.started_at, round_number)
      ) {
        res.status(200).json({ status: "waiting" });
        return;
      }

      const { results } = await getPlayerScore
        .bind(round_number, round_number, round_number, room_id)
        .all<{ guess: string | null }>();

      const scores = results.map((row) => ({
        ...row,
        guess: row.guess ? JSON.parse(row.guess) : null,
      }));
      res.json({ status: "complete", scores });
    } catch (err) {
      console.error("Error fetching round results: ", err);
      res.status(500).json({ error: "Internal server error" });
    }
  },
);

// GET /room/:id/players/:publicId/total - running total for one player
router.get(
  "/:id/players/:publicId/total",
  async (req: Request, res: Response): Promise<void> => {
    const { id: room_id, publicId } = req.params;

    if (typeof room_id !== "string" || typeof publicId !== "string") {
      res.status(400).json({ error: "Invalid id" });
      return;
    }

    try {
      const row = await getPlayerTotal
        .bind(room_id, publicId)
        .first<{ total_score: number }>();

      if (!row) {
        res.status(404).json({ error: "Player not found in this room" });
        return;
      }

      res.json({ total_score: row.total_score });
    } catch (err) {
      console.error("Error fetching player total: ", err);
      res.status(500).json({ error: "Internal server error" });
    }
  },
);

export default router;
