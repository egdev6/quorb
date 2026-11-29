/** Secciones de Ajustes, una por responsabilidad (rediseño de Quorb en Claude Design).
 *  Los textos de cada una viven en el catálogo (`settings.nav.*` y `settings.pages.*`). */
export const PAGES = [
  { id: 'providers', icon: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z' },
  {
    id: 'look',
    icon: 'M12 2a10 10 0 1 0 0 20c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13-.29-.29-.44-.65-.44-1.13a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.55-2.5 5.55-5.55C21.97 6.01 17.46 2 12 2zM13.5 6.5h0M17.5 10.5h0M8.5 7.5h0M6.5 12.5h0',
  },
  {
    id: 'alerts',
    icon: 'M10.27 21a2 2 0 0 0 3.46 0M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.96 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.41 5.96-2.74 7.33',
  },
  { id: 'shortcuts', icon: 'M2 4h20v16H2zM6 8h0M10 8h0M14 8h0M18 8h0M8 12h0M12 12h0M16 12h0M7 16h10' },
  { id: 'updates', icon: 'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5' },
] as const;

export type PageId = (typeof PAGES)[number]['id'];
const isPage = (v: unknown): v is PageId => PAGES.some((p) => p.id === v);

export function loadSection(): PageId {
  try {
    const v = localStorage.getItem('settingsSection');
    return isPage(v) ? v : 'providers';
  } catch {
    return 'providers';
  }
}
