import { Router, Request, Response } from "express";
import db from "./../database.ts";
import { parseRoomRow } from "./../database.ts";
import {
  Room,
  RoomsRow,
  CreateRoomInput,
  PlayerWithRoom,
  NAME_MAX_LENGTH,
  START_COUNTDOWN_MS,
} from "@cssguessr/shared-types";
import crypto from "crypto";
import { generateRawColorSequence } from "../utils/colors.ts";
import {
  getRoomId,
  getPlayerWithRoom,
  insertRoom,
  insertPlayer,
  renamePlayer,
  roomCapacity,
  changeRoomStatus,
  getPlayerIsHost,
} from "../utils/queries.ts";

const router = Router();
const IS_HOST = 1;
const IS_NOT_HOST = 0;

// POST /room - create new room
router.post("/", async (req: Request, res: Response): Promise<void> => {
  const { max_players }: CreateRoomInput = req.body;
  const isValidMaxPlayer =
    typeof max_players === "number" &&
    Number.isInteger(max_players) &&
    max_players >= 1 &&
    max_players <= 10;

  if (!isValidMaxPlayer) {
    res.status(400).json({ error: "Max player is invalid" });
    return;
  }

  const colorSequence = generateRawColorSequence();
  const colorJsonStr = JSON.stringify(colorSequence); // convert to json so BE can read
  const roomID = crypto.randomUUID();
  const playerID = crypto.randomUUID();
  const publicID = crypto.randomUUID();

  let newRoomRow: RoomsRow | undefined;

  try {
    db.exec("BEGIN"); // starts transaction
    insertRoom.run(roomID, colorJsonStr, max_players); // insert newly created roomID to database
    newRoomRow = getRoomId.get(roomID) as RoomsRow | undefined; // fetched the newly created room as raw data
    insertPlayer.run(playerID, publicID, roomID, IS_HOST, "Player 1");
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    res.status(500).json({ error: "Internal server error" });
    return;
  }

  if (!newRoomRow) {
    res.status(500).json({ error: "Room created but could not be retrieved" });
    return;
  }

  const room: Room = parseRoomRow(newRoomRow); // parse the raw data so FE can read
  res.json({
    ...room,
    player_id: playerID,
    public_id: publicID,
    is_host: IS_HOST,
    name: "Player 1",
  });
});

// POST /room/:id - join room
router.post("/:id", async (req: Request, res: Response): Promise<void> => {
  const { id: room_id } = req.params;
  const playerID = crypto.randomUUID();
  const publicID = crypto.randomUUID();

  if (typeof room_id !== "string") {
    res.status(400).json({ error: "ID is not a string" });
    return;
  }

  const isRoomExist = getRoomId.get(room_id) as RoomsRow | undefined;
  const maxPlayers = isRoomExist?.max_players;
  const roomStatus = isRoomExist?.status;
  const isCapacity = roomCapacity.get(room_id) as { count: number } | undefined;

  if (!isRoomExist) {
    res.status(404).json({ error: "Room ID is not found" });
    return;
  }

  let defaultName = "";

  try {
    if (roomStatus === "expired") {
      res.status(400).json({ error: "Game already finished" });
      return;
    }

    if (roomStatus !== "waiting") {
      res.status(400).json({ error: "Game already started" });
      return;
    }

    if (!isCapacity || !maxPlayers || isCapacity.count >= maxPlayers) {
      res.status(400).json({ error: "Room is full" });
      return;
    }

    defaultName = `Player ${isCapacity.count + 1}`;
    insertPlayer.run(playerID, publicID, room_id, IS_NOT_HOST, defaultName);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
    return;
  }

  const room: Room = parseRoomRow(isRoomExist);
  res.json({
    ...room,
    player_id: playerID,
    public_id: publicID,
    is_host: IS_NOT_HOST,
    name: defaultName,
  });
});

