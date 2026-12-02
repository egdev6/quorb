import type { CSSProperties } from 'react';
import { Button, ColorSwatchGroup, Field, FieldMessage, Gauge, Notice, RadioGroup, Slider } from '@egdev/ui';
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
  // TODO(egdev-design-system#677): Gauge admite un solo arco; el anillo interior al 46% se compone a mano.
  // TODO(egdev-design-system#677): Gauge admite un solo arco; el anillo interior al 31% se compone a mano.
  return (
    <>
      <Section title={t(locale, 'settings.look.rings')}>
        <div className="q-preview">
          <div className="q-gauge-stack" style={{ '--q-gauge-size': `${cfg.orbSize}px` } as CSSProperties}>
            <Gauge
              label={t(locale, 'settings.look.previewAria', { size: cfg.orbSize })}
              value={82}
              size={cfg.orbSize}
              center={
                <span className="logo q-gauge-logo">
                  <ProviderLogo id="claude" name="Claude" />
                </span>
              }
            />
            {/* anillos compuestos a mano: ver TODO(egdev-design-system#677) arriba */}
            {!cfg.compact && <span aria-hidden="true" className="eg-gauge__ring q-gauge-ring--2" style={{ '--p': 0.46 } as CSSProperties} />}
            {!cfg.compact && cfg.orbSize >= 40 && (
              <span aria-hidden="true" className="eg-gauge__ring q-gauge-ring--3" style={{ '--p': 0.31 } as CSSProperties} />
            )}
          </div>
          <Field className="q-slider-row q-preview-field" label={ringSizeLabel} readout={`${cfg.orbSize} px`}>
            <Slider label={ringSizeLabel} min={ORB_SIZE.min} max={ORB_SIZE.max} step={2} value={cfg.orbSize} onValueChange={onOrbSize} />
          </Field>
          <Button variant="neutral" size="sm" onClick={() => onOrbSize(ORB_SIZE.default)}>
            {t(locale, 'settings.look.resetSize', { size: ORB_SIZE.default })}
          </Button>
        </div>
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
        <Button variant="neutral" size="sm" onClick={() => onAccent(DEFAULT_ACCENT)}>
          {t(locale, 'settings.look.resetEgdevRed')}
        </Button>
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
