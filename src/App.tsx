import { App as CapApp } from '@capacitor/app';
import { useEffect } from 'react';
import { warmUpEngine } from './engine/client';
import { useGame } from './store/gameStore';
import { GameScreen } from './ui/GameScreen';
import { getOpenHelp } from './ui/HelpButton';
import { HomeScreen } from './ui/HomeScreen';

export default function App() {
  const ready = useGame((s) => s.ready);
  const screen = useGame((s) => s.screen);
  const lang = useGame((s) => s.settings.lang);

  useEffect(() => {
    warmUpEngine();
    void useGame.getState().hydrate();
    // Pauza przy wyjściu z aplikacji / ukryciu karty (zapis od razu).
    const onVisibility = () => document.hidden && useGame.getState().pause();
    document.addEventListener('visibilitychange', onVisibility);
    const sub = CapApp.addListener('pause', () => useGame.getState().pause()).catch(() => null);
    // Przycisk „wstecz” na Androidzie: z gry do menu.
    const back = CapApp.addListener('backButton', () => {
      const help = getOpenHelp();
      if (help) {
        help.close();
        return;
      }
      const s = useGame.getState();
      if (s.screen === 'game') s.goHome();
      else void CapApp.exitApp();
    }).catch(() => null);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      void sub.then((h) => h?.remove());
      void back.then((h) => h?.remove());
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  if (!ready) return null;
  return screen === 'game' ? <GameScreen /> : <HomeScreen />;
}