// POST /room/:id - start room
router.post(
  "/:id/start",
  async (req: Request, res: Response): Promise<void> => {
    const { player_id } = req.body;
    const { id } = req.params;

    if (typeof id !== "string") {
      res.status(400).json({ error: "ID is not a string" });
      return;
    }

    if (!player_id) {
      res.status(400).json({ error: "Invalid player ID!" });
      return;
    }

    let startedRoomRow: RoomsRow | undefined;

    try {
      const playerRoom = getPlayerWithRoom.get(id, player_id) as
        | PlayerWithRoom
        | undefined;

      if (!playerRoom) {
        res.status(400).json({ error: "Player ID not exist" });
        return;
      }

      if (playerRoom?.status === "active") {
        res.status(400).json({ error: "Game already started" });
        return;
      }

      if (playerRoom?.status === "expired") {
        res.status(400).json({ error: "Game already concluded" });
        return;
      }

      if (!playerRoom.is_host) {
        res.status(400).json({ error: "Only host can starts the game!" });
        return;
      }

      changeRoomStatus.run(
        "active",
        `+${START_COUNTDOWN_MS / 1000} seconds`,
        id,
      );
      startedRoomRow = getRoomId.get(id) as RoomsRow | undefined;
    } catch (err) {
      res.status(500).json({ error: "Internal server error" });
      return;
    }
    if (!startedRoomRow) {
      res
        .status(500)
        .json({ error: "Room created but could not be retrieved" });
      return;
    }
    const room: Room = parseRoomRow(startedRoomRow);
    res.json(room);
  },
);

// GET /room/:id - get room
router.get("/:id", async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  if (typeof id !== "string") {
    res.status(400).json({ error: "ID is not a string" });
    return;
  }

  let row;

  try {
    row = getRoomId.get(id) as RoomsRow | undefined;
    if (!row) {
      res.status(404).json({ error: "Game ID not found" });
      return;
    }
  } catch (err) {
    res.status(500).json({ error: "Error" });
    return;
  }

  const parseRow: Room = parseRoomRow(row);
  res.json(parseRow);
});

// GET /room/:id/players - player list
router.get(
  "/:id/players",
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    if (typeof id !== "string") {
      res.status(400).json({ error: "ID is not a string" });
      return;
    }

    let players;

    try {
      if (!getRoomId.get(id)) {
        res.status(404).json({ error: "Room not found" });
        return;
      }
      players = getPlayerIsHost.all(id);
    } catch (err) {
      res.status(500).json({ error: "Error" });
      return;
    }

    res.json(players);
  },
);

// PATCH /room/:id/name - rename a player (lobby only)
router.patch(
  "/:id/name",
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { player_id, name } = req.body;

    if (typeof id !== "string") {
      res.status(400).json({ error: "ID is not a string" });
      return;
    }
    if (typeof player_id !== "string" || typeof name !== "string") {
      res.status(400).json({ error: "player_id and name must be strings" });
      return;
    }

    const trimmed = name.trim();
    if (trimmed.length < 1 || trimmed.length > NAME_MAX_LENGTH) {
      res
        .status(400)
        .json({ error: `Name must be 1 to ${NAME_MAX_LENGTH} characters` });
      return;
    }

    try {
      const roomRow = getRoomId.get(id) as RoomsRow | undefined;
      if (!roomRow) {
        res.status(404).json({ error: "Room not found" });
        return;
      }
      if (roomRow.status !== "waiting") {
        res
          .status(400)
          .json({ error: "Names are locked once the game starts" });
        return;
      }

      const result = renamePlayer.run(trimmed, id, player_id);
      if (Number(result.changes) === 0) {
        res.status(404).json({ error: "Player not found in this room" });
        return;
      }

      res.json({ player_id, name: trimmed });
    } catch (err) {
      console.error("Error renaming player: ", err);
      res.status(500).json({ error: "Internal server error" });
    }
  },
);

export default router;
