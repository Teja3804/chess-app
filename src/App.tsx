import { useState } from 'react';
import { GameSetup, type SetupChoice } from './components/setup/GameSetup';
import { GameScreen } from './components/game/GameScreen';
import { AnalysisView } from './components/analysis/AnalysisView';
import type { MoveRecord } from './types';
import './styles/app.css';

type View =
  | { name: 'setup' }
  | { name: 'game'; setup: SetupChoice }
  | { name: 'analysis'; history: MoveRecord[] };

function App() {
  const [view, setView] = useState<View>({ name: 'setup' });

  if (view.name === 'setup') {
    return <GameSetup onStart={(setup) => setView({ name: 'game', setup })} />;
  }

  if (view.name === 'game') {
    return (
      <GameScreen
        key={JSON.stringify(view.setup)}
        setup={view.setup}
        onExit={() => setView({ name: 'setup' })}
        onAnalyze={(history) => setView({ name: 'analysis', history })}
      />
    );
  }

  return <AnalysisView history={view.history} onExit={() => setView({ name: 'setup' })} />;
}

export default App;
