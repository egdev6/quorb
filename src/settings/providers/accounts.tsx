import { t } from '../../i18n';
import { SESSION_DIR, defaultSessionDir, secretKey } from '../../lib/accounts';
import { useAppName } from '../../lib/app-identity';
import type { CodexInstallController } from '../../lib/codex-install';
import type { Account, Locale, SecretKey, SecretStatus } from '../../lib/types';
import { LINKS } from '../links';
import { Field, Link, SecretInput, Section, Toggle } from '../ui';
import type { ProviderTab } from './cards';
import { CliConnect } from './cli-connect';
import { NanConnect } from './connections';
import { HealthStep, type HealthProps } from './health';
import { numOrNull, strOrNull } from './input-values';

/** Configuración de una cuenta adicional: nombre, si se muestra y cómo se conecta, en pasos. */
export function AccountEditor({
  locale,
  account: a,
  visible,
  onVisibility,
  persisted,
  secrets,
  onChange,
  onRemove,
  onSecrets,
  loginCommand,
  cliMissing,
  health,
  codexInstall,
  onCodexRecheck,
  sessionEnv = 'host',
  wslDistro = '',
}: {
  /** Idioma del editor. */
  locale: Locale;
  account: Account;
  visible: boolean;
  onVisibility: (enabled: boolean) => void;
  /** Ya está guardada tal cual en el backend (necesario para abrir su login y comprobarla). */
  persisted: boolean;
  /** Comando de login del proveedor (el de la cuenta principal). */
  loginCommand: string;
  /** El CLI de login no está instalado: se avisa con la orden para instalarlo. */
  cliMissing: boolean;
  health: HealthProps;
  secrets: SecretStatus;
  onChange: (patch: Partial<Account>) => void;
  onRemove: () => void;
  onSecrets: () => void;
  /** Instalación asistida de Codex, compartida por la raíz y todas las cuentas. */
  codexInstall: CodexInstallController;
  onCodexRecheck: () => void;
  /** Entorno elegido (revisiones PR #248/#253): en WSL, detección y login
   *  son los de Windows hasta #92; el sondeo de presencia se reinicia al
   *  cambiar de entorno. */
  sessionEnv?: 'host' | 'wsl';
  /** Distro WSL elegida (informativa en las instrucciones del guest). */
  wslDistro?: string;
}) {
  const appName = useAppName();
  const key = (k: SecretKey) => secretKey(k, a.id);
  const has = (k: SecretKey) => !!secrets[key(k)];
  const session = SESSION_DIR[a.provider];
  const adminKey: SecretKey = a.provider === 'anthropic_api' ? 'anthropic_admin_key' : 'openai_admin_key';
  const check = persisted ? (
    <HealthStep id={a.id} {...health} />
  ) : (
    <li>
      <b>{t(locale, 'settings.providers.checkTitle')}</b>
      <span>{t(locale, 'settings.providers.accountEditor.checkSave')}</span>
      <span className="q-steps__actions">
        <button type="button" className="eg-btn eg-btn--secondary eg-btn--sm" disabled={health.saving} onClick={() => void health.onSave()}>
          {t(locale, 'settings.providers.health.saveAndCheck')}
        </button>
      </span>
    </li>
  );
  return (
    <Section kicker={t(locale, 'settings.providers.accountEditor.kicker')} title={a.label}>
      <div className="q-cols">
        <Field label={t(locale, 'settings.providers.accountEditor.nameLabel')} hint={t(locale, 'settings.providers.accountEditor.nameHint')}>
          <input type="text" value={a.label} onChange={(e) => onChange({ label: e.target.value })} />
        </Field>
      </div>
      <Toggle label={t(locale, 'settings.providers.showInWidget')} checked={visible} onChange={onVisibility} />

      <ol className="q-steps" aria-label={t(locale, 'settings.providers.accountEditor.stepsAria')}>
        <li data-done={a.label.trim() !== '' || undefined}>
          <b>{t(locale, 'settings.providers.accountEditor.nameStep')}</b>
          <span>{t(locale, 'settings.providers.accountEditor.nameStepBody')}</span>
        </li>

        {session && (
          <CliConnect
            locale={locale}
            id={a.id}
            provider={a.provider}
            loginCommand={loginCommand}
            cliMissing={cliMissing}
            persisted={persisted}
            extra
            health={health}
            codexInstall={codexInstall}
            onCodexRecheck={onCodexRecheck}
            sessionEnv={sessionEnv}
            wslDistro={wslDistro}
          />
        )}

        {a.provider === 'cursor' && (
          <>
            <li data-done={has('cursor_token') || undefined}>
              <b>{t(locale, 'settings.providers.accountEditor.cursorTokenTitle')}</b>
              <span>{t(locale, 'settings.providers.accountEditor.cursorTokenBody')}</span>
              <SecretInput
                locale={locale}
                id={key('cursor_token')}
                label={t(locale, 'settings.providers.accountEditor.cursorTokenLabel')}
                configured={has('cursor_token')}
                onSaved={onSecrets}
              />
            </li>
            {check}
          </>
        )}

        {a.provider === 'copilot' && (
          <>
            <li data-done={a.username.trim() !== '' || undefined}>
              <b>{t(locale, 'settings.providers.accountEditor.copilotUserPlan')}</b>
              <div className="q-cols">
                <Field label={t(locale, 'settings.providers.accountEditor.githubUser')}>
                  <input type="text" spellCheck={false} value={a.username} onChange={(e) => onChange({ username: e.target.value })} />
                </Field>
                <Field label={t(locale, 'settings.providers.planLabel')}>
                  <select value={a.plan || 'pro'} onChange={(e) => onChange({ plan: e.target.value })}>
                    <option value="free">Free · 50</option>
                    <option value="pro">Pro · 300</option>
                    <option value="pro_plus">Pro+ · 1500</option>
                    <option value="business">Business · 300</option>
                    <option value="enterprise">Enterprise · 1000</option>
                    <option value="custom">{t(locale, 'settings.providers.accountEditor.planCustom')}</option>
                  </select>
                </Field>
              </div>
              {a.plan === 'custom' && (
                <Field label={t(locale, 'settings.providers.accountEditor.customAllowance')}>
                  <input type="number" min={1} value={a.customAllowance ?? ''} onChange={(e) => onChange({ customAllowance: numOrNull(e.target.value) })} />
                </Field>
              )}
            </li>
            <li data-done={has('github_token') || undefined}>
              <b>{t(locale, 'settings.providers.accountEditor.readOnlyToken')}</b>
              <SecretInput
                locale={locale}
                id={key('github_token')}
                label={t(locale, 'settings.providers.accountEditor.githubTokenLabel')}
                configured={has('github_token')}
                onSaved={onSecrets}
                aside={
                  <>
                    {t(locale, 'settings.providers.accountEditor.githubTokenCreateIn')} <Link href={LINKS.githubToken}>GitHub › Fine-grained tokens</Link>{' '}
                    {t(locale, 'settings.providers.accountEditor.githubTokenPermission')}
                  </>
                }
              />
            </li>
            {check}
          </>
        )}

        {a.provider === 'nan' && (
          <>
            <li data-done={has('nan_session') || has('nan_api_key') || undefined}>
              <b>{t(locale, 'settings.providers.accountEditor.nanTitle')}</b>
              <NanConnect locale={locale} account={a.id} connected={has('nan_session')} onChange={onSecrets} />
              <SecretInput
                locale={locale}
                id={key('nan_api_key')}
                label={t(locale, 'settings.providers.accountEditor.nanApiKeyAlt')}
                configured={has('nan_api_key')}
                onSaved={onSecrets}
              />
            </li>
            <li data-done>
              <b>{t(locale, 'settings.providers.planLabel')}</b>
              <Field label={t(locale, 'settings.providers.planLabel')} hint={t(locale, 'settings.providers.accountEditor.nanPlanHint')}>
                <select value={a.plan || 'member'} onChange={(e) => onChange({ plan: e.target.value })}>
                  <option value="member">nan_member</option>
                  <option value="gentle">Gentle</option>
                  <option value="inference">Inference</option>
                  <option value="premium">Premium</option>
                  <option value="community">Community</option>
                </select>
              </Field>
            </li>
            {check}
          </>
        )}

        {a.provider === 'openrouter' && (
          <>
            <li data-done={has('openrouter_api_key') || undefined}>
              <b>{t(locale, 'settings.providers.apiKey')}</b>
              <SecretInput
                locale={locale}
                id={key('openrouter_api_key')}
                label={t(locale, 'settings.providers.apiKey')}
                configured={has('openrouter_api_key')}
                onSaved={onSecrets}
                aside={
                  <>
                    {t(locale, 'settings.providers.accountEditor.openrouterHint')} <Link href={LINKS.openrouterKeys}>openrouter.ai › Keys</Link>
                  </>
                }
              />
            </li>
            {check}
          </>
        )}

        {a.provider === 'zai' && (
          <>
            <li data-done={has('zai_api_key') || undefined}>
              <b>{t(locale, 'settings.providers.apiKey')}</b>
              <SecretInput
                locale={locale}
                id={key('zai_api_key')}
                label={t(locale, 'settings.providers.apiKey')}
                configured={has('zai_api_key')}
                onSaved={onSecrets}
                aside={
                  <>
                    {t(locale, 'settings.providers.accountEditor.createIn')} <Link href={LINKS.zaiKeys}>z.ai › API Keys</Link>.
                  </>
                }
              />
            </li>
            {check}
          </>
        )}

        {a.provider === 'opencode_go' && (
          <>
            <li data-done={has('opencode_go_api_key') || undefined}>
              <b>{t(locale, 'settings.providers.apiKey')}</b>
              <SecretInput
                locale={locale}
                id={key('opencode_go_api_key')}
                label={t(locale, 'settings.providers.accountEditor.apiKeyOf', { name: 'OpenCode Go' })}
                configured={has('opencode_go_api_key')}
                onSaved={onSecrets}
                aside={
                  <>
                    {t(locale, 'settings.providers.accountEditor.createIn')} <Link href={LINKS.opencodeConsole}>OpenCode › Console</Link>.
                  </>
                }
              />
            </li>
            {check}
          </>
        )}

        {(a.provider === 'anthropic_api' || a.provider === 'openai_api') && (
          <>
            <li data-done={has(adminKey) || undefined}>
              <b>{t(locale, 'settings.providers.accountEditor.adminKeyTitle')}</b>
              <SecretInput
                locale={locale}
                id={key(adminKey)}
                label={t(locale, 'settings.providers.accountEditor.adminKey')}
                configured={has(adminKey)}
                onSaved={onSecrets}
                aside={
                  <>
                    {t(locale, 'settings.providers.accountEditor.adminKeyOwn')}{' '}
                    <Link href={a.provider === 'anthropic_api' ? LINKS.anthropicAdmin : LINKS.openaiAdmin}>
                      {t(locale, 'settings.providers.accountEditor.adminKey')}
                    </Link>
                    .
                  </>
                }
              />
            </li>
            <li data-done={a.monthlyBudgetUsd != null || undefined}>
              <b>{t(locale, 'settings.providers.accountEditor.budgetTitle')}</b>
              <Field label={t(locale, 'settings.providers.accountEditor.budgetLabel')}>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={a.monthlyBudgetUsd ?? ''}
                  onChange={(e) => onChange({ monthlyBudgetUsd: numOrNull(e.target.value) })}
                />
              </Field>
            </li>
            {check}
          </>
        )}
      </ol>

      {session && (
        <details className="q-details">
          <summary>{t(locale, 'settings.providers.accountEditor.advanced')}</summary>
          <p className="q-note">
            {t(locale, 'settings.providers.accountEditor.sessionNoteBefore')} <code>{session.env}</code>{' '}
            {t(locale, 'settings.providers.accountEditor.sessionNoteAfter', { reopen: t(locale, 'settings.providers.cliConnect.reopenLogin') })}
          </p>
          <Field
            label={t(locale, 'settings.providers.accountEditor.sessionDir')}
            aside={
              <>
                {t(locale, 'settings.providers.accountEditor.sessionDirEmpty')} <code>{defaultSessionDir(a, appName)}</code>
                {t(locale, 'settings.providers.accountEditor.sessionDirMiddle')} <code>{session.file}</code>{' '}
                {t(locale, 'settings.providers.accountEditor.sessionDirEnd')}
              </>
            }
          >
            <input
              type="text"
              spellCheck={false}
              value={a.configDir ?? ''}
              placeholder={defaultSessionDir(a, appName)}
              onChange={(e) => onChange({ configDir: strOrNull(e.target.value) })}
            />
          </Field>
        </details>
      )}

      <div className="q-inline">
        <button type="button" className="eg-btn eg-btn--destructive eg-btn--sm" onClick={onRemove}>
          {t(locale, 'settings.providers.accountEditor.remove')}
        </button>
        <small className="eg-field__hint">{t(locale, 'settings.providers.accountEditor.removeHint')}</small>
      </div>
    </Section>
  );
}

/** Pestañas de cuentas del panel del proveedor (principal + adicionales). */
export function AccountsBar({
  locale,
  tab,
  accounts,
  selectedId,
  onSelect,
  onAdd,
}: {
  locale: Locale;
  tab: ProviderTab;
  accounts: Account[];
  selectedId: string;
  onSelect: (id: string) => void;
  onAdd: () => void;
}) {
  return (
    <div className="q-accounts">
      <div className="eg-tabs eg-tabs--sm" role="tablist" aria-label={t(locale, 'settings.providers.accountsAria')}>
        {[{ id: tab as string, label: t(locale, 'settings.providers.mainAccount') }, ...accounts].map((a) => (
          <button key={a.id} type="button" role="tab" className="eg-tabs__item" aria-selected={selectedId === a.id} onClick={() => onSelect(a.id)}>
            {a.label}
          </button>
        ))}
      </div>
      {tab === 'nine_router' ? (
        <small className="eg-field__hint">{t(locale, 'settings.providers.nineRouterAuto')}</small>
      ) : (
        <button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={onAdd}>
          {t(locale, 'settings.providers.addAccount')}
        </button>
      )}
    </div>
  );
}
