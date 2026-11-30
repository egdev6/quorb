import { useRef, useState } from 'react';
import { Button, FieldMessage, Kbd, Notice, Table, type TableColumn, type TableRow } from '@egdev/ui';
import { t } from '../i18n';
import { comboFromEvent, prettyCombo } from '../lib/shortcuts';
import type { Locale, ShortcutsConfig } from '../lib/types';
import { Rows, Section, Toggle } from './ui';

type ShortcutEntry = TableRow & {
  label: string;
  value: string;
  onChange: (v: string) => void;
};

/** Celda de atajo: pulsa el botón (o «Cambiar») y teclea la combinación nueva. */
export function ShortcutRow({
  id,
  label,
  value,
  rec,
  onRecord,
  onChange,
  locale = 'es',
}: {
  id: string;
  label: string;
  value: string;
  rec: boolean;
  onRecord: (id: string) => void;
  onChange: (v: string) => void;
  locale?: Locale;
}) {
  const btn = useRef<HTMLButtonElement>(null);
  return (
    <Button asChild variant="neutral" size="sm">
      <button
        ref={btn}
        id={`q-kbd-btn-${id}`}
        type="button"
        className="q-kbd-btn"
        data-recording={rec || undefined}
        aria-label={t(locale, 'settings.shortcuts.rowAria', { label, value: value ? prettyCombo(value) : t(locale, 'settings.shortcuts.missing') })}
        onClick={() => onRecord(id)}
        onBlur={() => onRecord('')}
        onKeyDown={(e) => {
          if (!rec) return;
          e.preventDefault();
          if (e.key === 'Escape') {
            onRecord('');
            return;
          }
          const combo = comboFromEvent(e);
          if (combo) {
            onChange(combo);
            onRecord('');
          }
        }}
      >
        {rec
          ? t(locale, 'settings.shortcuts.recording')
          : value
            ? prettyCombo(value)
                .split(' + ')
                .map((k) => <Kbd key={k}>{k}</Kbd>)
            : t(locale, 'settings.shortcuts.none')}
      </button>
    </Button>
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
        <Notice key={e} tone="danger" size="sm" role="alert" summary={e} />
      ))}
      {warnings.map((w) => (
        <Notice key={w} tone="warning" size="sm" role="status" summary={w} />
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
  const [recId, setRecId] = useState('');
  const rows: ShortcutEntry[] = [
    { id: 'toggle', label: t(locale, 'settings.shortcuts.toggleStrip'), value: shortcuts.toggle, onChange: (v) => onShortcuts({ toggle: v }) },
    { id: 'openPeak', label: t(locale, 'settings.shortcuts.openPeak'), value: shortcuts.openPeak, onChange: (v) => onShortcuts({ openPeak: v }) },
    { id: 'refresh', label: t(locale, 'settings.shortcuts.refreshNow'), value: shortcuts.refresh, onChange: (v) => onShortcuts({ refresh: v }) },
  ];
  const columns: TableColumn<ShortcutEntry>[] = [
    { id: 'action', header: t(locale, 'settings.shortcuts.colAction'), rowHeader: true, cell: (r) => r.label },
    {
      id: 'shortcut',
      header: t(locale, 'settings.shortcuts.colShortcut'),
      cell: (r) => <ShortcutRow id={r.id} label={r.label} value={r.value} rec={recId === r.id} onRecord={setRecId} onChange={r.onChange} locale={locale} />,
    },
    {
      id: 'actions',
      header: t(locale, 'settings.shortcuts.colActions'),
      hideHeader: true,
      format: 'actions',
      cell: (r) => (
        <>
          <Button
            variant="neutral"
            size="sm"
            onClick={() => {
              setRecId(r.id);
              document.getElementById(`q-kbd-btn-${r.id}`)?.focus();
            }}
          >
            {t(locale, 'settings.shortcuts.change')}
          </Button>
          {r.value && (
            <Button variant="neutral" size="sm" onClick={() => r.onChange('')}>
              {t(locale, 'settings.common.remove')}
            </Button>
          )}
        </>
      ),
    },
  ];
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
          <Table size="sm" label={t(locale, 'settings.shortcuts.tableCaption')} hideLabel columns={columns} rows={rows} />
          <ShortcutNotices errors={errors} warnings={warnings} />
          <FieldMessage>{t(locale, 'settings.shortcuts.hint')}</FieldMessage>
        </>
      )}
    </Section>
  );
}
