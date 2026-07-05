import type { GameResult } from '../../types';

const REASON_LABEL: Record<string, string> = {
  checkmate: 'Checkmate',
  stalemate: 'Stalemate',
  insufficient: 'Draw — insufficient material',
  repetition: 'Draw — threefold repetition',
  'fifty-move': 'Draw — fifty-move rule',
  resignation: 'Resignation',
  'draw-agreed': 'Draw agreed',
  timeout: 'Time out',
};

interface Props {
  result: GameResult;
  onRematch: () => void;
  onNewGame: () => void;
  onAnalyze: () => void;
}

export function GameOverModal({ result, onRematch, onNewGame, onAnalyze }: Props) {
  if (!result.over) return null;

  const headline =
    result.winner === 'draw'
      ? 'Draw'
      : result.winner === 'w'
        ? 'White wins'
        : 'Black wins';

  return (
    <div className="modal-overlay">
      <div className="game-over-card">
        <h2>{headline}</h2>
        <p className="game-over-reason">{result.reason ? REASON_LABEL[result.reason] : ''}</p>
        <div className="game-over-actions">
          <button className="primary-btn" onClick={onAnalyze}>
            Analyze game
          </button>
          <button className="secondary-btn" onClick={onRematch}>
            Rematch
          </button>
          <button className="secondary-btn" onClick={onNewGame}>
            New game
          </button>
        </div>
      </div>
    </div>
  );
}
