import { useRef, useState } from 'react';
import { t } from '../i18n';
import { comboFromEvent, prettyCombo } from '../lib/shortcuts';
import type { Locale, ShortcutsConfig } from '../lib/types';
import { Rows, Section, Toggle } from './ui';

/** Fila de la tabla de atajos: pulsa el atajo (o «Cambiar») y teclea la combinación nueva. */
export function ShortcutRow({ label, value, onChange, locale = 'es' }: { label: string; value: string; onChange: (v: string) => void; locale?: Locale }) {
  const [rec, setRec] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  return (
    <tr>
      <th scope="row">{label}</th>
      <td>
        <button
          ref={btn}
          type="button"
          className="q-kbd-btn"
          data-recording={rec || undefined}
          aria-label={t(locale, 'settings.shortcuts.rowAria', { label, value: value ? prettyCombo(value) : t(locale, 'settings.shortcuts.missing') })}
          onClick={() => setRec(true)}
          onBlur={() => setRec(false)}
          onKeyDown={(e) => {
            if (!rec) return;
            e.preventDefault();
            if (e.key === 'Escape') {
              setRec(false);
              return;
            }
            const combo = comboFromEvent(e);
            if (combo) {
              onChange(combo);
              setRec(false);
            }
          }}
        >
          {rec
            ? t(locale, 'settings.shortcuts.recording')
            : value
              ? prettyCombo(value)
                  .split(' + ')
                  .map((k) => (
                    <kbd key={k} className="eg-kbd">
                      {k}
                    </kbd>
                  ))
              : t(locale, 'settings.shortcuts.none')}
        </button>
      </td>
      <td className="eg-table__acts">
        <button
          type="button"
          className="eg-btn eg-btn--ghost eg-btn--sm"
          onClick={() => {
            setRec(true);
            btn.current?.focus();
          }}
        >
          {t(locale, 'settings.shortcuts.change')}
        </button>
        {value && (
          <button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={() => onChange('')}>
            {t(locale, 'settings.common.remove')}
          </button>
        )}
      </td>
    </tr>
  );
}

/** Errores y avisos del último registro de atajos, para el panel de «Atajos».
 *  Extraída igual que SettingsNav para poder renderizarla en pruebas sin montar
 *  la ventana completa. Los errores son fallos de registro (rojo, alert); los
 *  avisos son degradación informada — p. ej. registro vía X11/XWayland bajo
 *  Wayland (#181) — y se muestran neutros, sin afirmar activación. */
export function ShortcutNotices({ errors, warnings }: { errors: string[]; warnings: string[] }) {
  return (
    <>
      {errors.map((e) => (
        <div key={e} className="eg-notice eg-notice--danger eg-notice--sm" role="alert">
          <span className="eg-notice__text">{e}</span>
        </div>
      ))}
      {warnings.map((w) => (
        <div key={w} className="eg-notice eg-notice--warning eg-notice--sm" role="status">
          <span className="eg-notice__text">{w}</span>
        </div>
      ))}
    </>
  );
}

/** Sección «Atajos»: interruptor global, tabla de atajos y avisos del registro.
 *  Extraída por el mismo motivo que LookSection. */
export function ShortcutsSection({
  locale,
  shortcuts,
  onShortcuts,
  errors,
  warnings,
}: {
  locale: Locale;
  shortcuts: ShortcutsConfig;
  onShortcuts: (patch: Partial<ShortcutsConfig>) => void;
  errors: string[];
  warnings: string[];
}) {
  return (
    <Section title={t(locale, 'settings.shortcuts.title')}>
      <Rows>
        <Toggle
          label={t(locale, 'settings.shortcuts.enable')}
          hint={t(locale, 'settings.shortcuts.enableHint')}
          checked={shortcuts.enabled}
          onChange={(v) => onShortcuts({ enabled: v })}
        />
      </Rows>
      {shortcuts.enabled && (
        <>
          <div className="eg-table-wrap">
            <table className="eg-table eg-table--compact">
              <caption className="q-sr">{t(locale, 'settings.shortcuts.tableCaption')}</caption>
              <thead>
                <tr>
                  <th scope="col">{t(locale, 'settings.shortcuts.colAction')}</th>
                  <th scope="col">{t(locale, 'settings.shortcuts.colShortcut')}</th>
                  <th scope="col" className="eg-table__acts">
                    <span className="q-sr">{t(locale, 'settings.shortcuts.colActions')}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                <ShortcutRow
                  locale={locale}
                  label={t(locale, 'settings.shortcuts.toggleStrip')}
                  value={shortcuts.toggle}
                  onChange={(v) => onShortcuts({ toggle: v })}
                />
                <ShortcutRow
                  locale={locale}
                  label={t(locale, 'settings.shortcuts.openPeak')}
                  value={shortcuts.openPeak}
                  onChange={(v) => onShortcuts({ openPeak: v })}
                />
                <ShortcutRow
                  locale={locale}
                  label={t(locale, 'settings.shortcuts.refreshNow')}
                  value={shortcuts.refresh}
                  onChange={(v) => onShortcuts({ refresh: v })}
                />
              </tbody>
            </table>
          </div>
          <ShortcutNotices errors={errors} warnings={warnings} />
          <small className="eg-field__hint">{t(locale, 'settings.shortcuts.hint')}</small>
        </>
      )}
    </Section>
  );
}
