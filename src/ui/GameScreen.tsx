import { ChevronLeft, Pause, Play } from 'lucide-react';
import { useEffect } from 'react';
import { format } from '../i18n';
import { useGame } from '../store/gameStore';
import { Board } from './Board';
import { Keypad, Toolbar } from './Controls';
import { formatTime } from './format';
import { HelpButton } from './HelpButton';
import { getOpenHelp } from './openHelp';
import { useT } from './useT';

function useTimer() {
  const tick = useGame((s) => s.tick);
  useEffect(() => {
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      if (!getOpenHelp()) tick(now - last);
      last = now;
    }, 250);
    return () => clearInterval(id);
  }, [tick]);
}

function useKeyboard() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = useGame.getState();
      if (s.screen !== 'game' || s.paused || getOpenHelp()) return;
      if (/^[1-9]$/.test(e.key)) s.input(Number(e.key));
      else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') s.erase();
      else if (e.key === 'ArrowUp') s.moveSelection(-1, 0);
      else if (e.key === 'ArrowDown') s.moveSelection(1, 0);
      else if (e.key === 'ArrowLeft') s.moveSelection(0, -1);
      else if (e.key === 'ArrowRight') s.moveSelection(0, 1);
      else if (e.key === 'n' || e.key === 'N') s.toggleNotesMode();
      else if ((e.ctrlKey || e.metaKey) && e.key === 'z') s.undo();
      else if ((e.ctrlKey || e.metaKey) && e.key === 'y') s.redo();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

function HintBar() {
  const { t, tactic } = useT();
  const hint = useGame((s) => s.hint);
  const apply = useGame((s) => s.applyHint);
  const dismiss = useGame((s) => s.dismissHint);
  if (!hint) return null;
  const text =
    hint.kind === 'mistake'
      ? t.hintMistake
      : hint.kind === 'reveal'
        ? format(t.hintReveal, { d: hint.digit })
        : format(t.hintTechnique, { t: tactic(hint.tactic) });
  return (
    <div className="hintbar" role="status">
      <p>{text}</p>
      <div>
        <button type="button" onClick={dismiss}>
          {t.close}
        </button>
        <button type="button" className="primary" onClick={apply}>
          {t.apply}
        </button>
      </div>
    </div>
  );
}

function CompletedOverlay() {
  const { t } = useT();
  const game = useGame((s) => s.game);
  const newRecord = useGame((s) => s.newRecord);
  const best = useGame((s) => (s.game ? s.stats[s.game.level].bestMs : null));
  const startGame = useGame((s) => s.startGame);
  const goHome = useGame((s) => s.goHome);
  if (!game?.completed) return null;
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="solved-title">
      <div className="sheet">
        <h2 id="solved-title">{t.solved}</h2>
        {newRecord && <p className="record">{t.newRecord}</p>}
        <dl>
          <dt>{t.time}</dt>
          <dd data-testid="final-time">{formatTime(game.elapsedMs)}</dd>
          <dt>{t.bestTime}</dt>
          <dd>{best !== null ? formatTime(best) : '–'}</dd>
          <dt>{t.mistakes}</dt>
          <dd>{game.mistakes}</dd>
          <dt>{t.hintsUsed}</dt>
          <dd>{game.hintsUsed}</dd>
        </dl>
        <button type="button" className="primary" onClick={() => void startGame(game.level)}>
          {t.playAgain}
        </button>
        <button type="button" onClick={goHome}>
          {t.home}
        </button>
      </div>
    </div>
  );
}

export function GameScreen() {
  const { t } = useT();
  const game = useGame((s) => s.game);
  const loading = useGame((s) => s.loading);
  const paused = useGame((s) => s.paused);
  const pause = useGame((s) => s.pause);
  const resume = useGame((s) => s.resume);
  const goHome = useGame((s) => s.goHome);
  useTimer();
  useKeyboard();

  return (
    <main className="game">
      <header className="topbar">
        <button type="button" className="icon" onClick={goHome} aria-label={t.back}>
          <ChevronLeft aria-hidden />
        </button>
        <div className="title">
          <span className="level">{game ? t.level[game.level] : ''}</span>
          <span className="timer" data-testid="timer">
            {formatTime(game?.elapsedMs ?? 0)}
          </span>
        </div>
        <div className="topbar-actions">
          <HelpButton icon />
          <button
            type="button"
            className="icon"
            onClick={paused ? resume : pause}
            aria-label={paused ? t.resume : t.pause}
            disabled={!game || game.completed}
          >
            {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
          </button>
        </div>
      </header>

      {loading || !game ? (
        <p className="loading">{t.loading}</p>
      ) : (
        <>
          <div className="board-wrap">
            <Board />
            {paused && (
              <button type="button" className="paused-cover" onClick={resume}>
                <Play aria-hidden />
                <span>{t.paused}</span>
                <span className="small">{t.resume}</span>
              </button>
            )}
          </div>
          <HintBar />
          <Toolbar />
          <Keypad />
          <CompletedOverlay />
        </>
      )}
    </main>
  );
}
