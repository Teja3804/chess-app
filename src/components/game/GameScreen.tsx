import { useEffect, useRef, useState } from 'react';
import type { Square } from 'chess.js';
import { useChessGame } from '../../game/useChessGame';
import { useStockfishInstance } from '../../engine/useStockfishInstance';
import { getDifficulty } from '../../engine/difficulty';
import { ChessBoardView } from '../board/ChessBoardView';
import { MoveHistory } from './MoveHistory';
import { CapturedPieces } from './CapturedPieces';
import { Clock } from './Clock';
import { PromotionDialog } from './PromotionDialog';
import { GameOverModal } from './GameOverModal';
import type { SetupChoice } from '../setup/GameSetup';
import type { GameResult, MoveRecord } from '../../types';

interface Props {
  setup: SetupChoice;
  onExit: () => void;
  onAnalyze: (history: MoveRecord[]) => void;
}

export function GameScreen({ setup, onExit, onAnalyze }: Props) {
  const chess = useChessGame();
  const { client, ready } = useStockfishInstance();
  const [selected, setSelected] = useState<Square | null>(null);
  const [thinking, setThinking] = useState(false);
  const [orientation, setOrientation] = useState<'white' | 'black'>(
    setup.playerColor === 'b' ? 'black' : 'white'
  );
  const [timeoutWinner, setTimeoutWinner] = useState<'w' | 'b' | null>(null);
  const skillReady = useRef(false);

  const totalSeconds = setup.timeControl === 'none' ? null : Number(setup.timeControl) * 60;
  const [wTime, setWTime] = useState<number | null>(totalSeconds);
  const [bTime, setBTime] = useState<number | null>(totalSeconds);

  const result: GameResult = timeoutWinner
    ? { over: true, winner: timeoutWinner === 'w' ? 'b' : 'w', reason: 'timeout' }
    : chess.result;

  const isComputerTurn = setup.mode === 'computer' && chess.turn !== setup.playerColor;
  const humanCanMove = !result.over && !thinking && !chess.pendingPromotion && !isComputerTurn;

  // Configure engine strength once ready.
  useEffect(() => {
    if (ready && client.current && !skillReady.current) {
      const diff = getDifficulty(setup.difficulty);
      client.current.setSkill(diff.skillLevel, diff.limitStrength, diff.elo);
      skillReady.current = true;
    }
  }, [ready, client, setup.difficulty]);

  // Computer move loop.
  useEffect(() => {
    if (setup.mode !== 'computer' || !ready || !client.current) return;
    if (result.over || chess.pendingPromotion) return;
    if (chess.turn !== setup.playerColor) {
      setThinking(true);
      const diff = getDifficulty(setup.difficulty);
      client.current
        .goBestMove(chess.fen, { moveTimeMs: diff.moveTimeMs })
        .then((res) => {
          if (res.bestMoveUci) chess.applyUciMove(res.bestMoveUci);
        })
        .finally(() => setThinking(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chess.fen, ready, result.over, chess.pendingPromotion]);

  // Auto-flip board to face whoever is on move in local pass-and-play.
  useEffect(() => {
    if (setup.mode === 'local') {
      setOrientation(chess.turn === 'w' ? 'white' : 'black');
    }
  }, [chess.turn, setup.mode]);

  // Clocks.
  useEffect(() => {
    if (totalSeconds === null || result.over || chess.history.length === 0) return;
    const interval = setInterval(() => {
      if (chess.turn === 'w') {
        setWTime((t) => (t === null ? t : Math.max(0, t - 1)));
      } else {
        setBTime((t) => (t === null ? t : Math.max(0, t - 1)));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [chess.turn, result.over, totalSeconds, chess.history.length]);

  useEffect(() => {
    if (wTime === 0 && !timeoutWinner) setTimeoutWinner('b');
    if (bTime === 0 && !timeoutWinner) setTimeoutWinner('w');
  }, [wTime, bTime, timeoutWinner]);

  const legalTargets =
    selected && !result.over ? chess.legalMovesFrom(selected).map((m) => m.to) : [];

  const inCheckSquare = chess.inCheck
    ? chess.game
        .board()
        .flat()
        .find((p) => p && p.type === 'k' && p.color === chess.turn)?.square ?? null
    : null;

  const lastMove = chess.history.at(-1);

  function handleSquareClick(square: string) {
    if (!humanCanMove) return;
    const piece = chess.game.get(square as Square);
    if (selected) {
      if (square === selected) {
        setSelected(null);
        return;
      }
      const moved = chess.tryMove(selected, square as Square);
      setSelected(moved ? null : piece && piece.color === chess.turn ? (square as Square) : null);
      return;
    }
    if (piece && piece.color === chess.turn) setSelected(square as Square);
  }

  function handleDrop(from: Square, to: Square) {
    if (!humanCanMove) return false;
    const moved = chess.tryMove(from, to);
    if (moved) setSelected(null);
    return moved;
  }

  function handleRematch() {
    chess.reset();
    setTimeoutWinner(null);
    setWTime(totalSeconds);
    setBTime(totalSeconds);
    setSelected(null);
  }

  const humanResignColor = setup.mode === 'computer' ? setup.playerColor : chess.turn;

  return (
    <div className="game-screen">
      <div className="game-main">
        <div className="player-bar">
          <CapturedPieces history={chess.history} color={orientation === 'white' ? 'b' : 'w'} />
          {totalSeconds !== null && (
            <Clock
              seconds={orientation === 'white' ? (bTime ?? 0) : (wTime ?? 0)}
              active={!result.over && chess.turn === (orientation === 'white' ? 'b' : 'w')}
              label={orientation === 'white' ? 'Black' : 'White'}
            />
          )}
        </div>

        <ChessBoardView
          fen={chess.fen}
          orientation={orientation}
          interactive={humanCanMove}
          onMove={handleDrop}
          onSquareClick={handleSquareClick}
          selectedSquare={selected}
          legalTargets={legalTargets}
          inCheckSquare={inCheckSquare}
          lastMove={lastMove ? { from: lastMove.uci.slice(0, 2), to: lastMove.uci.slice(2, 4) } : null}
        />

        <div className="player-bar">
          <CapturedPieces history={chess.history} color={orientation === 'white' ? 'w' : 'b'} />
          {totalSeconds !== null && (
            <Clock
              seconds={orientation === 'white' ? (wTime ?? 0) : (bTime ?? 0)}
              active={!result.over && chess.turn === (orientation === 'white' ? 'w' : 'b')}
              label={orientation === 'white' ? 'White' : 'Black'}
            />
          )}
        </div>
        {thinking && <div className="thinking-indicator">Computer is thinking…</div>}
      </div>

      <div className="game-side">
        <MoveHistory history={chess.history} />
        <div className="game-controls">
          <button className="secondary-btn" onClick={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))}>
            Flip board
          </button>
          <button className="secondary-btn" onClick={() => chess.agreeDraw()} disabled={result.over}>
            Draw
          </button>
          <button className="secondary-btn danger" onClick={() => chess.resign(humanResignColor)} disabled={result.over}>
            Resign
          </button>
          <button className="secondary-btn" onClick={onExit}>
            Back to menu
          </button>
        </div>
      </div>

      {chess.pendingPromotion && (
        <PromotionDialog
          color={chess.pendingPromotion.color}
          onChoose={chess.resolvePromotion}
          onCancel={chess.cancelPromotion}
        />
      )}

      {result.over && (
        <GameOverModal
          result={result}
          onRematch={handleRematch}
          onNewGame={onExit}
          onAnalyze={() => onAnalyze(chess.history)}
        />
      )}
    </div>
  );
}
