import type { CSSProperties } from 'react';
import { ProviderLogo } from '../components/ProviderLogo';
import { t, type MessageKey } from '../i18n';
import { ACCENT_PRESETS, DEFAULT_ACCENT, derivePalette, normalizeHex } from '../lib/palette';
import { ORB_SIZE, type AppConfig, type Locale } from '../lib/types';
import { Field, Rows, Section, Toggle, rangeFill } from './ui';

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
  return (
    <>
      <Section title={t(locale, 'settings.look.rings')}>
        <div className="q-preview">
          <span
            className="eg-gauge"
            role="img"
            aria-label={t(locale, 'settings.look.previewAria', { size: cfg.orbSize })}
            style={{ '--size': `${cfg.orbSize}px` } as CSSProperties}
          >
            <span className="eg-gauge__ring" style={{ '--p': 0.82 } as CSSProperties} />
            {!cfg.compact && <span className="eg-gauge__ring" style={{ '--p': 0.46 } as CSSProperties} />}
            {!cfg.compact && cfg.orbSize >= 40 && <span className="eg-gauge__ring" style={{ '--p': 0.31 } as CSSProperties} />}
            <span className="eg-gauge__logo logo">
              <ProviderLogo id="claude" name="Claude" />
            </span>
          </span>
          <Field
            label={t(locale, 'settings.look.ringSize')}
            value={`${cfg.orbSize} px`}
            aside={
              <button type="button" className="q-link" onClick={() => onOrbSize(ORB_SIZE.default)}>
                {t(locale, 'settings.look.resetSize', { size: ORB_SIZE.default })}
              </button>
            }
          >
            <input
              type="range"
              min={ORB_SIZE.min}
              max={ORB_SIZE.max}
              step={2}
              value={cfg.orbSize}
              style={rangeFill(cfg.orbSize, ORB_SIZE.min, ORB_SIZE.max)}
              onChange={(e) => onOrbSize(Number(e.target.value))}
            />
          </Field>
        </div>
        <div className="eg-field">
          <span className="eg-field__label">{t(locale, 'settings.look.accent')}</span>
          <div className="q-swatches">
            {ACCENT_PRESETS.map((c) => (
              <button
                key={c}
                type="button"
                className="q-swatch"
                style={{ background: c }}
                aria-label={t(locale, 'settings.look.useSwatch', { color: c })}
                aria-pressed={normalizeHex(cfg.accentColor) === c}
                onClick={() => onAccent(c)}
              />
            ))}
            <label className="q-swatch q-swatch--picker" title={t(locale, 'settings.look.pickAnyColor')}>
              <input type="color" value={normalizeHex(cfg.accentColor)} onChange={(e) => onAccent(e.target.value)} />
              <span aria-hidden="true">+</span>
            </label>
          </div>
          <span className="q-palette" role="img" aria-label={t(locale, 'settings.look.palette')}>
            {palette.map((c, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: positional list with a fixed order that is never reordered or filtered; the index is its identity.
              <span key={i}>
                <i style={{ background: c }} />
                {c}
              </span>
            ))}
          </span>
          <small className="eg-field__hint">
            {t(locale, 'settings.look.accentHint')}{' '}
            <button type="button" className="q-link" onClick={() => onAccent(DEFAULT_ACCENT)}>
              {t(locale, 'settings.look.resetEgdevRed')}
            </button>
          </small>
        </div>
        <Field label={t(locale, 'settings.look.stripOpacity')} value={`${Math.round(cfg.opacity * 100)} %`}>
          <input
            type="range"
            min={0.3}
            max={1}
            step={0.02}
            value={cfg.opacity}
            style={rangeFill(cfg.opacity, 0.3, 1)}
            onChange={(e) => onLiveChange({ opacity: Number(e.target.value) })}
          />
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
        <div className="eg-field">
          <span className="eg-field__label" id="lb-edge">
            {t(locale, 'settings.look.edge')}
          </span>
          <div className="q-chips" role="radiogroup" aria-labelledby="lb-edge">
            {EDGES.map((e) => (
              // biome-ignore lint/a11y/useSemanticElements: segmented chip control styled as buttons inside a radiogroup; a native radio input would change its structure and styling.
              <button
                key={e.id}
                type="button"
                role="radio"
                aria-checked={cfg.dockEdge === e.id}
                className={`eg-chip${cfg.dockEdge === e.id ? ' is-active' : ''}`}
                onClick={() => onLiveChange({ dockEdge: e.id })}
              >
                {t(locale, e.key)}
              </button>
            ))}
          </div>
          <small className="eg-field__hint">{t(locale, 'settings.look.dragHint')}</small>
        </div>
        <Field label={t(locale, 'settings.look.dockPosition')} value={`${Math.round(cfg.dockOffset * 100)} %`}>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={cfg.dockOffset}
            style={rangeFill(cfg.dockOffset, 0, 1)}
            onChange={(e) => onLiveChange({ dockOffset: Number(e.target.value) })}
          />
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
          <div className="eg-field" role="alert">
            <span className="eg-field__label">{t(locale, 'settings.look.liveError')}</span>
            <small className="eg-field__hint">{liveError}</small>
            <button type="button" className="q-link" onClick={onRetry}>
              {t(locale, 'settings.common.retry')}
            </button>
          </div>
        )}
      </Section>
    </>
  );
}
