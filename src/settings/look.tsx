import { Button, ColorSwatchGroup, Field, FieldMessage, GaugeGroup, type GaugeGroupItems, Notice, RadioGroup, Slider } from '@egdev/ui';
import { ProviderLogo } from '../components/ProviderLogo';
import { t, type MessageKey } from '../i18n';
import { ACCENT_PRESETS, DEFAULT_ACCENT, derivePalette, normalizeHex } from '../lib/palette';
import { ORB_SIZE, type AppConfig, type Locale } from '../lib/types';
import { Rows, Section, Toggle } from './ui';

const EDGES: { id: AppConfig['dockEdge']; key: MessageKey }[] = [
  { id: 'left', key: 'settings.look.edgeLeft' },
  { id: 'right', key: 'settings.look.edgeRight' },
  { id: 'top', key: 'settings.look.edgeTop' },
  { id: 'bottom', key: 'settings.look.edgeBottom' },
];

/** Sección «Apariencia»: anillos, color de acento y tira. Extraída igual que
 *  SettingsNav para poder renderizarla en pruebas de i18n con el locale
 *  explícito sin montar la ventana completa. */
export function LookSection({
  locale,
  cfg,
  liveError,
  onOrbSize,
  onAccent,
  onLiveChange,
  onRetry,
}: {
  locale: Locale;
  cfg: AppConfig;
  liveError: string | null;
  onOrbSize: (v: number) => void;
  onAccent: (hex: string) => void;
  onLiveChange: (patch: Partial<AppConfig>) => void;
  onRetry: () => void;
}) {
  const palette = derivePalette(cfg.accentColor);
  // El DS exige label tanto en Field como en Slider: se calcula una vez.
  const ringSizeLabel = t(locale, 'settings.look.ringSize');
  const opacityLabel = t(locale, 'settings.look.stripOpacity');
  const dockPositionLabel = t(locale, 'settings.look.dockPosition');
  const previewLabel = t(locale, 'settings.look.previewAria', { size: cfg.orbSize });
  // Mismas lecturas que en main: 1 anillo en «Círculos pequeños», 2 con tamaño < 40 y 3 en el resto.
  const ringValues = cfg.compact ? [82] : cfg.orbSize < 40 ? [82, 46] : [82, 46, 31];
  // valueText: son lecturas de muestra, no medidas reales (el lector anuncia «Anillo 1: valor de muestra»).
  const ringItem = (value: number, i: number) => ({
    label: t(locale, 'settings.look.previewRing', { n: i + 1 }),
    value,
    valueText: t(locale, 'settings.look.previewSample'),
  });
  const ringItems: GaugeGroupItems =
    ringValues.length === 1
      ? [ringItem(ringValues[0], 0)]
      : ringValues.length === 2
        ? [ringItem(ringValues[0], 0), ringItem(ringValues[1], 1)]
        : [ringItem(ringValues[0], 0), ringItem(ringValues[1], 1), ringItem(ringValues[2], 2)];
  return (
    <>
      <Section title={t(locale, 'settings.look.rings')}>
        <div className="q-preview">
          <GaugeGroup
            label={previewLabel}
            items={ringItems}
            size={cfg.orbSize}
            hideList
            center={
              // TODO(egdev-design-system#710): con 3 anillos el centro queda a ~1/3 del pozo y el logo
              // se ve mucho más pequeño que en main, donde llena el hueco. Igualar cuando #710
              // (tamaño del contenido de `center`) llegue en una release del DS.
              <span className="logo">
                <ProviderLogo id="claude" name="Claude" />
              </span>
            }
          />
          <div className="q-preview-field">
            <Field className="q-slider-row" label={ringSizeLabel} readout={`${cfg.orbSize} px`}>
              <Slider label={ringSizeLabel} min={ORB_SIZE.min} max={ORB_SIZE.max} step={2} value={cfg.orbSize} onValueChange={onOrbSize} />
            </Field>
          </div>
          <Button variant="neutral" size="sm" onClick={() => onOrbSize(ORB_SIZE.default)}>
            {t(locale, 'settings.look.resetSize', { size: ORB_SIZE.default })}
          </Button>
        </div>
        {/* TODO(egdev-design-system#710): swatches aceptados tal cual (48 px y la fila envuelve,
         * y cada opción muestra la línea «label: valor»). Retirar este comentario cuando #710
         * (tamaño/densidad configurable y línea de etiqueta opcional) esté en una release del DS. */}
        <ColorSwatchGroup
          label={t(locale, 'settings.look.accent')}
          options={ACCENT_PRESETS.map((c) => ({ value: c, label: t(locale, 'settings.look.useSwatch', { color: c }) }))}
          value={normalizeHex(cfg.accentColor)}
          onValueChange={onAccent}
          customLabel={t(locale, 'settings.look.pickAnyColor')}
        />
        <span className="q-palette" role="img" aria-label={t(locale, 'settings.look.palette')}>
          {palette.map((c, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: positional list with a fixed order that is never reordered or filtered; the index is its identity.
            <span key={i}>
              <i style={{ background: c }} />
              {c}
            </span>
          ))}
        </span>
        <FieldMessage>{t(locale, 'settings.look.accentHint')}</FieldMessage>
        <div className="q-reset-row">
          <Button variant="neutral" size="sm" onClick={() => onAccent(DEFAULT_ACCENT)}>
            {t(locale, 'settings.look.resetEgdevRed')}
          </Button>
        </div>
        <Field className="q-slider-row" label={opacityLabel} readout={`${Math.round(cfg.opacity * 100)} %`}>
          <Slider label={opacityLabel} min={0.3} max={1} step={0.02} value={cfg.opacity} onValueChange={(v) => onLiveChange({ opacity: v })} />
        </Field>
        <Rows>
          <Toggle
            label={t(locale, 'settings.look.compact')}
            hint={t(locale, 'settings.look.compactHint')}
            checked={cfg.compact}
            onChange={(v) => onLiveChange({ compact: v })}
          />
          <Toggle
            label={t(locale, 'settings.look.showResets')}
            hint={t(locale, 'settings.look.showResetsHint')}
            checked={cfg.showResets ?? true}
            onChange={(v) => onLiveChange({ showResets: v })}
          />
        </Rows>
      </Section>

      <Section title={t(locale, 'settings.look.strip')}>
        <RadioGroup
          label={t(locale, 'settings.look.edge')}
          orientation="horizontal"
          options={EDGES.map((e) => ({ value: e.id, label: t(locale, e.key) }))}
          value={cfg.dockEdge}
          onValueChange={(v) => onLiveChange({ dockEdge: v as AppConfig['dockEdge'] })}
        />
        <FieldMessage>{t(locale, 'settings.look.dragHint')}</FieldMessage>
        <Field className="q-slider-row" label={dockPositionLabel} readout={`${Math.round(cfg.dockOffset * 100)} %`}>
          <Slider label={dockPositionLabel} min={0} max={1} step={0.01} value={cfg.dockOffset} onValueChange={(v) => onLiveChange({ dockOffset: v })} />
        </Field>
        <Rows>
          <Toggle
            label={t(locale, 'settings.look.autoHide')}
            hint={t(locale, 'settings.look.autoHideHint')}
            checked={cfg.autoHide}
            onChange={(v) => onLiveChange({ autoHide: v })}
          />
          <Toggle
            label={t(locale, 'settings.look.alwaysOnTop')}
            hint={t(locale, 'settings.look.alwaysOnTopHint')}
            checked={cfg.alwaysOnTop}
            onChange={(v) => onLiveChange({ alwaysOnTop: v })}
          />
        </Rows>
        {liveError && (
          <Notice
            tone="danger"
            size="sm"
            summary={t(locale, 'settings.look.liveError')}
            actions={
              <Button variant="neutral" size="sm" onClick={onRetry}>
                {t(locale, 'settings.common.retry')}
              </Button>
            }
          >
            {liveError}
          </Notice>
        )}
      </Section>
    </>
  );
}
