import { useCallback, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import type { GameResult, MoveRecord, PlayerColor } from '../types';

export interface PendingPromotion {
  from: Square;
  to: Square;
  color: PlayerColor;
}

export function useChessGame() {
  const gameRef = useRef(new Chess());
  const [fen, setFen] = useState(gameRef.current.fen());
  const [history, setHistory] = useState<MoveRecord[]>([]);
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null);
  const [resignedBy, setResignedBy] = useState<PlayerColor | null>(null);
  const [drawAgreed, setDrawAgreed] = useState(false);

  const refresh = useCallback(() => {
    setFen(gameRef.current.fen());
  }, []);

  const applyMove = useCallback(
    (from: Square, to: Square, promotion?: string): boolean => {
      const game = gameRef.current;
      const fenBefore = game.fen();
      try {
        const move = game.move({ from, to, promotion });
        setHistory((h) => [
          ...h,
          {
            ply: h.length + 1,
            color: move.color,
            san: move.san,
            uci: `${move.from}${move.to}${move.promotion ?? ''}`,
            fenBefore,
            fenAfter: game.fen(),
            captured: move.captured,
          },
        ]);
        refresh();
        return true;
      } catch {
        return false;
      }
    },
    [refresh]
  );

  const tryMove = useCallback(
    (from: Square, to: Square): boolean => {
      const game = gameRef.current;
      const verbose = game.moves({ square: from, verbose: true });
      const match = verbose.find((m) => m.to === to);
      if (!match) return false;
      if (match.promotion) {
        setPendingPromotion({ from, to, color: match.color });
        return true;
      }
      return applyMove(from, to);
    },
    [applyMove]
  );

  const resolvePromotion = useCallback(
    (piece: 'q' | 'r' | 'b' | 'n') => {
      if (!pendingPromotion) return;
      applyMove(pendingPromotion.from, pendingPromotion.to, piece);
      setPendingPromotion(null);
    },
    [pendingPromotion, applyMove]
  );

  const cancelPromotion = useCallback(() => setPendingPromotion(null), []);

  const applyUciMove = useCallback(
    (uci: string) => {
      const from = uci.slice(0, 2) as Square;
      const to = uci.slice(2, 4) as Square;
      const promotion = uci.slice(4, 5) || undefined;
      return applyMove(from, to, promotion);
    },
    [applyMove]
  );

  const reset = useCallback((startFen?: string) => {
    gameRef.current = startFen ? new Chess(startFen) : new Chess();
    setHistory([]);
    setResignedBy(null);
    setDrawAgreed(false);
    refresh();
  }, [refresh]);

  const resign = useCallback((color: PlayerColor) => setResignedBy(color), []);
  const agreeDraw = useCallback(() => setDrawAgreed(true), []);

  const legalMovesFrom = useCallback((square: Square) => {
    return gameRef.current.moves({ square, verbose: true });
  }, []);

  const result: GameResult = useMemo(() => {
    const game = gameRef.current;
    if (resignedBy) {
      return { over: true, winner: resignedBy === 'w' ? 'b' : 'w', reason: 'resignation' };
    }
    if (drawAgreed) {
      return { over: true, winner: 'draw', reason: 'draw-agreed' };
    }
    if (game.isCheckmate()) {
      return { over: true, winner: game.turn() === 'w' ? 'b' : 'w', reason: 'checkmate' };
    }
    if (game.isStalemate()) return { over: true, winner: 'draw', reason: 'stalemate' };
    if (game.isInsufficientMaterial()) return { over: true, winner: 'draw', reason: 'insufficient' };
    if (game.isThreefoldRepetition()) return { over: true, winner: 'draw', reason: 'repetition' };
    if (game.isDrawByFiftyMoves()) return { over: true, winner: 'draw', reason: 'fifty-move' };
    return { over: false, winner: null, reason: null };
    // fen is tracked in state to force recompute after every move
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen, resignedBy, drawAgreed]);

  return {
    game: gameRef.current,
    fen,
    history,
    turn: gameRef.current.turn() as PlayerColor,
    inCheck: gameRef.current.isCheck(),
    pendingPromotion,
    result,
    tryMove,
    applyUciMove,
    resolvePromotion,
    cancelPromotion,
    legalMovesFrom,
    reset,
    resign,
    agreeDraw,
  };
}
