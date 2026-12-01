import { useState } from 'react';
import { Badge, Button, Field, FieldMessage, Input } from '@egdev/ui';
import { t } from '../../i18n';
import { secretKey } from '../../lib/accounts';
import { api } from '../../lib/api';
import type { Locale } from '../../lib/types';

/** Conectar NaN Cloud como la CLI oficial: enlace de un solo uso enviado al correo. */
export function NanConnect({ locale = 'es', connected, onChange, account }: { locale?: Locale; connected: boolean; onChange: () => void; account?: string }) {
  const [email, setEmail] = useState('');
  const [link, setLink] = useState('');
  const [step, setStep] = useState<'email' | 'link'>('email');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
    } catch (e) {
      setMsg(String(e));
    } finally {
      setBusy(false);
    }
  };

  if (connected) {
    return (
      <div className="q-inline">
        <Badge tone="success">
          {t(locale, 'settings.providers.nanConnect.connectedAccount')}
          {msg ? ` · ${msg}` : ''}
        </Badge>
        {/* TODO(egdev-design-system): el DS no tiene variant destructive en Button; consumer request pendiente del mantenedor. */}
        <button
          type="button"
          className="eg-btn eg-btn--destructive eg-btn--sm"
          disabled={busy}
          onClick={() =>
            run(async () => {
              await api.setSecret(account ? secretKey('nan_session', account) : 'nan_session', '');
              onChange();
            })
          }
        >
          {t(locale, 'settings.providers.nanConnect.disconnect')}
        </button>
      </div>
    );
  }

  return (
    <>
      <Field label={t(locale, 'settings.providers.nanConnect.label')} hint={msg ?? t(locale, 'settings.providers.nanConnect.hint')}>
        {step === 'email' ? (
          <Input
            type="email"
            placeholder={t(locale, 'settings.providers.nanConnect.emailPlaceholder')}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        ) : (
          <Input type="text" spellCheck={false} placeholder="https://…nan.builders/…" value={link} onChange={(e) => setLink(e.target.value)} />
        )}
      </Field>
      <div className="q-inline">
        {step === 'email' ? (
          <Button
            variant="primary"
            disabled={busy || !email.includes('@')}
            onClick={() =>
              run(async () => {
                await api.nanLoginRequest(email);
                setStep('link');
                setMsg(t(locale, 'settings.providers.nanConnect.linkSent'));
              })
            }
          >
            {t(locale, 'settings.providers.nanConnect.sendLink')}
          </Button>
        ) : (
          <>
            <Button
              variant="primary"
              disabled={busy || !link.trim()}
              onClick={() =>
                run(async () => {
                  const who = await api.nanLoginComplete(link, account);
                  setMsg(t(locale, 'settings.providers.nanConnect.connectedAs', { who }));
                  setLink('');
                  onChange();
                })
              }
            >
              {t(locale, 'settings.providers.connect')}
            </Button>
            <Button variant="neutral" disabled={busy} onClick={() => setStep('email')}>
              {t(locale, 'settings.providers.nanConnect.back')}
            </Button>
          </>
        )}
      </div>
    </>
  );
}

/** Muestra las respuestas en crudo de la API de NaN con tu key (para depurar). */
export function NanProbe({ locale = 'es' }: { locale?: Locale } = {}) {
  const [out, setOut] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <details className="q-details">
      <summary>{t(locale, 'settings.providers.nanProbe.title')}</summary>
      <Button
        variant="neutral"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            setOut(await api.nanProbe());
          } catch (e) {
            setOut(String(e));
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? t(locale, 'settings.providers.nanProbe.checking') : t(locale, 'settings.providers.nanProbe.run')}
      </Button>
      {out && <pre className="q-pre">{out}</pre>}
    </details>
  );
}

/** Contraseña del dashboard de 9Router: se guarda y se prueba el login a la vez. */
export function NineRouterConnect({
  locale = 'es',
  connected,
  baseUrl,
  onChange,
}: {
  locale?: Locale;
  connected: boolean;
  baseUrl: string;
  onChange: () => void;
}) {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [out, setOut] = useState<string | null>(null);

  const save = async (value: string) => {
    setBusy(true);
    setMsg(null);
    try {
      if (!value.trim()) {
        await api.nineRouterLogout();
        setMsg(t(locale, 'settings.providers.nineRouterConnect.disconnectedMsg'));
      } else {
        // Prueba contra la URL del borrador: si el usuario cambió «Base URL» sin
        // guardar, el login debe ir a esa, no a la persistida (regresión punto 4).
        setOut(await api.nineRouterLogin(value, baseUrl));
        setMsg(t(locale, 'settings.providers.nineRouterConnect.connectedMsg'));
      }
      setPassword('');
      onChange();
    } catch (e) {
      setMsg(String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <details className="q-details" open={!connected}>
      <summary>
        {connected ? t(locale, 'settings.providers.nineRouterConnect.connectedSummary') : t(locale, 'settings.providers.nineRouterConnect.connectSummary')}
      </summary>
      <div className="q-inline">
        <Input
          type="password"
          autoComplete="off"
          spellCheck={false}
          placeholder={
            connected
              ? t(locale, 'settings.providers.nineRouterConnect.placeholderConfigured')
              : t(locale, 'settings.providers.nineRouterConnect.placeholderPassword')
          }
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button variant="primary" disabled={busy || !password.trim()} onClick={() => save(password)}>
          {t(locale, 'settings.providers.nineRouterConnect.saveAndTest')}
        </Button>
        {connected && (
          // TODO(egdev-design-system): el DS no tiene variant destructive en Button; consumer request pendiente del mantenedor.
          <button
            type="button"
            className="eg-btn eg-btn--destructive"
            disabled={busy}
            onClick={() => save('')}
            title={t(locale, 'settings.providers.nineRouterConnect.removeTitle')}
          >
            {t(locale, 'settings.providers.nineRouterConnect.remove')}
          </button>
        )}
      </div>
      <FieldMessage>{msg ?? t(locale, 'settings.providers.nineRouterConnect.hint')}</FieldMessage>
      {out && <pre className="q-pre">{out}</pre>}
    </details>
  );
}
