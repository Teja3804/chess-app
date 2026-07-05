import type { PlayerColor } from '../../types';

const PIECES: { key: 'q' | 'r' | 'b' | 'n'; glyph: Record<PlayerColor, string> }[] = [
  { key: 'q', glyph: { w: '♕', b: '♛' } },
  { key: 'r', glyph: { w: '♖', b: '♜' } },
  { key: 'b', glyph: { w: '♗', b: '♝' } },
  { key: 'n', glyph: { w: '♘', b: '♞' } },
];

interface Props {
  color: PlayerColor;
  onChoose: (piece: 'q' | 'r' | 'b' | 'n') => void;
  onCancel: () => void;
}

export function PromotionDialog({ color, onChoose, onCancel }: Props) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="promotion-card" onClick={(e) => e.stopPropagation()}>
        <h3>Promote to</h3>
        <div className="promotion-options">
          {PIECES.map((p) => (
            <button key={p.key} className="promotion-btn" onClick={() => onChoose(p.key)}>
              {p.glyph[color]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
