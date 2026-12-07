import type { MoveRecord } from '../../types/chess';

interface MoveListProps {
  moves: MoveRecord[];
  currentPly: number;
  onSelect: (ply: number) => void;
}

export function MoveList({ moves, currentPly, onSelect }: MoveListProps) {
  const pairs = [];
  for (let index = 0; index < moves.length; index += 2) pairs.push({ number: index / 2 + 1, white: moves[index], black: moves[index + 1], whitePly: index + 1, blackPly: index + 2 });
  return (
    <div className="move-list" aria-label="Move list">
      {pairs.length === 0 ? <p className="empty-moves">Moves you play will appear here.</p> : pairs.map((pair) => (
        <div className="move-row" key={pair.number}>
          <span className="move-number">{pair.number}.</span>
          <button type="button" className={currentPly === pair.whitePly ? 'active-move' : ''} onClick={() => onSelect(pair.whitePly)}>{pair.white?.san}</button>
          {pair.black && <button type="button" className={currentPly === pair.blackPly ? 'active-move' : ''} onClick={() => onSelect(pair.blackPly)}>{pair.black.san}</button>}
        </div>
      ))}
    </div>
  );
}
