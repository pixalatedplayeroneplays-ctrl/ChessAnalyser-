import { useChessGame } from './features/game/useChessGame';
import { MoveList } from './features/game/MoveList';
import { ChessBoard } from './features/board/ChessBoard';
import { AnalysisPanel } from './features/analysis/AnalysisPanel';
import type { BoardOrientation } from './types/chess';
import { useState } from 'react';

export default function App() {
  const game = useChessGame();
  const [orientation, setOrientation] = useState<BoardOrientation>('white');
  const go = (ply: number) => game.goTo(ply);
  const turnName = game.turn === 'w' ? 'White to move' : 'Black to move';

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="ChessAnalyser home"><span className="brand-icon">♞</span><span>Chess<span className="brand-light">Analyser</span></span></a>
        <nav className="top-nav" aria-label="Main navigation"><span className="nav-current">Analysis</span><span className="nav-muted">Library <small>SOON</small></span></nav>
        <div className="local-badge"><span /> LOCAL WORKSPACE</div>
      </header>

      <div className="page-heading"><div><p className="eyebrow">GAME REVIEW WORKSPACE</p><h1>Analysis board</h1></div><button className="import-button" type="button" disabled title="PGN import is planned for Milestone 2">＋ <span>Import PGN</span><small>SOON</small></button></div>

      <div className="workspace">
        <section className="board-column" aria-label="Game board">
          <div className="player-strip"><div className="avatar black-avatar">♚</div><div className="player-info"><strong>Black</strong><span>Side to move next</span></div><span className="rating-placeholder">—</span></div>
          <ChessBoard fen={game.fen} orientation={orientation} onMove={game.playMove} />
          <div className="player-strip bottom-player"><div className="avatar white-avatar">♔</div><div className="player-info"><strong>White</strong><span>{turnName}</span></div><span className="rating-placeholder">—</span></div>
          <div className="board-toolbar"><span className="turn-indicator"><i className={game.turn === 'w' ? 'white-turn' : 'black-turn'} />{game.isGameOver ? 'Game over' : turnName}{game.isCheck && !game.isGameOver ? ' · Check' : ''}</span><button type="button" onClick={() => setOrientation(orientation === 'white' ? 'black' : 'white')} aria-label="Flip board">↻ <span>Flip board</span></button></div>
        </section>

        <aside className="side-column"><AnalysisPanel /><section className="game-card"><div className="panel-heading"><div><span className="eyebrow">CURRENT GAME</span><h2>Untitled game</h2></div><span className="game-tag">LIVE</span></div><div className="game-meta"><span>Moves played</span><strong>{Math.ceil(game.totalPlies / 2)}</strong><span>Position</span><strong>{game.currentPly === 0 ? 'Starting position' : `Move ${Math.ceil(game.currentPly / 2)}`}</strong></div><div className="game-card-footer"><span>Local session</span><span>Not saved</span></div></section></aside>
      </div>

      <section className="timeline-card"><div className="timeline-heading"><div><span className="eyebrow">MOVE TIMELINE</span><h2>Game moves</h2></div><span className="ply-count">{game.currentPly} / {game.totalPlies} plies</span></div><div className="move-controls" aria-label="Game navigation"><button type="button" onClick={() => go(0)} disabled={game.currentPly === 0} aria-label="First move">|◀</button><button type="button" onClick={() => go(game.currentPly - 1)} disabled={game.currentPly === 0} aria-label="Previous move">◀</button><button className="restart-control" type="button" onClick={game.restart}>↺ <span>Restart</span></button><button type="button" onClick={() => go(game.currentPly + 1)} disabled={game.currentPly === game.totalPlies} aria-label="Next move">▶</button><button type="button" onClick={() => go(game.totalPlies)} disabled={game.currentPly === game.totalPlies} aria-label="Last move">▶|</button></div><MoveList moves={game.records} currentPly={game.currentPly} onSelect={go} /></section>

      <footer className="footer"><span>ChessAnalyser <b>·</b> Local-first chess study</span><span>Rules powered by chess.js · Engine analysis coming in Milestone 3</span></footer>
    </main>
  );
}
