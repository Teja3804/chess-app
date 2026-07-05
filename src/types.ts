export type GameMode = 'computer' | 'local';
export type PlayerColor = 'w' | 'b';
export type Difficulty = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert';
export type TimeControl = 'none' | '3' | '5' | '10' | '15';

export interface DifficultyConfig {
  key: Difficulty;
  label: string;
  description: string;
  skillLevel: number;
  limitStrength: boolean;
  elo?: number;
  moveTimeMs: number;
}

export interface MoveRecord {
  ply: number;
  color: PlayerColor;
  san: string;
  uci: string;
  fenBefore: string;
  fenAfter: string;
  captured?: string;
}

export type MoveClass =
  | 'best'
  | 'excellent'
  | 'good'
  | 'inaccuracy'
  | 'mistake'
  | 'blunder'
  | 'forced';

export interface MoveAnalysis extends MoveRecord {
  evalBeforeCp: number;
  evalAfterCp: number;
  cpLoss: number;
  classification: MoveClass;
  bestMoveUci: string;
  bestMoveSan: string;
  bestLineSan: string[];
  refutationSan?: string;
  mateBefore?: number;
  mateAfter?: number;
  wasBestMove: boolean;
}

export interface GameSummary {
  moves: MoveAnalysis[];
  accuracy: { w: number; b: number };
  counts: {
    w: Record<MoveClass, number>;
    b: Record<MoveClass, number>;
  };
}

export interface EvalResult {
  cp: number;
  mate?: number;
  bestMoveUci?: string;
  pvUci: string[];
  depth: number;
}

export type GameResultReason =
  | 'checkmate'
  | 'stalemate'
  | 'insufficient'
  | 'repetition'
  | 'fifty-move'
  | 'resignation'
  | 'draw-agreed'
  | 'timeout'
  | null;

export interface GameResult {
  over: boolean;
  winner: PlayerColor | 'draw' | null;
  reason: GameResultReason;
}
