import { memo, useMemo } from 'react';
import { conflicts, isGiven } from '../core/game';
import { boxOf, colOf, rowOf } from '../core/grid';
import { hasNote } from '../core/notes';
import { format } from '../i18n';
import { useGame } from '../store/gameStore';
import { useT } from './useT';

interface CellProps {
  i: number;
  value: number;
  notes: number;
  given: boolean;
  selected: boolean;
  related: boolean;
  same: boolean;
  conflict: boolean;
  wrong: boolean;
  hinted: boolean;
  label: string;
  onSelect: (i: number) => void;
}

const Cell = memo(function Cell(p: CellProps) {
  const cls = ['cell'];
  if (p.given) cls.push('given');
  if (p.related) cls.push('related');
  if (p.same) cls.push('same');
  if (p.selected) cls.push('selected');
  if (p.conflict) cls.push('conflict');
  if (p.wrong) cls.push('wrong');
  if (p.hinted) cls.push('hinted');
  const c = colOf(p.i);
  const r = rowOf(p.i);
  if (c === 2 || c === 5) cls.push('box-right');
  if (r === 2 || r === 5) cls.push('box-bottom');
  return (
    <button
      type="button"
      role="gridcell"
      className={cls.join(' ')}
      aria-label={p.label}
      aria-selected={p.selected}
      data-cell={p.i}
      onClick={() => p.onSelect(p.i)}
    >
      {p.value ? (
        <span className="value">{p.value}</span>
      ) : p.notes ? (
        <span className="notes" aria-hidden="true">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
            <span key={d}>{hasNote(p.notes, d) ? d : ''}</span>
          ))}
        </span>
      ) : null}
    </button>
  );
});

export function Board() {
  const game = useGame((s) => s.game);
  const selected = useGame((s) => s.selected);
  const hint = useGame((s) => s.hint);
  const select = useGame((s) => s.select);
  const showMistakes = useGame((s) => s.settings.showMistakes);
  const highlightSame = useGame((s) => s.settings.highlightSame);
  const { t } = useT();

  const values = game?.values;
  const conflictSet = useMemo(() => (values ? conflicts(values) : new Set<number>()), [values]);
  if (!game) return null;

  const selValue = selected !== null ? game.values[selected] : 0;
  return (
    <div className="board" role="grid" aria-label="Sudoku">
      {game.values.map((v, i) => {
        const related =
          selected !== null &&
          i !== selected &&
          (rowOf(i) === rowOf(selected) || colOf(i) === colOf(selected) || boxOf(i) === boxOf(selected));
        const given = isGiven(game, i);
        const label = `${format(t.cell, { r: rowOf(i) + 1, c: colOf(i) + 1 })}: ${v || t.empty}${given ? `, ${t.given}` : ''}`;
        return (
          <Cell
            key={i}
            i={i}
            value={v}
            notes={game.notes[i]}
            given={given}
            selected={i === selected}
            related={related}
            same={highlightSame && selValue !== 0 && v === selValue && i !== selected}
            conflict={conflictSet.has(i)}
            wrong={!given && v !== 0 && (showMistakes || hint?.kind === 'mistake') && v !== game.solution[i]}
            hinted={hint?.cell === i}
            label={label}
            onSelect={select}
          />
        );
      })}
    </div>
  );
}
