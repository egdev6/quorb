import { useState } from 'react';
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
        <span className="eg-status eg-status--success">
          {t(locale, 'settings.providers.nanConnect.connectedAccount')}
          {msg ? ` · ${msg}` : ''}
        </span>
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
    <div className="eg-field">
      <span className="eg-field__label">{t(locale, 'settings.providers.nanConnect.label')}</span>
      {step === 'email' ? (
        <div className="q-inline">
          <input
            type="email"
            placeholder={t(locale, 'settings.providers.nanConnect.emailPlaceholder')}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button
            type="button"
            className="eg-btn eg-btn--primary"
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
          </button>
        </div>
      ) : (
        <div className="q-inline">
          <input type="text" spellCheck={false} placeholder="https://…nan.builders/…" value={link} onChange={(e) => setLink(e.target.value)} />
          <button
            type="button"
            className="eg-btn eg-btn--primary"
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
          </button>
          <button type="button" className="eg-btn eg-btn--ghost" disabled={busy} onClick={() => setStep('email')}>
            {t(locale, 'settings.providers.nanConnect.back')}
          </button>
        </div>
      )}
      <small className="eg-field__hint">{msg ?? t(locale, 'settings.providers.nanConnect.hint')}</small>
    </div>
  );
}

/** Muestra las respuestas en crudo de la API de NaN con tu key (para depurar). */
export function NanProbe({ locale = 'es' }: { locale?: Locale } = {}) {
  const [out, setOut] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <details className="q-details">
      <summary>{t(locale, 'settings.providers.nanProbe.title')}</summary>
      <button
        type="button"
        className="eg-btn eg-btn--ghost"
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
      </button>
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
        <input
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
        <button type="button" className="eg-btn eg-btn--primary" disabled={busy || !password.trim()} onClick={() => save(password)}>
          {t(locale, 'settings.providers.nineRouterConnect.saveAndTest')}
        </button>
        {connected && (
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
      <small className="eg-field__hint">{msg ?? t(locale, 'settings.providers.nineRouterConnect.hint')}</small>
      {out && <pre className="q-pre">{out}</pre>}
    </details>
  );
}
