export const numOrNull = (s: string) => {
  const n = Number(s.replace(',', '.'));
  return s.trim() === '' || Number.isNaN(n) ? null : n;
};
export const strOrNull = (s: string) => (s.trim() === '' ? null : s);
