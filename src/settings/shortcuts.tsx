import { Button, FieldMessage, Notice, ShortcutRecorder, Table, type ShortcutModifier, type TableColumn, type TableRow } from '@egdev/ui';
import { t } from '../i18n';
import { comboToRecorder, isMacLike, recorderToCombo } from '../lib/shortcuts';
import type { Locale, ShortcutsConfig } from '../lib/types';
import { Rows, Section, Toggle } from './ui';

type ShortcutEntry = TableRow & {
  label: string;
  value: string;
  onChange: (v: string) => void;
};

// Etiquetas de modificador para las keycaps del ShortcutRecorder: en macOS los
// símbolos del sistema (igual que prettyCombo); fuera, «Win» en vez de «Super».
const MOD_LABELS: Record<ShortcutModifier, string> = { ctrl: 'Ctrl', alt: 'Alt', shift: 'Shift', meta: 'Win' };
const MAC_MOD_LABELS: Record<ShortcutModifier, string> = { ctrl: '⌃', alt: '⌥', shift: '⇧', meta: '⌘' };

/** Celda de atajo: `ShortcutRecorder` del DS. La conversión al formato guardado
 *  («Ctrl+Alt+U») vive aquí, del lado de la app; el componente graba, valida,
 *  cancela con Esc o al perder el foco, y anuncia los cambios a lectores de
 *  pantalla. El `id` recae en el botón de grabar para que «Cambiar» lo active. */
export function ShortcutRow({ id, value, onChange, locale = 'es' }: { id: string; value: string; onChange: (v: string) => void; locale?: Locale }) {
  const mac = isMacLike();
  return (
    <ShortcutRecorder
      id={`q-rec-${id}`}
      value={comboToRecorder(value)}
      onValueChange={(v) => onChange(recorderToCombo(v))}
      messages={{
        record: t(locale, 'settings.shortcuts.record'),
        clear: t(locale, 'settings.common.remove'),
        empty: t(locale, 'settings.shortcuts.none'),
        recording: t(locale, 'settings.shortcuts.recording'),
        invalid: t(locale, 'settings.shortcuts.invalid'),
        canceled: t(locale, 'settings.shortcuts.canceled'),
        captured: t(locale, 'settings.shortcuts.captured'),
        modifierLabel: (m) => (mac ? MAC_MOD_LABELS[m] : MOD_LABELS[m]),
      }}
    />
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
      cell: (r) => <ShortcutRow id={r.id} value={r.value} onChange={r.onChange} locale={locale} />,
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
              // El id del ShortcutRecorder recae en su botón de grabar.
              document.getElementById(`q-rec-${r.id}`)?.click();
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
