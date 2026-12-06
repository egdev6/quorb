import { useEffect, useState } from 'react';

const preferenceKey = 'settingsNavCollapsed';
const narrowWindow = () => typeof window !== 'undefined' && window.innerWidth < 760;

export function useSettingsNavCollapse() {
  const [preference, setPreference] = useState(() => {
    try {
      return localStorage.getItem(preferenceKey) === '1';
    } catch {
      return false;
    }
  });

  const [narrow, setNarrow] = useState(narrowWindow);
  const [expandedWhileNarrow, setExpandedWhileNarrow] = useState(false);

  useEffect(() => {
    const update = () => {
      const next = narrowWindow();
      setNarrow(next);
      // Al salir de la ventana estrecha se descarta la excepción temporal.
      if (!next) setExpandedWhileNarrow(false);
    };
    window.addEventListener('resize', update);
    update();
    return () => window.removeEventListener('resize', update);
  }, []);

  const onCollapsedChange = (next: boolean) => {
    if (narrow) {
      setExpandedWhileNarrow(!next);
      return;
    }
    setPreference(next);
    try {
      localStorage.setItem(preferenceKey, next ? '1' : '0');
    } catch {
      /* sin almacenamiento */
    }
  };

  return { collapsed: narrow ? !expandedWhileNarrow : preference, onCollapsedChange };
}
