import { useState } from 'react';
import { DIFFICULTIES } from '../../engine/difficulty';
import type { Difficulty, GameMode, PlayerColor, TimeControl } from '../../types';

export interface SetupChoice {
  mode: GameMode;
  difficulty: Difficulty;
  playerColor: PlayerColor;
  timeControl: TimeControl;
}

interface Props {
  onStart: (choice: SetupChoice) => void;
}

const TIME_CONTROLS: { key: TimeControl; label: string }[] = [
  { key: 'none', label: 'No clock' },
  { key: '3', label: '3 min' },
  { key: '5', label: '5 min' },
  { key: '10', label: '10 min' },
  { key: '15', label: '15 min' },
];

export function GameSetup({ onStart }: Props) {
  const [mode, setMode] = useState<GameMode>('computer');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [playerColor, setPlayerColor] = useState<PlayerColor | 'random'>('w');
  const [timeControl, setTimeControl] = useState<TimeControl>('10');

  return (
    <div className="setup-screen">
      <div className="setup-card">
        <h1>♞ Chess</h1>
        <p className="setup-subtitle">Play, analyze, and learn from every move.</p>

        <div className="setup-section">
          <h2>Game mode</h2>
          <div className="choice-row">
            <button
              className={`choice-btn ${mode === 'computer' ? 'active' : ''}`}
              onClick={() => setMode('computer')}
            >
              <span className="choice-title">Vs Computer</span>
              <span className="choice-desc">Play Stockfish at a difficulty you pick</span>
            </button>
            <button
              className={`choice-btn ${mode === 'local' ? 'active' : ''}`}
              onClick={() => setMode('local')}
            >
              <span className="choice-title">1 vs 1 (local)</span>
              <span className="choice-desc">Pass and play on one device</span>
            </button>
          </div>
        </div>

        {mode === 'computer' && (
          <>
            <div className="setup-section">
              <h2>Difficulty</h2>
              <div className="difficulty-grid">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d.key}
                    className={`choice-btn ${difficulty === d.key ? 'active' : ''}`}
                    onClick={() => setDifficulty(d.key)}
                  >
                    <span className="choice-title">{d.label}</span>
                    <span className="choice-desc">{d.description}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="setup-section">
              <h2>Play as</h2>
              <div className="choice-row">
                <button
                  className={`choice-btn ${playerColor === 'w' ? 'active' : ''}`}
                  onClick={() => setPlayerColor('w')}
                >
                  <span className="choice-title">White</span>
                </button>
                <button
                  className={`choice-btn ${playerColor === 'b' ? 'active' : ''}`}
                  onClick={() => setPlayerColor('b')}
                >
                  <span className="choice-title">Black</span>
                </button>
                <button
                  className={`choice-btn ${playerColor === 'random' ? 'active' : ''}`}
                  onClick={() => setPlayerColor('random')}
                >
                  <span className="choice-title">Random</span>
                </button>
              </div>
            </div>
          </>
        )}

        <div className="setup-section">
          <h2>Clock</h2>
          <div className="choice-row">
            {TIME_CONTROLS.map((tc) => (
              <button
                key={tc.key}
                className={`choice-btn ${timeControl === tc.key ? 'active' : ''}`}
                onClick={() => setTimeControl(tc.key)}
              >
                <span className="choice-title">{tc.label}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          className="primary-btn"
          onClick={() =>
            onStart({
              mode,
              difficulty,
              playerColor: playerColor === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : playerColor,
              timeControl,
            })
          }
        >
          Start game
        </button>
      </div>
    </div>
  );
}
