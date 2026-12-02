import { useEffect, useRef, useState } from "react";
import { getPlayerTotal, getRoom, getRoundResults } from "../../api/rooms";
import {
  type RGBColor,
  type Phase,
  type Room,
  ROUND_DURATION_MS,
  REVEAL_DURATION_MS,
  type GetRoundResult,
} from "@cssguessr/shared-types";
import GameOver from "./GameOver";
import { useNavigate, useParams } from "react-router";
import { getStoredPlayerId, getStoredPublicId } from "../../api/playerId";
import GuessRound from "../ui/game-display/GuessRound";
import PhaseRevealed from "../ui/game-display/PhaseRevealed";
import ResultsList from "../ResultsList";
import { Button } from "../ui/button/Button";
import RoomError from "../RoomError";
import RoundHeader from "../ui/layout/RoundHeader";

export default function MultiplayerGameplay() {
  const [room, setRoom] = useState<Room | null>(null);
  const [now, setNow] = useState<number>(Date.now);
  const [score, setScore] = useState<number>(0);
  const [rgbGuess, setRgbGuess] = useState<RGBColor>([0, 0, 0]);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [roundResults, setRoundResults] = useState<GetRoundResult | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [totalScore, setTotalScore] = useState<number | null>(null);

  const { roomId } = useParams();
  const playerId = roomId ? getStoredPlayerId(roomId) : null;
  const myPublicId = roomId ? getStoredPublicId(roomId) : null;
  const navigate = useNavigate();

  useEffect(() => {
    if (!roomId) return;
    let cancelled = false;

    const fetchRoom = async () => {
      try {
        const newRoom = await getRoom(roomId);
        if (!cancelled) setRoom(newRoom);
      } catch (err) {
        console.error("Failed to load room: ", err);
        if (!cancelled) setLoadError("Room not found");
      }
    };

    fetchRoom();
    return () => {
      cancelled = true;
    };
  }, [roomId]);

  // tick every second
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const startedAt = room?.started_at
    ? new Date(room.started_at.replace(" ", "T") + "Z").getTime()
    : null;

  const totalRoundDuration = ROUND_DURATION_MS + REVEAL_DURATION_MS;

  let phase: Phase = "guessing";
  let currentRound = 1;
  let elapsed: number;
  let remainder: number | undefined;
  let roundCountdown: number | undefined;
  let forceSubmit: boolean = false;

  if (startedAt !== null) {
    elapsed = now - startedAt;
    remainder = elapsed % totalRoundDuration;
    phase = remainder < ROUND_DURATION_MS ? "guessing" : "revealed";
    currentRound = Math.floor(elapsed / totalRoundDuration) + 1;
    roundCountdown = Math.floor((ROUND_DURATION_MS - 500 - remainder) / 1000);
    forceSubmit = roundCountdown <= 0;
  }

  // reset to guessing after revealed
  const prevPhaseRef = useRef(phase);
  useEffect(() => {
    if (phase === "guessing" && prevPhaseRef.current !== "guessing") {
      setRgbGuess([0, 0, 0]);
      setSubmitted(false);
      setRoundResults(null);
    }
    prevPhaseRef.current = phase;
  }, [phase]);

  // fetch result for each rounds
  useEffect(() => {
    if (phase !== "revealed" || !roomId) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    const fetchRoundResults = async () => {
      try {
        const result = await getRoundResults(roomId, currentRound);
        if (cancelled) return;
        setRoundResults(result);
        if (result.status === "waiting") {
          timer = setTimeout(fetchRoundResults, 1000);
        }
      } catch (err) {
        console.error("Failed to fetch round results: ", err);
        if (!cancelled) timer = setTimeout(fetchRoundResults, 2000);
      }
    };
    fetchRoundResults();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [phase, roomId, currentRound]);

  // fetch getplayertotal score initial load, refresh
  useEffect(() => {
    if (!roomId || !myPublicId) return;
    let cancelled = false;

    getPlayerTotal(roomId, myPublicId)
      .then(({ total_score }) => {
        if (!cancelled) setTotalScore(total_score);
      })
      .catch((err) => console.error("Failed to fetch total score: ", err));

    return () => {
      cancelled = true;
    };
  }, [roomId, myPublicId]);

  // get playertotalscore after each submit
  const refreshTotal = async () => {
    if (!roomId || !myPublicId) return;

    try {
      const { total_score } = await getPlayerTotal(roomId, myPublicId);
      setTotalScore(total_score);
    } catch (err) {
      console.error("Failed to fetch total score: ", err);
    }
  };

  if (loadError) {
    return <RoomError message={loadError} />;
  }

  if (room === null) {
    return <p>Loading room..</p>;
  }

  if (!myPublicId || !playerId) {
    return (
      <p className="text-white">Could not find player identity for this room</p>
    );
  }

  if (!room.started_at) {
    return (
      <div className="flex flex-col gap-4 items-center">
        <p className="text-white">This game hasn't started yet</p>
        <Button
          variant="primary"
          onClick={() => navigate(`/duel/lobby/${room.id}`)}
        >
          Go to lobby
        </Button>
      </div>
    );
  }

  if (currentRound > room.color_sequence.length) {
    return <GameOver roomId={room.id} />;
  }

  const backgroundColor = room.color_sequence[currentRound - 1]; // need - 1 here because db round_number is 1-indexed
  const isLastRound = currentRound === room.color_sequence.length;

  return (
    <div className="flex flex-col gap-8 items-center justify-center w-full p-4">
      <RoundHeader
        currentRound={currentRound}
        totalRound={room.color_sequence.length}
        remainder={remainder}
        points={totalScore}
      />

      {phase === "guessing" ? (
        <GuessRound
          backgroundColor={backgroundColor}
          roomId={room.id}
          playerId={playerId}
          currentRound={currentRound}
          alreadySubmitted={submitted}
          forceSubmit={forceSubmit}
          remainder={remainder}
          onSubmitted={(newScore, guess) => {
            setScore(newScore);
            setRgbGuess(guess);
            setSubmitted(true);
            refreshTotal();
          }}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <PhaseRevealed
            backgroundColor={backgroundColor}
            userGuess={rgbGuess.join(", ")}
            remainder={remainder}
          />
          <h2 className="text-center font-bold text-white">
            {isLastRound
              ? "Final standings"
              : `Standings after round ${currentRound}`}
          </h2>
          <ResultsList roundResults={roundResults} myPublicId={myPublicId} />
        </div>
      )}
    </div>
  );
}
