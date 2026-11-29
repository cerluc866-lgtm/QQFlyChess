import { useEffect, useState } from 'react';
import { useGame } from './hooks/useGame';
import { Sky } from './components/Sky';
import { Toast } from './components/Ui';
import { HomeScreen } from './screens/HomeScreen';
import { SetupScreen } from './screens/SetupScreen';
import { PlayScreen } from './screens/PlayScreen';
import { ResultScreen } from './screens/ResultScreen';
import { PacksScreen } from './screens/PacksScreen';
import { SettingsScreen } from './screens/SettingsScreen';

const NAMES_KEY = 'heartroute:names:v1';

function loadNames(): [string, string] {
  try {
    const raw = window.localStorage.getItem(NAMES_KEY);
    if (!raw) return ['小满', '阿澈'];
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && typeof parsed[0] === 'string' && typeof parsed[1] === 'string') {
      return [parsed[0], parsed[1]];
    }
  } catch {
    // Use the default names.
  }
  return ['小满', '阿澈'];
}

export default function App() {
  const controller = useGame();
  const [names, setNames] = useState<[string, string]>(loadNames);

  useEffect(() => {
    try {
      window.localStorage.setItem(NAMES_KEY, JSON.stringify(names));
    } catch {
      // Names are a convenience only.
    }
  }, [names]);

  const screen = controller.screen;

  return (
    <div className={`app ${controller.settings.reduceMotion ? 'reduce-motion' : ''}`}>
      <Sky />
      <div className="app-content">
        {screen === 'home' && (
          <HomeScreen
            names={names}
            onNames={setNames}
            saveAvailable={controller.saveAvailable}
            onStart={() => controller.go('setup')}
            onResume={controller.resumeGame}
            onPacks={() => controller.go('packs')}
            onSettings={() => controller.go('settings')}
          />
        )}
        {screen === 'setup' && (
          <SetupScreen
            names={names}
            onNames={setNames}
            packs={controller.packs}
            privateUnlocked={controller.privateUnlocked}
            onUnlockPrivate={controller.unlockPrivate}
            onStart={controller.startGame}
            onBack={controller.backHome}
          />
        )}
        {screen === 'play' && controller.game && <PlayScreen controller={controller} />}
        {screen === 'result' && controller.game && <ResultScreen controller={controller} />}
        {screen === 'packs' && <PacksScreen controller={controller} />}
        {screen === 'settings' && <SettingsScreen controller={controller} />}
      </div>
      <Toast text={controller.toast?.text ?? null} />
    </div>
  );
}
