import type { MoveRecord, PlayerColor } from '../../types';

const PIECE_GLYPH: Record<string, string> = {
  p: '♟',
  n: '♞',
  b: '♝',
  r: '♜',
  q: '♛',
};

const PIECE_VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };

interface Props {
  history: MoveRecord[];
  color: PlayerColor;
}

/** Shows pieces captured BY `color`, i.e. taken from the opponent. */
export function CapturedPieces({ history, color }: Props) {
  const captured = history.filter((m) => m.color === color && m.captured).map((m) => m.captured!);
  const total = captured.reduce((sum, p) => sum + (PIECE_VALUE[p] ?? 0), 0);
  const opponentTotal = history
    .filter((m) => m.color !== color && m.captured)
    .reduce((sum, m) => sum + (PIECE_VALUE[m.captured!] ?? 0), 0);
  const advantage = total - opponentTotal;

  return (
    <div className="captured-pieces">
      <span className="captured-glyphs">
        {captured.map((p, i) => (
          <span key={i}>{PIECE_GLYPH[p]}</span>
        ))}
      </span>
      {advantage > 0 && <span className="material-edge">+{advantage}</span>}
    </div>
  );
}
