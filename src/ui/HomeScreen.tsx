import { Play } from 'lucide-react';
import { LEVELS } from '../core/types';
import { useGame } from '../store/gameStore';
import { formatTime } from './format';
import { HelpButton } from './HelpButton';
import { useT } from './useT';

export function HomeScreen() {
  const { t } = useT();
  const game = useGame((s) => s.game);
  const stats = useGame((s) => s.stats);
  const startGame = useGame((s) => s.startGame);
  const continueGame = useGame((s) => s.continueGame);
  const lang = useGame((s) => s.settings.lang);
  const updateSettings = useGame((s) => s.updateSettings);

  return (
    <main className="home">
      <h1>{t.appName}</h1>
      {game && !game.completed && (
        <button type="button" className="primary continue" onClick={continueGame}>
          <Play aria-hidden />
          <span>
            {t.continue}
            <small>
              {t.level[game.level]} · {formatTime(game.elapsedMs)}
            </small>
          </span>
        </button>
      )}
      <h2>{t.newGame}</h2>
      <div className="levels">
        {LEVELS.map((l) => (
          <button type="button" key={l} onClick={() => void startGame(l)} data-level={l}>
            <span>{t.level[l]}</span>
            <small>{stats[l].bestMs !== null ? `${t.bestTime}: ${formatTime(stats[l].bestMs!)}` : ' '}</small>
          </button>
        ))}
      </div>
      <HelpButton />
      <button
        type="button"
        className="lang"
        onClick={() => updateSettings({ lang: lang === 'pl' ? 'en' : 'pl' })}
        aria-label="Język / Language"
      >
        {lang === 'pl' ? 'English' : 'Polski'}
      </button>
    </main>
  );
}
