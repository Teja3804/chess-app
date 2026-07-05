import type { MoveRecord } from '../../types';

interface Props {
  history: MoveRecord[];
}

export function MoveHistory({ history }: Props) {
  const rows: { num: number; white?: MoveRecord; black?: MoveRecord }[] = [];
  for (const move of history) {
    const rowIndex = Math.floor((move.ply - 1) / 2);
    if (!rows[rowIndex]) rows[rowIndex] = { num: rowIndex + 1 };
    if (move.color === 'w') rows[rowIndex].white = move;
    else rows[rowIndex].black = move;
  }

  return (
    <div className="move-history">
      <h3>Moves</h3>
      <div className="move-list">
        {rows.length === 0 && <div className="move-list-empty">No moves yet</div>}
        {rows.map((row) => (
          <div className="move-row" key={row.num}>
            <span className="move-num">{row.num}.</span>
            <span className="move-san">{row.white?.san ?? ''}</span>
            <span className="move-san">{row.black?.san ?? ''}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
