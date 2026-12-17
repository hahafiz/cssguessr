export const SEQUENCE_LENGTH = 10; // how many rounds
export const ROUND_SCORE = 1000; // score limit count
export const ROUND_DURATION_MS = 10000; // 11000
export const REVEAL_DURATION_MS = 5000; // 6000
export const SUBMIT_GRACE_MS = 3000;
export const START_COUNTDOWN_MS = 5000;
export const HEX_SYMBOLS = "0123456789abcdef".split("");
export const LUMINANCE_THRESHOLD = 0.179; // for practice mode text color
export const MAX_CHANNEL = 255;
export const CHANNELS = [
  { label: "R", name: "Red", track: "from-neutral-950 to-red-500" },
  { label: "G", name: "Green", track: "from-neutral-950 to-green-500" },
  { label: "B", name: "Blue", track: "from-neutral-950 to-blue-500" },
] as const;

// tables types
export interface RoomsRow {
  id: string;
  color_sequence: string; // an array of numeric tuples
  max_players: number;
  status: "waiting" | "active" | "expired";
  started_at: string | null;
  created_at: string;
}

export interface ScoresRow {
  id: number;
  room_id: string; // matches FK to rooms.id
  player_id: string;
  round_number: number;
  score: number;
  guess: string; // JSON tuple "[255, 0, 0]"
}

export interface ScoreRowProps {
  rank: number;
  name: string;
  isYou: boolean;
  total: number;
  roundScore?: number;
  guess?: RGBColor | null; //undefined = hide the line null = never submitted
}

export interface PlayersRow {
  id: number;
  player_id: string;
  room_id: string;
  is_host: number;
  joined_at: string;
}

export type RawColor = [number, number, number]; // [hue 0-360, saturation 0-100, lightness 0-100]
export type RGBColor = [number, number, number];
export type ColorFormat = "rgb" | "hsl" | "rgba" | "hsla";

// cleaned up version for frontend/API responses
export interface Room extends Omit<RoomsRow, "color_sequence"> {
  id: string;
  color_sequence: string[];
}

export const NAME_MAX_LENGTH = 20;

export interface RoomWithPlayer extends Room {
  player_id: string;
  public_id: string;
  is_host: number;
  name: string;
}

// user input
export interface CreateRoomInput {
  max_players?: number;
}

export interface PlayerWithRoom {
  is_host: number;
  id: string;
  color_sequence: string;
  max_players: number;
  status: "waiting" | "active" | "expired";
  started_at: string | null;
  created_at: string;
}

export interface SubmitScoreResult {
  changes: number;
  lastInsertRowId: number;
  score: number;
}

export type Phase = "guessing" | "revealed" | "complete";

export interface GameOverProps {
  roomId: string;
}

export interface ResultsWaiting {
  status: "waiting";
}

export interface ResultsComplete {
  status: "complete";
  scores: { public_id: string; name: string; total_score: number }[];
}

export interface RoundResultsComplete {
  status: "complete";
  scores: {
    public_id: string;
    name: string;
    score: number; // points in this round
    total_score: number; // running total through this round
    guess: RGBColor | null; // null = never submitted
  }[];
}

export interface ResultsListProps {
  roundResults: GetRoundResult | null;
  myPublicId: string | null;
}

export type GetResultsResponse = ResultsWaiting | ResultsComplete;
export type GetRoundResult = ResultsWaiting | RoundResultsComplete;

export interface RenamePlayer {
  player_id: string;
  name: string;
}

export interface ColorChannel {
  label: string;
  min: number;
  max: number;
  color?: string;
}

export interface ColorSwatchProps {
  color: string;
  textColor?: string;
  children?: React.ReactNode;
}

export interface SliderProps {
  values: RGBColor;
  channels: ColorChannel[];
  onSliderChange: (index: number, value: number) => void;
}

export const RGB_CHANNELS: ColorChannel[] = [
  { label: "R", min: 0, max: 255, color: "#ef4444" },
  { label: "G", min: 0, max: 255, color: "#22c55e" },
  { label: "B", min: 0, max: 255, color: "#3b82f6" },
];

export interface PlayerListItem {
  public_id: string;
  name: string;
  is_host: number;
}

export interface GuessRoundProps {
  backgroundColor: string;
  roomId: string;
  playerId: string;
  currentRound: number;
  alreadySubmitted: boolean;
  forceSubmit?: boolean;
  onSubmitted: (score: number, guess: RGBColor) => void;
}

export interface PhaseRevealedProps {
  backgroundColor: string;
  userGuess: RGBColor;
  remainder?: number;
}

export interface SwatchCardProps {
  title: string;
  color: string;
  css?: string;
}

export interface RoundProgressProps {
  current: number;
  total: number;
}

export interface CountdownProps {
  duration: number;
  remainder?: number;
}

export interface StoredPlayer {
  playerId: string; // secret, only sent in requests
  publicId: string; // safe to show and compare
}

export type HexDigitProps = {
  char: string; // one hex character, "0" to "f"
  position: number; // 0 to 5, used only for the stagger
};

export interface RoundHeaderProps {
  currentRound: number;
  totalRound: number;
  remainder?: number;
  phase: Phase;
  points?: number | null;
}

export interface PlayerTotal {
  total_score: number;
}

export interface ScoreCardProps {
  score: number;
}

export interface ScoreTier {
  min: number;
  label: string;
  gradient: string;
  border: string;
  labelText: string;
}

export const SCORE_TIERS: ScoreTier[] = [
  {
    min: 0.9,
    label: "Spot on",
    gradient: "from-amber-400/20 to-amber-400/5",
    border: "border-amber-300/40",
    labelText: "text-amber-300",
  },
  {
    min: 0.75,
    label: "Quite close",
    gradient: "from-primary-400/20 to-primary-400/5",
    border: "border-primary-300/40",
    labelText: "text-primary-300",
  },
  {
    min: 0.5,
    label: "Not bad",
    gradient: "from-sky-400/20 to-sky-400/5",
    border: "border-sky-300/90",
    labelText: "text-sky-300",
  },
  {
    min: 0.25,
    label: "Off the mark",
    gradient: "from-indigo-400/20 to-indigo-400/5",
    border: "border-indigo-300/90",
    labelText: "text-indigo-300",
  },
  {
    min: 0,
    label: "Way off",
    gradient: "from-slate-400/20 to-slate-400/5",
    border: "border-slate-300/30",
    labelText: "text-slate-300",
  },
];

export interface ChannelRowProps {
  label: string;
  name: string;
  track: string;
  target: number;
  guess: number;
}

export interface ChannelAccuracyProps {
  target: RGBColor;
  guess: RGBColor;
}

export interface SwatchStageProps {
  phase: Phase;
  backgroundColor: string;
  userGuess: RGBColor;
  remainder?: number;
}
