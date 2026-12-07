import { useMemo, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import type { MoveRecord } from '../../types/chess';

const START_FEN = new Chess().fen();

function positionAt(records: MoveRecord[], ply: number): Chess {
  const game = new Chess();
  for (const record of records.slice(0, ply)) {
    game.move({ from: record.from, to: record.to, promotion: record.promotion });
  }
  return game;
}

export function useChessGame() {
  const [records, setRecords] = useState<MoveRecord[]>([]);
  const [currentPly, setCurrentPly] = useState(0);
  const currentGame = useMemo(() => positionAt(records, currentPly), [records, currentPly]);

  const playMove = (from: Square, to: Square, promotion?: 'q' | 'r' | 'b' | 'n'): boolean => {
    const game = positionAt(records, currentPly);
    try {
      const move = game.move({ from, to, ...(promotion ? { promotion } : {}) });
      const nextRecord: MoveRecord = {
        san: move.san,
        from: move.from,
        to: move.to,
        ...(move.promotion ? { promotion: move.promotion } : {}),
      };
      setRecords([...records.slice(0, currentPly), nextRecord]);
      setCurrentPly(currentPly + 1);
      return true;
    } catch {
      return false;
    }
  };

  const goTo = (ply: number) => setCurrentPly(Math.max(0, Math.min(records.length, ply)));
  const restart = () => {
    setRecords([]);
    setCurrentPly(0);
  };

  return {
    fen: currentGame.fen(),
    records,
    currentPly,
    totalPlies: records.length,
    turn: currentGame.turn(),
    isCheck: currentGame.isCheck(),
    isGameOver: currentGame.isGameOver(),
    playMove,
    goTo,
    restart,
    startFen: START_FEN,
  };
}
