import { useEffect, useState } from "react";
import { getPlayerTotal, getRoom } from "../../api/rooms";
import { type RGBColor, type Phase, type Room } from "@cssguessr/shared-types";
import { Button } from "../ui/button/Button";
import GameOver from "./GameOver";
import { useParams } from "react-router";
import { getStoredPlayerId, getStoredPublicId } from "../../api/playerId";
import GuessRound from "../ui/game-display/GuessRound";
import PhaseRevealed from "../ui/game-display/PhaseRevealed";
import RoomError from "../RoomError";
import RoundHeader from "../ui/layout/RoundHeader";
import { ScoreCard } from "../ui/game-display/ScoreCard";
import { ChannelAccuracy } from "../ui/game-display/ChannelAccuracy";
import { rgbStringToRgb } from "../../utils/colors";
import SwatchStage from "../ui/game-display/SwatchStage";

export default function SoloGameplay() {
  const [room, setRoom] = useState<Room | null>(null);
  const [currentRound, setCurrentRound] = useState<number>(1);
  const [rgbGuess, setRgbGuess] = useState<RGBColor>([0, 0, 0]);
  const [score, setScore] = useState<number>(0);
  const [phase, setPhase] = useState<Phase>("guessing");
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [totalScore, setTotalScore] = useState<number | null>(null);

  const { roomId } = useParams();
  const playerId = roomId ? getStoredPlayerId(roomId) : null;
  const myPublicId = roomId ? getStoredPublicId(roomId) : null;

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

  if (!playerId) {
    return (
      <p className="text-white">Could not find player identity for this room</p>
    );
  }

  const backgroundColor = room.color_sequence[currentRound - 1]; // need - 1 here because db round_number is 1-indexed

  const onNextRound = () => {
    setCurrentRound(currentRound + 1);
    setPhase("guessing");
    setRgbGuess([0, 0, 0]);
    setSubmitted(false);
  };

  const onContinue = () => {
    setPhase("complete");
  };

  if (phase === "complete") {
    return <GameOver roomId={room.id} />;
  }

  return (
    <div className="flex flex-col gap-4 items-center justify-center w-full h-screen p-4">
      <RoundHeader
        currentRound={currentRound}
        totalRound={room.color_sequence.length}
        phase={phase}
        points={totalScore}
      />
      <SwatchStage
        phase={phase}
        backgroundColor={backgroundColor}
        userGuess={rgbGuess}
      />
      {phase === "guessing" ? (
        <GuessRound
          backgroundColor={backgroundColor}
          roomId={room.id}
          playerId={playerId}
          currentRound={currentRound}
          alreadySubmitted={submitted}
          onSubmitted={(newScore, guess) => {
            setScore(newScore);
            setPhase("revealed");
            setRgbGuess(guess);
            setSubmitted(true);
            refreshTotal();
          }}
        />
      ) : (
        <div className="w-full flex flex-col items-center justify-center">
          {/* <PhaseRevealed
            backgroundColor={backgroundColor}
            userGuess={rgbGuess}
          /> */}
          <div className="flex flex-col w-full gap-4 justify-center rounded-lg mt-4">
            <ChannelAccuracy
              target={rgbStringToRgb(backgroundColor)}
              guess={rgbGuess}
            />
            <ScoreCard score={score} />
            {currentRound < room.color_sequence.length ? (
              <Button variant="primary" size="xl" onClick={onNextRound}>
                Next Round
              </Button>
            ) : (
              <Button variant="primary" onClick={onContinue}>
                Continue
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
