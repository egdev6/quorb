import { createContext, useContext, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { Button, Field as DsField, Input, Link as DsLink, Switch } from '@egdev/ui';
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
    // TODO(egdev-design-system#624): ModuleCard always renders a status badge.
    // This markup is the registered mitigation until the DS supports a status-free panel.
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
    <div className="q-row">
      <DsField label={label} hint={hint} layout="choice-trailing" className="q-choice-row w-full">
        <Switch checked={checked} onCheckedChange={onChange} />
      </DsField>
    </div>
  );
}

/** Varias filas con interruptor seguidas, separadas por una línea. */
export function Rows({ children }: { children: ReactNode }) {
  return <div className="q-rows">{children}</div>;
}

export function Field({ label, hint, value, children }: { label: string; hint?: ReactNode; value?: string; children: ReactElement }) {
  // DS Field types `hint` as text but renders the message children verbatim; the local API keeps
  // ReactNode hints so callers can inline links and buttons inside the description.
  if (value !== undefined) {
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
  return (
    <DsField label={label} hint={hint as string}>
      {children}
    </DsField>
  );
}

/** Estilo de la pista de un range del DS (--v = parte rellena). */
export const rangeFill = (v: number, min: number, max: number) => ({ '--v': `${((v - min) / (max - min)) * 100}%` }) as CSSProperties;

export function Link({ href, children }: { href: string; children: ReactNode }) {
  return (
    <DsLink asChild arrow={false}>
      <a
        href={href}
        onClick={(e) => {
          e.preventDefault();
          openUrl(href).catch(console.error);
        }}
      >
        {children}
      </a>
    </DsLink>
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
    <div className="q-inline">
      <Field label={label} hint={msg ?? hint}>
        <Input
          type="password"
          autoComplete="off"
          spellCheck={false}
          placeholder={configured ? t(locale, 'settings.common.secretConfigured') : t(locale, 'settings.common.secretPlaceholder')}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </Field>
      <Button type="button" variant="primary" disabled={busy || !value.trim()} onClick={() => save(value)}>
        {t(locale, 'settings.common.save')}
      </Button>
      {configured && (
        <Button type="button" variant="neutral" disabled={busy} onClick={() => save('')} title={t(locale, 'settings.common.deleteKeyTitle')}>
          {t(locale, 'settings.common.remove')}
        </Button>
      )}
    </div>
  );
}
