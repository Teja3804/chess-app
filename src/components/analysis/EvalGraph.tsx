import type { MoveAnalysis } from '../../types';

interface Props {
  moves: MoveAnalysis[];
  currentIndex: number;
  onSelect: (index: number) => void;
}

const CLAMP = 600;

function toWhiteCp(m: MoveAnalysis): number {
  const cp = m.color === 'w' ? m.evalAfterCp : -m.evalAfterCp;
  return Math.max(-CLAMP, Math.min(CLAMP, cp));
}

export function EvalGraph({ moves, currentIndex, onSelect }: Props) {
  const width = 100;
  const height = 34;
  const points = moves.map((m, i) => {
    const x = moves.length <= 1 ? 0 : (i / (moves.length - 1)) * width;
    const y = height / 2 - (toWhiteCp(m) / CLAMP) * (height / 2);
    return `${x},${y}`;
  });
  const path = `M0,${height / 2} L${points.join(' L')}`;
  const area = `M0,${height} L0,${height / 2} L${points.join(' L')} L${width},${height / 2} L${width},${height} Z`;

  return (
    <div className="eval-graph">
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="eval-graph-svg">
        <line x1="0" y1={height / 2} x2={width} y2={height / 2} className="eval-graph-zero" />
        <path d={area} className="eval-graph-area" />
        <path d={path} className="eval-graph-line" />
        {moves.length > 0 && (
          <circle
            cx={moves.length <= 1 ? 0 : (currentIndex / (moves.length - 1)) * width}
            cy={height / 2 - (toWhiteCp(moves[currentIndex]) / CLAMP) * (height / 2)}
            r="1.6"
            className="eval-graph-cursor"
          />
        )}
      </svg>
      <div className="eval-graph-hit-row">
        {moves.map((_, i) => (
          <button key={i} className="eval-graph-hit" onClick={() => onSelect(i)} aria-label={`Move ${i + 1}`} />
        ))}
      </div>
    </div>
  );
}
