interface Props {
  /** Centipawns from White's perspective. */
  cpForWhite: number;
  mateForWhite?: number;
  orientation: 'white' | 'black';
}

function whitePercent(cp: number): number {
  const pct = 50 + 50 * (2 / (1 + Math.exp(-0.004 * cp)) - 1);
  return Math.max(2, Math.min(98, pct));
}

export function EvalBar({ cpForWhite, mateForWhite, orientation }: Props) {
  const pct = mateForWhite !== undefined ? (mateForWhite > 0 ? 98 : 2) : whitePercent(cpForWhite);
  const label =
    mateForWhite !== undefined
      ? `M${Math.abs(mateForWhite)}`
      : (cpForWhite / 100).toFixed(1);

  return (
    <div className={`eval-bar ${orientation === 'black' ? 'flipped' : ''}`}>
      <div className="eval-bar-white" style={{ height: `${pct}%` }} />
      <span className="eval-bar-label">{label}</span>
    </div>
  );
}
