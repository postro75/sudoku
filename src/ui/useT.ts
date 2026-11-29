import { DICTS, TACTIC_NAMES } from '../i18n';
import { useGame } from '../store/gameStore';

export function useT() {
  const lang = useGame((s) => s.settings.lang);
  return { t: DICTS[lang], lang, tactic: (id: string) => TACTIC_NAMES[id]?.[lang] ?? id };
}
