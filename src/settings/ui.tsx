import { cloneElement, createContext, useContext, useId, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { Button, Field as DsField, Input, Link as DsLink, SectionPanel, Switch } from '@egdev/ui';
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
    // TODO(quorb#355): the drawer kicker keeps the hand-written DS eyebrow class because SectionPanel
    // is a card and the drawer already renders its own header. Migrate in quorb#355 and drop this markup.
    return (
      <div className="q-drawer__section" id={id}>
        {kicker && <p className="eg-eyebrow">{kicker}</p>}
        {children}
      </div>
    );
  }
  return (
    <SectionPanel id={id} className="q-section" title={title} eyebrow={kicker} variant="banded">
      {children}
    </SectionPanel>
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

/** `hint` is plain text, the DS contract. Rich content (code spans, buttons) goes in `aside`,
 *  rendered next to the field instead of inside its description. The DS `Field` Slot preserves
 *  child-first description ids, so the wrapper associates the aside with the control through
 *  `aria-describedby`; the DS hint message (if any) stays associated too. */
export function Field({
  label,
  hint,
  value,
  aside,
  className,
  children,
}: {
  label: string;
  hint?: string;
  value?: string;
  aside?: ReactNode;
  className?: string;
  children: ReactElement;
}) {
  const asideId = useId();
  const childDescribedBy = aside ? (children.props as Record<string, string | undefined>)['aria-describedby'] : undefined;
  const control = aside
    ? cloneElement(children as ReactElement<Record<string, unknown>>, { 'aria-describedby': [childDescribedBy, asideId].filter(Boolean).join(' ') })
    : children;
  // Raw range row (look/alerts sliders, quorb#336/quorb#337): legacy DS composition the vendored CSS
  // still styles (rail, fill via --v). Remove when #351/#347 migrate the sliders to the DS `Slider`.
  const field =
    value !== undefined ? (
      <label className="eg-field eg-field--range">
        <span className="eg-field__label">
          {label}
          <output>{value}</output>
        </span>
        {control}
        {hint && <small className="eg-field__hint">{hint}</small>}
      </label>
    ) : (
      <DsField label={label} hint={hint} className={className}>
        {control}
      </DsField>
    );
  if (!aside) return field;
  // TODO(egdev-design-system#682): FieldMessage.children is `string` in 0.15.0, so rich secondary
  // text (code, links, the reset button) stays in this own-class small with the description treatment.
  return (
    <div className="q-field-stack">
      {field}
      <small className="q-field-aside" id={asideId}>
        {aside}
      </small>
    </div>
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
  aside,
  locale = 'es',
}: {
  id: ScopedSecretKey;
  label: string;
  configured: boolean;
  onSaved: () => void;
  hint?: string;
  aside?: ReactNode;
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
      <Field label={label} hint={msg ?? hint} aside={aside}>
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
