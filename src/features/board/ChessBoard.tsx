import { useState } from 'react';
import { Chess, type Square } from 'chess.js';
import type { BoardOrientation } from '../../types/chess';

interface ChessBoardProps {
  fen: string;
  orientation: BoardOrientation;
  onMove: (from: Square, to: Square, promotion?: 'q' | 'r' | 'b' | 'n') => boolean;
}

const PIECES: Record<string, string> = {
  wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
  bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟',
};
const FILES = 'abcdefgh';
const PROMOTIONS = ['q', 'r', 'b', 'n'] as const;

export function ChessBoard({ fen, orientation, onMove }: ChessBoardProps) {
  const [selected, setSelected] = useState<Square | null>(null);
  const [targets, setTargets] = useState<Square[]>([]);
  const [promotionMove, setPromotionMove] = useState<{ from: Square; to: Square } | null>(null);
  const [message, setMessage] = useState('');
  const game = new Chess(fen);

  const squares: Square[] = [];
  for (let row = 0; row < 8; row += 1) {
    const rank = orientation === 'white' ? 8 - row : row + 1;
    const files = orientation === 'white' ? FILES : [...FILES].reverse().join('');
    for (const file of files) squares.push(`${file}${rank}` as Square);
  }

  const selectSquare = (square: Square) => {
    const piece = game.get(square);
    if (selected && targets.includes(square)) {
      const fromPiece = game.get(selected);
      const isPromotion = fromPiece?.type === 'p' && (square[1] === '8' || square[1] === '1');
      if (isPromotion) {
        setPromotionMove({ from: selected, to: square });
        setMessage('Choose a promotion piece.');
        return;
      }
      if (onMove(selected, square)) setMessage('');
      setSelected(null);
      setTargets([]);
      return;
    }
    if (piece && piece.color === game.turn()) {
      setSelected(square);
      setTargets(game.moves({ square, verbose: true }).map((move) => move.to));
      setMessage(`${square} selected. Choose a highlighted square.`);
      return;
    }
    setSelected(null);
    setTargets([]);
    setMessage('');
  };

  const dropPiece = (to: Square) => {
    if (!selected || !targets.includes(to)) return;
    const piece = game.get(selected);
    if (piece?.type === 'p' && (to[1] === '8' || to[1] === '1')) {
      setPromotionMove({ from: selected, to });
      return;
    }
    if (onMove(selected, to)) setMessage('');
    setSelected(null);
    setTargets([]);
  };

  const choosePromotion = (promotion: typeof PROMOTIONS[number]) => {
    if (promotionMove) onMove(promotionMove.from, promotionMove.to, promotion);
    setPromotionMove(null);
    setSelected(null);
    setTargets([]);
    setMessage('');
  };

  return (
    <div className="board-wrap">
      <div className="board" role="grid" aria-label={`Chessboard, ${orientation} side at bottom`}>
        {squares.map((square) => {
          const piece = game.get(square);
          const fileIndex = FILES.indexOf(square[0]);
          const rank = Number(square[1]);
          const light = (fileIndex + rank) % 2 === 1;
          const isTarget = targets.includes(square);
          const isSelected = selected === square;
          return (
            <button
              type="button"
              role="gridcell"
              aria-label={`${square}${piece ? `, ${piece.color === 'w' ? 'white' : 'black'} ${piece.type}` : ''}${isTarget ? ', legal destination' : ''}`}
              className={`square ${light ? 'light' : 'dark'}${isSelected ? ' selected' : ''}${isTarget ? ' target' : ''}`}
              key={square}
              onClick={() => selectSquare(square)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => { event.preventDefault(); dropPiece(square); }}
            >
              {piece && <span className={`piece ${piece.color === 'w' ? 'white-piece' : 'black-piece'}`} draggable onDragStart={() => {
                if (piece.color !== game.turn()) return;
                setSelected(square);
                setTargets(game.moves({ square, verbose: true }).map((move) => move.to));
              }}>{PIECES[`${piece.color}${piece.type.toUpperCase()}`]}</span>}
              {isTarget && <span className={`move-dot ${piece ? 'capture' : ''}`} aria-hidden="true" />}
              {((orientation === 'white' && square[0] === 'a') || (orientation === 'black' && square[0] === 'h')) && <span className="rank-label">{square[1]}</span>}
              {((orientation === 'white' && square[1] === '1') || (orientation === 'black' && square[1] === '8')) && <span className="file-label">{square[0]}</span>}
            </button>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">{message}</p>
      {promotionMove && (
        <div className="modal-backdrop" role="presentation" onClick={() => setPromotionMove(null)}>
          <div className="promotion-dialog" role="dialog" aria-modal="true" aria-label="Choose promotion piece" onClick={(event) => event.stopPropagation()}>
            <span>Promote pawn to</span>
            <div className="promotion-options">
              {PROMOTIONS.map((choice) => <button key={choice} type="button" aria-label={`Promote to ${choice}`} onClick={() => choosePromotion(choice)}>{PIECES[`${game.turn()}${choice.toUpperCase()}`]}</button>)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
