import { useMemo } from 'react';
import { Chessboard } from 'react-chessboard';
import type { Square } from 'chess.js';

export interface BoardArrow {
  from: string;
  to: string;
  color: string;
}

interface Props {
  fen: string;
  orientation: 'white' | 'black';
  onMove?: (from: Square, to: Square) => boolean;
  interactive: boolean;
  lastMove?: { from: string; to: string } | null;
  selectedSquare?: string | null;
  legalTargets?: string[];
  inCheckSquare?: string | null;
  arrows?: BoardArrow[];
  onSquareClick?: (square: string) => void;
}

export function ChessBoardView({
  fen,
  orientation,
  onMove,
  interactive,
  lastMove,
  selectedSquare,
  legalTargets = [],
  inCheckSquare,
  arrows = [],
  onSquareClick,
}: Props) {
  const squareStyles = useMemo(() => {
    const styles: Record<string, React.CSSProperties> = {};
    if (lastMove) {
      styles[lastMove.from] = { ...styles[lastMove.from], background: 'rgba(255, 210, 63, 0.35)' };
      styles[lastMove.to] = { ...styles[lastMove.to], background: 'rgba(255, 210, 63, 0.35)' };
    }
    if (selectedSquare) {
      styles[selectedSquare] = { ...styles[selectedSquare], background: 'rgba(63, 160, 255, 0.45)' };
    }
    for (const target of legalTargets) {
      styles[target] = {
        ...styles[target],
        backgroundImage:
          'radial-gradient(circle, rgba(20,20,20,0.35) 22%, transparent 26%)',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      };
    }
    if (inCheckSquare) {
      styles[inCheckSquare] = {
        ...styles[inCheckSquare],
        background: 'radial-gradient(circle, rgba(255,60,60,0.75) 0%, rgba(255,60,60,0.15) 70%)',
      };
    }
    return styles;
  }, [lastMove, selectedSquare, legalTargets, inCheckSquare]);

  return (
    <div className="board-frame">
      <Chessboard
        options={{
          id: 'main-board',
          position: fen,
          boardOrientation: orientation,
          allowDragging: interactive,
          animationDurationInMs: 180,
          darkSquareStyle: { backgroundColor: '#7a8b6f' },
          lightSquareStyle: { backgroundColor: '#eeecd6' },
          squareStyles,
          arrows: arrows.map((a) => ({ startSquare: a.from, endSquare: a.to, color: a.color })),
          onPieceDrop: ({ sourceSquare, targetSquare }) => {
            if (!onMove || !targetSquare) return false;
            return onMove(sourceSquare as Square, targetSquare as Square);
          },
          onSquareClick: onSquareClick
            ? ({ square }) => onSquareClick(square)
            : undefined,
        }}
      />
    </div>
  );
}
