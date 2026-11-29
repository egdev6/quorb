import { useEffect, useState } from 'react';
import { CodexInstall } from '../../components/CodexInstall';
import { t } from '../../i18n';
import { createPresencePoller, effectivePersisted } from '../../lib/account-health';
import { openAccountLogin } from '../../lib/account-login';
import { CLI_INSTALL } from '../../lib/accounts';
import { api } from '../../lib/api';
import type { CodexInstallController } from '../../lib/codex-install';
import type { AccountProvider, Locale } from '../../lib/types';
import { HealthStep, type HealthProps } from './health';

/** Aviso de que falta el CLI con el que se inicia sesión, con la orden para instalarlo. */
export function CliMissing({ provider, locale = 'es' }: { provider: AccountProvider; locale?: Locale }) {
  const how = CLI_INSTALL[provider];
  const [copied, setCopied] = useState(false);
  if (!how) return null;
  const copy = () =>
    navigator.clipboard
      .writeText(how.cmd)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => {});
  return (
    <div className="eg-notice eg-notice--sm eg-notice--warning q-cli" role="status">
      <span className="eg-notice__text">
        <b>{t(locale, 'settings.providers.cliMissing.title', { name: how.name })}</b>{' '}
        {t(locale, 'settings.providers.cliMissing.body', {
          where: how.whereKey ? t(locale, how.whereKey) : how.where,
          needs: how.needs ? t(locale, 'settings.providers.cliMissing.needs', { needs: how.needs }) : '',
        })}
      </span>
      <span className="q-cli__cmd">
        <code>{how.cmd}</code>
        <button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={copy}>
          {copied ? t(locale, 'settings.providers.cliMissing.copied') : t(locale, 'settings.providers.cliMissing.copy')}
        </button>
      </span>
    </div>
  );
}

/** Falta la CLI DENTRO de la distro WSL: instrucciones manuales del guest
 *  (los instaladores de Windows no aplican ahí — revisión PR #92). */
export function CliMissingWsl({ provider, locale = 'es', wslDistro }: { provider: AccountProvider; locale?: Locale; wslDistro?: string }) {
  const how = CLI_INSTALL[provider];
  if (!how) return null;
  const distro = wslDistro?.trim();
  // «Ubuntu-22.04» o vacío: el título no debe pegar el nombre sin separador.
  const namedDistro = distro ? ` «${distro}»` : '';
  const perProvider: Record<string, string> = {
    claude: `curl -fsSL https://claude.ai/install.sh | bash`,
    codex: `npm install -g @openai/codex`,
    gemini: `npm install -g @google/gemini-cli`,
    grok: `npm install -g @vibe-kit/grok-cli`,
  };
  const cmd = perProvider[provider] ?? '';
  return (
    <div className="eg-notice eg-notice--sm eg-notice--warning q-cli" role="status">
      <span className="eg-notice__text">
        <b>{t(locale, 'settings.providers.cliMissingWsl.title', { name: how.name, distro: namedDistro })}</b>{' '}
        {t(locale, 'settings.providers.cliMissingWsl.body')}
      </span>
      {cmd && (
        <span className="q-cli__cmd">
          <code>{cmd}</code>
          <CliCopyButton text={cmd} locale={locale} />
        </span>
      )}
    </div>
  );
}

/** Botón de copiar reutilizable para comandos (extraído de CliMissing). */
function CliCopyButton({ text, locale }: { text: string; locale: Locale }) {
  const [copied, setCopied] = useState(false);
  const copy = () =>
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => {});
  return (
    <button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={copy}>
      {copied ? t(locale, 'settings.providers.cliMissing.copied') : t(locale, 'settings.providers.cliMissing.copy')}
    </button>
  );
}

/** ¿Hay sesión del CLI para esta cuenta? Se mira cada 3 s mientras está abierta.
 *  Los sondeos fallidos se degradan a "no hay fichero confirmado" (revisión PR
 *  #92, punto 11): jamás se muestra conectada por omisión. */
