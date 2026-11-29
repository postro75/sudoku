/** Notatki (ołówek) zapisane jako maska bitowa: bit (d-1) = cyfra d. */
export const hasNote = (mask: number, d: number) => (mask & (1 << (d - 1))) !== 0;
export const toggleNote = (mask: number, d: number) => mask ^ (1 << (d - 1));
export const removeNote = (mask: number, d: number) => mask & ~(1 << (d - 1));
export const noteDigits = (mask: number): number[] => {
  const out: number[] = [];
  for (let d = 1; d <= 9; d++) if (hasNote(mask, d)) out.push(d);
  return out;
};
