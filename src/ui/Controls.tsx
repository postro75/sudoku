import { Eraser, Lightbulb, Pencil, Redo2, Undo2 } from 'lucide-react';
import { digitCounts } from '../core/game';
import { format } from '../i18n';
import { useGame } from '../store/gameStore';
import { useT } from './useT';

export function Toolbar() {
  const { t } = useT();
  const s = useGame();
  const g = s.game;
  return (
    <div className="toolbar">
      <button type="button" onClick={s.undo} disabled={!g?.undo.length} aria-label={t.undo}>
        <Undo2 aria-hidden />
        <span>{t.undo}</span>
      </button>
      <button type="button" onClick={s.redo} disabled={!g?.redo.length} aria-label={t.redo}>
        <Redo2 aria-hidden />
        <span>{t.redo}</span>
      </button>
      <button type="button" onClick={s.erase} aria-label={t.erase}>
        <Eraser aria-hidden />
        <span>{t.erase}</span>
      </button>
      <button
        type="button"
        onClick={s.toggleNotesMode}
        aria-pressed={s.notesMode}
        aria-label={t.notes}
        className={s.notesMode ? 'active' : ''}
      >
        <Pencil aria-hidden />
        <span>{t.notes}</span>
        <span className="badge">{s.notesMode ? 'ON' : 'OFF'}</span>
      </button>
      <button type="button" onClick={() => void s.showHint()} aria-label={t.hint}>
        <Lightbulb aria-hidden />
        <span>{t.hint}</span>
      </button>
    </div>
  );
}

export function Keypad() {
  const { t } = useT();
  const game = useGame((s) => s.game);
  const input = useGame((s) => s.input);
  const notesMode = useGame((s) => s.notesMode);
  if (!game) return null;
  const counts = digitCounts(game.values);
  return (
    <div className={`keypad${notesMode ? ' notes-mode' : ''}`}>
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
        const left = Math.max(0, 9 - counts[d]);
        return (
          <button
            type="button"
            key={d}
            className={left === 0 ? 'done' : ''}
            onClick={() => input(d)}
            aria-label={`${d}, ${format(t.remaining, { n: left })}`}
          >
            <span className="digit">{d}</span>
            <span className="left">{left || ''}</span>
          </button>
        );
      })}
    </div>
  );
}