function useCliSession(id: string, active: boolean, envKey: string): boolean {
  const [connected, setConnected] = useState<boolean | null>(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: the extra dependencies are intentional re-run triggers.
  useEffect(() => {
    if (!active) {
      setConnected(false);
      return;
    }
    // Entorno nuevo (host ↔ WSL o distro distinta): el resultado del sondeo
    // anterior ya no vale. Se olvida el estado y se arranca un poller NUEVO,
    // cuya generación descarta las respuestas en vuelo del anterior
    // (revisión PR #253: dos sondeos solapados no comparten generación).
    setConnected(null);
    // Presencia del fichero, no validez: al desmontar se para el sondeo y las
    // respuestas en vuelo se descartan (no marca conectada otra cuenta).
    const poller = createPresencePoller({
      exists: () => api.accountSessionFileExists(id),
      // Un fallo de sondeo deja `null` (desconocido); jamás "conectada" por
      // omisión (revisión PR #92, punto 11).
      onResult: setConnected,
    });
    poller.start();
    return () => poller.stop();
  }, [id, active, envKey]);
  // `null` (sondeo fallido o entorno recién cambiado) se degrada a "no hay
  // fichero confirmado": la UI nunca muestra el botón "conectada" sin una
  // prueba vigente del entorno actual.
  return connected === true;
}

/**
 * Pasos de una cuenta con login por CLI (Claude Code, Codex, Gemini), principal o
 * adicional: instalar el CLI si falta, iniciar sesión y comprobar que funciona.
 */
export function CliConnect({
  locale,
  id,
  provider,
  loginCommand,
  cliMissing,
  persisted,
  extra,
  health,
  codexInstall,
  onCodexRecheck,
  sessionEnv = 'host',
  wslDistro = '',
}: {
  /** Idioma de los pasos. */
  locale: Locale;
  id: string;
  provider: AccountProvider;
  loginCommand: string;
  cliMissing: boolean;
  /** Guardada tal cual (el login la busca en la config guardada). */
  persisted: boolean;
  /** Cuenta adicional (no la principal). */
  extra: boolean;
  health: HealthProps;
  /** Controlador raíz de la instalación asistida de Codex (solo se usa con `codex`). */
  codexInstall: CodexInstallController;
  /** Relectura del CLI compartida con la raíz tras una instalación. */
  onCodexRecheck: () => void;
  /** Entorno elegido (revisiones PR #248/#253): en WSL, detección y login
   *  siguen siendo los de Windows hasta que aterrice #92; el sondeo de
   *  presencia se reinicia al cambiar de entorno. */
  sessionEnv?: 'host' | 'wsl';
  /** Distro WSL elegida (informativa en las instrucciones del guest). */
  wslDistro?: string;
}) {
  // El entorno del BORRADOR forma parte de la identidad del sondeo: al
  // cambiarlo, el poller se reinicia con una generación nueva (PR #253).
  const connected = useCliSession(id, persisted, `${sessionEnv}\u0000${wslDistro}`);
  const [busy, setBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const connect = async () => {
    setBusy(true);
    setLoginError(null);
    try {
      // El CLI busca la config guardada: si hay cambios pendientes (o la cuenta no
      // está guardada), `openAccountLogin` guarda antes y solo abre con una
      // confirmación explícita (`true`). Sin ella no hay login ni comprobación.
      await openAccountLogin(effectivePersisted(persisted, health.dirty), {
        save: health.onSave,
        open: () => api.openLogin(id),
      });
    } catch (e) {
      // Se queda en el paso hasta el siguiente intento y conserva el diagnóstico.
      setLoginError(String(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <CliConnectView
      locale={locale}
      id={id}
      provider={provider}
      loginCommand={loginCommand}
      cliMissing={cliMissing}
      persisted={persisted}
      extra={extra}
      health={health}
      codexInstall={codexInstall}
      onCodexRecheck={onCodexRecheck}
      sessionEnv={sessionEnv}
      wslDistro={wslDistro}
      connected={connected}
      busy={busy}
      loginError={loginError}
      onConnect={connect}
    />
  );
}

/** Vista de los pasos de conexión por CLI a partir de su estado. Extraída para
 *  poder renderizar en pruebas cada estado con el locale explícito. */
export function CliConnectView({
  locale,
  id,
  provider,
  loginCommand,
  cliMissing,
  persisted,
  extra,
  health,
  codexInstall,
  onCodexRecheck,
  connected,
  busy,
  loginError,
  onConnect,
  sessionEnv = 'host',
  wslDistro = '',
}: {
  locale: Locale;
  id: string;
  provider: AccountProvider;
  loginCommand: string;
  cliMissing: boolean;
  persisted: boolean;
  extra: boolean;
  health: HealthProps;
  codexInstall: CodexInstallController;
  onCodexRecheck: () => void;
  /** Hay fichero de sesión del CLI. */
  connected: boolean;
  /** Hay un login o guardado en curso. */
  busy: boolean;
  /** Diagnóstico del último intento de login que falló. */
  loginError: string | null;
  onConnect: () => void;
  /** Entorno elegido (revisiones PR #92/#248): en WSL no se ofrecen los
   *  instaladores de Windows y se avisa de que detección/login son los de
   *  Windows hasta #92. */
  sessionEnv?: 'host' | 'wsl';
  /** Distro WSL elegida (informativa en las instrucciones del guest). */
  wslDistro?: string;
}) {
  const wsl = sessionEnv === 'wsl';
  return (
    <>
      {cliMissing && (
        <li>
          {wsl ? (
            // Instaladores de host (Codex asistido, comandos de Windows) NO
            // aplican dentro de la distro: se ofrecen las instrucciones
            // manuales del guest (revisión PR #92).
            <CliMissingWsl provider={provider} locale={locale} wslDistro={wslDistro} />
          ) : (
            <>
              <b>
                {t(locale, 'settings.providers.cliConnect.installTitle', {
                  name: CLI_INSTALL[provider]?.name ?? t(locale, 'settings.providers.cliConnect.cliFallback'),
                })}
              </b>
              <span>{t(locale, 'settings.providers.cliConnect.installBody')}</span>
              {provider === 'codex' ? (
                <CodexInstall locale={locale} controller={codexInstall} onRecheck={onCodexRecheck} />
              ) : (
                <CliMissing provider={provider} locale={locale} />
              )}
            </>
          )}
        </li>
      )}
      <li data-done={connected || undefined}>
        <b>
          {connected
            ? t(locale, 'settings.providers.cliConnect.sessionFound')
            : extra
              ? t(locale, 'settings.providers.cliConnect.loginOther')
              : t(locale, 'settings.providers.cliConnect.login')}
        </b>
        <span>
          {t(locale, 'settings.providers.cliConnect.opensTerminal')} <code>{loginCommand}</code>
          {provider === 'claude' && (
            <>
              {t(locale, 'settings.providers.cliConnect.claudeLoginHint')} <code>/login</code>)
            </>
          )}
          {provider === 'gemini' && <>{t(locale, 'settings.providers.cliConnect.geminiLoginHint')}</>}
          {t(locale, 'settings.providers.cliConnect.browserLogin')}
          {connected && t(locale, 'settings.providers.cliConnect.fileExists')}
          {extra && t(locale, 'settings.providers.cliConnect.extraNote')}
        </span>
        <span className="q-steps__actions">
          <button
            type="button"
            className={`eg-btn ${connected ? 'eg-btn--secondary' : 'eg-btn--primary'}`}
            disabled={busy || cliMissing || health.saving}
            onClick={onConnect}
          >
            {connected
              ? t(locale, 'settings.providers.cliConnect.reopenLogin')
              : effectivePersisted(persisted, health.dirty)
                ? t(locale, 'settings.providers.cliConnect.signIn')
                : t(locale, 'settings.providers.cliConnect.saveAndSignIn')}
          </button>
        </span>
        {loginError && (
          <span className="eg-notice eg-notice--sm eg-notice--warning q-steps__notice" role="alert">
            <span className="eg-notice__text">{loginError}</span>
          </span>
        )}
      </li>
      {persisted ? (
        <HealthStep id={id} {...health} onLogin={onConnect} loginBusy={busy} refreshKey={connected} />
      ) : (
        <li>
          <b>{t(locale, 'settings.providers.checkTitle')}</b>
          <span>{t(locale, 'settings.providers.cliConnect.checkAuto')}</span>
        </li>
      )}
    </>
  );
}
