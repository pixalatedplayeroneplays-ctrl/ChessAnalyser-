export function AnalysisPanel() {
  return (
    <section className="analysis-panel" aria-labelledby="analysis-heading">
      <div className="panel-heading"><div><span className="eyebrow">ENGINE</span><h2 id="analysis-heading">Position analysis</h2></div><span className="status-pill"><i /> Not connected</span></div>
      <div className="analysis-empty">
        <div className="engine-mark" aria-hidden="true">♞</div>
        <h3>Engine analysis is not enabled yet</h3>
        <p>Stockfish will run locally in a browser worker. No evaluation or best move is shown until a real engine is connected.</p>
      </div>
      <div className="analysis-settings"><span>Depth</span><span className="setting-value">—</span><span className="setting-divider" /><span>Principal variation</span><span className="setting-value">—</span></div>
      <div className="recommendation"><span className="eyebrow">BEST MOVE</span><p>Waiting for engine integration</p></div>
    </section>
  );
}
