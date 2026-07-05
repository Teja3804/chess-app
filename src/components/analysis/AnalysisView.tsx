import { useEffect, useState } from 'react';
import { useStockfishInstance } from '../../engine/useStockfishInstance';
import { analyzeGame } from '../../engine/analyze';
import { ChessBoardView } from '../board/ChessBoardView';
import { EvalGraph } from './EvalGraph';
import { EvalBar } from '../game/EvalBar';
import { ChatBot } from './ChatBot';
import { CLASS_ICON, CLASS_LABEL, formatEvalCp } from '../../engine/explain';
import type { GameSummary, MoveRecord } from '../../types';

interface Props {
  history: MoveRecord[];
  onExit: () => void;
}

export function AnalysisView({ history, onExit }: Props) {
  const { client, ready } = useStockfishInstance();
  const [summary, setSummary] = useState<GameSummary | null>(null);
  const [progress, setProgress] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(Math.max(0, history.length - 1));

  useEffect(() => {
    if (!ready || !client.current || history.length === 0) return;
    let cancelled = false;
    analyzeGame(client.current, history, (done, total) => {
      if (!cancelled) setProgress(Math.round((done / total) * 100));
    }).then((res) => {
      if (!cancelled) setSummary(res);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  if (history.length === 0) {
    return (
      <div className="analysis-view">
        <p>No moves to analyze.</p>
        <button className="secondary-btn" onClick={onExit}>
          Back
        </button>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="analysis-loading">
        <h2>Analyzing game…</h2>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <p>{progress}%</p>
      </div>
    );
  }

  const current = summary.moves[currentIndex];
  const boardFen = current.fenAfter;
  const evalForWhite = current.color === 'w' ? current.evalAfterCp : -current.evalAfterCp;
  const mateForWhite =
    current.mateAfter !== undefined ? (current.color === 'w' ? current.mateAfter : -current.mateAfter) : undefined;

  const arrows = [];
  if (!current.wasBestMove && current.bestMoveUci) {
    arrows.push({
      from: current.bestMoveUci.slice(0, 2),
      to: current.bestMoveUci.slice(2, 4),
      color: '#3ba55c',
    });
  }
  arrows.push({ from: current.uci.slice(0, 2), to: current.uci.slice(2, 4), color: current.wasBestMove ? '#3ba55c' : '#e5533d' });

  return (
    <div className="analysis-view">
      <div className="analysis-main">
        <div className="analysis-board-row">
          <EvalBar cpForWhite={evalForWhite} mateForWhite={mateForWhite} orientation="white" />
          <ChessBoardView
            fen={boardFen}
            orientation="white"
            interactive={false}
            lastMove={{ from: current.uci.slice(0, 2), to: current.uci.slice(2, 4) }}
            arrows={arrows}
          />
        </div>
        <EvalGraph moves={summary.moves} currentIndex={currentIndex} onSelect={setCurrentIndex} />
        <div className="analysis-nav">
          <button className="secondary-btn" onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))} disabled={currentIndex === 0}>
            ← Prev
          </button>
          <span>
            Move {currentIndex + 1} / {summary.moves.length}
          </span>
          <button
            className="secondary-btn"
            onClick={() => setCurrentIndex((i) => Math.min(summary.moves.length - 1, i + 1))}
            disabled={currentIndex === summary.moves.length - 1}
          >
            Next →
          </button>
          <button className="secondary-btn" onClick={onExit}>
            Back to menu
          </button>
        </div>

        <div className="summary-panel">
          <div className="summary-side">
            <span className="summary-color">White</span>
            <span className="summary-accuracy">{summary.accuracy.w}%</span>
          </div>
          <div className="summary-side">
            <span className="summary-color">Black</span>
            <span className="summary-accuracy">{summary.accuracy.b}%</span>
          </div>
        </div>
      </div>

      <div className="analysis-side">
        <div className="analysis-move-list">
          {summary.moves.map((m, i) => (
            <button
              key={m.ply}
              className={`analysis-move-row cls-${m.classification} ${i === currentIndex ? 'selected' : ''}`}
              onClick={() => setCurrentIndex(i)}
            >
              <span className="analysis-move-num">{Math.floor(m.ply / 2) + 1}{m.color === 'w' ? '.' : '...'}</span>
              <span className="analysis-move-san">{m.san}</span>
              <span className="analysis-move-icon" title={CLASS_LABEL[m.classification]}>
                {CLASS_ICON[m.classification]}
              </span>
              <span className="analysis-move-eval">{formatEvalCp(m.evalAfterCp * (m.color === 'w' ? 1 : -1))}</span>
            </button>
          ))}
        </div>
        <ChatBot move={current} summary={summary} />
      </div>
    </div>
  );
}
