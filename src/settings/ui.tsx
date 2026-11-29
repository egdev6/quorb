import { createContext, useContext, useState, type CSSProperties, type ReactNode } from 'react';
import { openUrl } from '@tauri-apps/plugin-opener';
import { t } from '../i18n';
import { api } from '../lib/api';
import { keyringErrorHint } from '../lib/keyring-message';
import type { Locale, ScopedSecretKey } from '../lib/types';

/** Dentro del panel lateral de un proveedor, las secciones no repiten su tarjeta: el título va en la cabecera del panel. */
export const InDrawer = createContext(false);

export function Section({ title, kicker, id, children }: { title: string; kicker?: string; id?: string; children: ReactNode }) {
  const inDrawer = useContext(InDrawer);
  if (inDrawer) {
    return (
      <div className="q-drawer__section" id={id}>
        {kicker && <p className="eg-eyebrow">{kicker}</p>}
        {children}
      </div>
    );
  }
  return (
    <section className="eg-module-card eg-module-card--banded q-section" id={id} aria-label={title}>
      <div className="eg-module-card__head">
        <div className="q-section__titles">
          {kicker && <p className="eg-eyebrow">{kicker}</p>}
          <h2>{title}</h2>
        </div>
      </div>
      <div className="eg-module-card__body">{children}</div>
    </section>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="q-row">
      <span className="q-row__text">
        <span className="q-row__label">{label}</span>
        {hint && <span className="q-row__hint">{hint}</span>}
      </span>
      <span className="eg-check eg-check--switch">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      </span>
    </label>
  );
}

/** Varias filas con interruptor seguidas, separadas por una línea. */
export function Rows({ children }: { children: ReactNode }) {
  return <div className="q-rows">{children}</div>;
}

export function Field({ label, hint, value, children }: { label: string; hint?: ReactNode; value?: ReactNode; children: ReactNode }) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the control is passed in as children and stays wrapped by this label.
    <label className={`eg-field${value != null ? ' eg-field--range' : ''}`}>
      <span className="eg-field__label">
        {label}
        {value != null && <output>{value}</output>}
      </span>
      {children}
      {hint && <small className="eg-field__hint">{hint}</small>}
    </label>
  );
}

/** Estilo de la pista de un range del DS (--v = parte rellena). */
export const rangeFill = (v: number, min: number, max: number) => ({ '--v': `${((v - min) / (max - min)) * 100}%` }) as CSSProperties;

export function Link({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        openUrl(href).catch(console.error);
      }}
    >
      {children}
    </a>
  );
}

export function SecretInput({
  id,
  label,
  configured,
  onSaved,
  hint,
  locale = 'es',
}: {
  id: ScopedSecretKey;
  label: string;
  configured: boolean;
  onSaved: () => void;
  hint?: ReactNode;
  locale?: Locale;
}) {
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const save = async (v: string) => {
    setBusy(true);
    setMsg(null);
    try {
      await api.setSecret(id, v);
      setValue('');
      setMsg(v ? t(locale, 'settings.common.keyringSaved') : t(locale, 'settings.common.keyringRemoved'));
      onSaved();
    } catch (e) {
      // Si el backend falla por falta de llavero (Secret Service / libsecret en
      // Linux), muestra un mensaje accionable en vez del error técnico crudo.
      setMsg(keyringErrorHint(e) ?? String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Field label={label} hint={msg ?? hint}>
      <div className="q-inline">
        <input
          type="password"
          autoComplete="off"
          spellCheck={false}
          placeholder={configured ? t(locale, 'settings.common.secretConfigured') : t(locale, 'settings.common.secretPlaceholder')}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <button type="button" className="eg-btn eg-btn--primary" disabled={busy || !value.trim()} onClick={() => save(value)}>
          {t(locale, 'settings.common.save')}
        </button>
        {configured && (
          <button
            type="button"
            className="eg-btn eg-btn--destructive"
            disabled={busy}
            onClick={() => save('')}
            title={t(locale, 'settings.common.deleteKeyTitle')}
          >
            {t(locale, 'settings.common.remove')}
          </button>
        )}
      </div>
    </Field>
  );
}
