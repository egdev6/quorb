import { t } from '../../i18n';
import type { CodexInstallController } from '../../lib/codex-install';
import { isAccountVisible } from '../../lib/settings-visibility';
import type { AppConfig, Locale, NineRouterPeriod, SecretKey, SecretStatus } from '../../lib/types';
import { hiddenNineRouterIds, nineRouterSubName, revealIds } from '../../lib/visibility';
import { LINKS } from '../links';
import { Field, Link, SecretInput, Section, Toggle } from '../ui';
import { CliConnect } from './cli-connect';
import { NanConnect, NanProbe, NineRouterConnect } from './connections';
import { HealthStep, type HealthProps } from './health';
import { numOrNull, strOrNull } from './input-values';

/** Lo que comparten los paneles por proveedor de suscripción de Ajustes › Proveedores. */
type PanelProps = {
  locale: Locale;
  cfg: AppConfig;
  secrets: SecretStatus;
  set: <K extends keyof AppConfig>(key: K, patch: Partial<AppConfig[K]> | AppConfig[K]) => void;
  setVisibility: (id: string, enabled: boolean) => void;
  loadSecrets: () => void;
  healthFor: (id: string, hidden: boolean) => HealthProps;
};

/** Paneles por proveedor de suscripción (Claude, Codex, Gemini, Grok, Cursor, Copilot, MiniMax,
 *  z.ai y OpenCode Go). Extraídos de `Settings()` para poder renderizarlos en pruebas de i18n.
 *  Los títulos son marcas con su plan (`Claude (Pro / Max)`) y no se traducen. */
export function SubscriptionPanel({
  locale,
  cfg,
  set,
  setVisibility,
  healthFor,
  p,
  cli,
  codexInstall,
  onCodexRecheck,
}: Pick<PanelProps, 'locale' | 'cfg' | 'set' | 'setVisibility' | 'healthFor'> & {
  p: 'claude' | 'codex' | 'gemini' | 'grok';
  cli: Record<string, string>;
  codexInstall: CodexInstallController;
  onCodexRecheck: () => void;
}) {
  const info = {
    claude: {
      kicker: t(locale, 'settings.providers.panels.kickerOAuth'),
      title: 'Claude (Pro / Max)',
      note: t(locale, 'settings.providers.panels.claude.note'),
      file: t(locale, 'settings.providers.panels.credentialsFile'),
      // En WSL la ruta es POSIX del GUEST: `\\wsl.localhost\...` (UNC) o
      // `C:\...` se rechazan en modo WSL (revisión PR #248).
      aside: (
        <>
          {t(locale, 'settings.providers.panels.emptyEquals')} <code>%USERPROFILE%\.claude\.credentials.json</code>.{' '}
          {t(locale, 'settings.providers.panels.claude.wsl')}{' '}
          <code>/home/{t(locale, 'settings.providers.panels.claude.wslUser')}/.claude/.credentials.json</code>
        </>
      ),
    },
    codex: {
      kicker: t(locale, 'settings.providers.panels.kickerOAuth'),
      title: 'ChatGPT (Plus / Pro · Codex)',
      note: t(locale, 'settings.providers.panels.codex.note'),
      file: t(locale, 'settings.providers.panels.authJsonFile'),
      aside: (
        <>
          {t(locale, 'settings.providers.panels.emptyEquals')} <code>%CODEX_HOME%</code> {t(locale, 'settings.providers.panels.or')}{' '}
          <code>%USERPROFILE%\.codex\auth.json</code>
        </>
      ),
    },
    gemini: {
      kicker: t(locale, 'settings.providers.panels.gemini.kicker'),
      title: 'Gemini (Google AI Pro / Code Assist)',
      note: (
        <>
          {t(locale, 'settings.providers.panels.gemini.noteBefore')} <Link href={LINKS.geminiCli}>Gemini CLI</Link>
          {t(locale, 'settings.providers.panels.gemini.noteAfter')}
        </>
      ),
      file: t(locale, 'settings.providers.panels.credentialsFile'),
      aside: (
        <>
          {t(locale, 'settings.providers.panels.emptyEquals')} <code>%USERPROFILE%\.gemini\oauth_creds.json</code>
        </>
      ),
    },
    grok: {
      kicker: t(locale, 'settings.providers.panels.kickerOAuth'),
      title: 'Grok (SuperGrok)',
      note: (
        <>
          {t(locale, 'settings.providers.panels.grok.noteBefore')} <code>grok login</code>
          {t(locale, 'settings.providers.panels.grok.noteAfter')}
        </>
      ),
      file: t(locale, 'settings.providers.panels.authJsonFile'),
      aside: (
        <>
          {t(locale, 'settings.providers.panels.emptyEquals')} <code>%GROK_HOME%</code> {t(locale, 'settings.providers.panels.or')}{' '}
          <code>%USERPROFILE%\.grok\auth.json</code>
        </>
      ),
    },
  }[p];
  return (
    <Section kicker={info.kicker} title={info.title}>
      <Toggle label={t(locale, 'settings.providers.showInWidget')} checked={isAccountVisible(cfg, p, cfg[p].enabled)} onChange={(v) => setVisibility(p, v)} />
      <p className="q-note">{info.note}</p>
      <ol className="q-steps" aria-label={t(locale, 'settings.providers.panels.stepsAria')}>
        <CliConnect
          locale={locale}
          id={p}
          provider={p}
          loginCommand={cfg[p].loginCommand}
          cliMissing={cli[p] === 'missing'}
          persisted
          extra={false}
          health={healthFor(p, !cfg[p].enabled)}
          codexInstall={codexInstall}
          onCodexRecheck={onCodexRecheck}
          sessionEnv={cfg.sessionEnv}
          wslDistro={cfg.wslDistro}
        />
      </ol>
      <details className="q-details">
        <summary>{t(locale, 'settings.providers.panels.advancedSessionLogin')}</summary>
        <Field label={info.file} aside={info.aside}>
          <input type="text" spellCheck={false} value={cfg[p].credentialsPath ?? ''} onChange={(e) => set(p, { credentialsPath: strOrNull(e.target.value) })} />
        </Field>
        <Field label={t(locale, 'settings.providers.panels.loginCommand')}>
          <input type="text" spellCheck={false} value={cfg[p].loginCommand} onChange={(e) => set(p, { loginCommand: e.target.value })} />
        </Field>
      </details>
    </Section>
  );
}

export function CursorPanel({ locale, cfg, secrets, set, setVisibility, loadSecrets, healthFor }: PanelProps) {
  return (
    <Section kicker={t(locale, 'settings.providers.panels.cursor.kicker')} title="Cursor">
      <Toggle
        label={t(locale, 'settings.providers.showInWidget')}
        checked={isAccountVisible(cfg, 'cursor', cfg.cursor.enabled)}
        onChange={(v) => setVisibility('cursor', v)}
      />
      <p className="q-note">{t(locale, 'settings.providers.panels.cursor.note')}</p>
      <ol className="q-steps" aria-label={t(locale, 'settings.providers.panels.stepsAria')}>
        <li>
          <b>{t(locale, 'settings.providers.panels.cursor.loginTitle')}</b>
          <span>{t(locale, 'settings.providers.panels.cursor.loginBody')}</span>
          <SecretInput
            locale={locale}
            id="cursor_token"
            label={t(locale, 'settings.providers.panels.cursor.tokenLabel')}
            configured={!!secrets.cursor_token}
            onSaved={loadSecrets}
          />
        </li>
        <HealthStep id="cursor" {...healthFor('cursor', !cfg.cursor.enabled)} />
      </ol>
      <details className="q-details">
        <summary>{t(locale, 'settings.providers.panels.cursor.advanced')}</summary>
        <Field
          label={t(locale, 'settings.providers.panels.cursor.dbLabel')}
          aside={
            <>
              {t(locale, 'settings.providers.panels.emptyEquals')} <code>%APPDATA%\Cursor\User\globalStorage\state.vscdb</code>
            </>
          }
        >
          <input
            type="text"
            spellCheck={false}
            value={cfg.cursor.credentialsPath ?? ''}
            onChange={(e) => set('cursor', { credentialsPath: strOrNull(e.target.value) })}
          />
        </Field>
      </details>
    </Section>
  );
}

export function AntigravityPanel({ locale, cfg, setVisibility, healthFor }: PanelProps) {
  return (
    <Section kicker={t(locale, 'settings.providers.panels.antigravity.kicker')} title="Antigravity">
      <Toggle
        label={t(locale, 'settings.providers.showInWidget')}
        checked={isAccountVisible(cfg, 'antigravity', cfg.antigravity.enabled)}
        onChange={(v) => setVisibility('antigravity', v)}
      />
      <p className="q-note">{t(locale, 'settings.providers.panels.antigravity.note')}</p>
      <ol className="q-steps" aria-label={t(locale, 'settings.providers.panels.stepsAria')}>
        <li>
          <b>{t(locale, 'settings.providers.panels.antigravity.openTitle')}</b>
          <span>{t(locale, 'settings.providers.panels.antigravity.openBody')}</span>
        </li>
        <HealthStep id="antigravity" {...healthFor('antigravity', !cfg.antigravity.enabled)} />
      </ol>
    </Section>
  );
}

export function CopilotPanel({ locale, cfg, secrets, set, setVisibility, loadSecrets, healthFor }: PanelProps) {
  return (
    <Section kicker={t(locale, 'settings.providers.panels.kickerOfficialApi')} title="GitHub Copilot">
      <Toggle
        label={t(locale, 'settings.providers.showInWidget')}
        checked={isAccountVisible(cfg, 'copilot', cfg.copilot.enabled)}
        onChange={(v) => setVisibility('copilot', v)}
      />
      <p className="q-note">{t(locale, 'settings.providers.panels.copilot.note')}</p>
      <ol className="q-steps" aria-label={t(locale, 'settings.providers.panels.stepsAria')}>
        <li data-done={cfg.copilot.username.trim() !== '' || undefined}>
          <b>{t(locale, 'settings.providers.accountEditor.copilotUserPlan')}</b>
          <div className="q-cols">
            <Field label={t(locale, 'settings.providers.accountEditor.githubUser')}>
              <input
                type="text"
                spellCheck={false}
                placeholder="egdev6"
                value={cfg.copilot.username}
                onChange={(e) => set('copilot', { username: e.target.value })}
              />
            </Field>
            <Field label={t(locale, 'settings.providers.planLabel')}>
              <select value={cfg.copilot.plan} onChange={(e) => set('copilot', { plan: e.target.value })}>
                <option value="free">Free · 50</option>
                <option value="pro">Pro · 300</option>
                <option value="pro_plus">Pro+ · 1500</option>
                <option value="business">Business · 300</option>
                <option value="enterprise">Enterprise · 1000</option>
                <option value="custom">{t(locale, 'settings.providers.accountEditor.planCustom')}</option>
              </select>
            </Field>
          </div>
          {cfg.copilot.plan === 'custom' && (
            <Field label={t(locale, 'settings.providers.accountEditor.customAllowance')}>
              <input
                type="number"
                min={1}
                value={cfg.copilot.customAllowance ?? ''}
                onChange={(e) => set('copilot', { customAllowance: numOrNull(e.target.value) })}
              />
            </Field>
          )}
        </li>
        <li data-done={!!secrets.github_token || undefined}>
          <b>{t(locale, 'settings.providers.accountEditor.readOnlyToken')}</b>
          <SecretInput
            locale={locale}
            id="github_token"
            label={t(locale, 'settings.providers.panels.copilot.tokenLabel')}
            configured={!!secrets.github_token}
            onSaved={loadSecrets}
            aside={
              <>
                {t(locale, 'settings.providers.panels.copilot.tokenCreateIn')} <Link href={LINKS.githubToken}>GitHub › Fine-grained tokens</Link>{' '}
                {t(locale, 'settings.providers.panels.copilot.tokenPermission')}
              </>
            }
          />
        </li>
        <HealthStep id="copilot" {...healthFor('copilot', !cfg.copilot.enabled)} />
      </ol>
    </Section>
  );
}

export function MiniMaxPanel({ locale, cfg, secrets, set, setVisibility, loadSecrets, healthFor }: PanelProps) {
  return (
    <Section kicker={t(locale, 'settings.providers.panels.kickerOfficialApi')} title="MiniMax">
      <Toggle
        label={t(locale, 'settings.providers.showInWidget')}
        checked={isAccountVisible(cfg, 'minimax', cfg.minimax.enabled)}
        onChange={(v) => setVisibility('minimax', v)}
      />
      <p className="q-note">
        {t(locale, 'settings.providers.panels.minimax.noteBefore')}
        <b> {t(locale, 'settings.providers.panels.minimax.noteBold')}</b> {t(locale, 'settings.providers.panels.minimax.noteAfter')}
      </p>
      <ol className="q-steps" aria-label={t(locale, 'settings.providers.panels.stepsAria')}>
        <li data-done={!!secrets.minimax_subscription_key || undefined}>
          <b>{t(locale, 'settings.providers.panels.minimax.subscriptionTitle')}</b>
          <SecretInput
            locale={locale}
            id="minimax_subscription_key"
            label="Subscription Key"
            configured={!!secrets.minimax_subscription_key}
            onSaved={loadSecrets}
            aside={
              <>
                {t(locale, 'settings.providers.panels.minimax.subscriptionHintBefore')} <Link href={LINKS.minimaxKeys}>minimax.io</Link>
                {t(locale, 'settings.providers.panels.minimax.subscriptionHintChina')} <Link href={LINKS.minimaxKeysCn}>minimaxi.com</Link>{' '}
                {t(locale, 'settings.providers.panels.minimax.subscriptionHintAfter')}
              </>
            }
          />
        </li>
        <li data-done={!!secrets.minimax_api_key || undefined}>
          <b>{t(locale, 'settings.providers.panels.minimax.paygTitle')}</b>
          <SecretInput
            locale={locale}
            id="minimax_api_key"
            label="API key PAYG"
            configured={!!secrets.minimax_api_key}
            onSaved={loadSecrets}
            hint={t(locale, 'settings.providers.panels.minimax.paygHint')}
          />
        </li>
        <HealthStep id="minimax" {...healthFor('minimax', !cfg.minimax.enabled)} />
      </ol>
      <details className="q-details">
        <summary>{t(locale, 'settings.providers.panels.minimax.advanced')}</summary>
        <Field label="Base URL" hint={t(locale, 'settings.providers.panels.minimax.baseUrlHint')}>
          <input type="text" spellCheck={false} value={cfg.minimax.baseUrl} onChange={(e) => set('minimax', { baseUrl: e.target.value })} />
        </Field>
      </details>
    </Section>
  );
}

export function ZaiPanel({ locale, cfg, secrets, setVisibility, loadSecrets, healthFor }: PanelProps) {
  return (
    <Section kicker={t(locale, 'settings.providers.panels.zai.kicker')} title="z.ai">
      <Toggle
        label={t(locale, 'settings.providers.showInWidget')}
        checked={isAccountVisible(cfg, 'zai', cfg.zai.enabled)}
        onChange={(v) => setVisibility('zai', v)}
      />
      <p className="q-note">{t(locale, 'settings.providers.panels.zai.note')}</p>
      <ol className="q-steps" aria-label={t(locale, 'settings.providers.panels.stepsAria')}>
        <li data-done={!!secrets.zai_api_key || undefined}>
          <b>{t(locale, 'settings.providers.apiKey')}</b>
          <SecretInput
            locale={locale}
            id="zai_api_key"
            label={t(locale, 'settings.providers.apiKey')}
            configured={!!secrets.zai_api_key}
            onSaved={loadSecrets}
            aside={
              <>
                {t(locale, 'settings.providers.accountEditor.createIn')} <Link href={LINKS.zaiKeys}>z.ai › API Keys</Link>.
              </>
            }
          />
        </li>
        <HealthStep id="zai" {...healthFor('zai', !cfg.zai.enabled)} />
      </ol>
    </Section>
  );
}

export function OpenCodeGoPanel({ locale, cfg, secrets, setVisibility, loadSecrets, healthFor }: PanelProps) {
  return (
    <Section kicker={t(locale, 'settings.providers.panels.opencodeGo.kicker')} title="OpenCode Go">
      <Toggle
        label={t(locale, 'settings.providers.showInWidget')}
        checked={isAccountVisible(cfg, 'opencode_go', cfg.opencodeGo.enabled)}
        onChange={(v) => setVisibility('opencode_go', v)}
      />
      <p className="q-note">{t(locale, 'settings.providers.panels.opencodeGo.note')}</p>
      <ol className="q-steps" aria-label={t(locale, 'settings.providers.panels.stepsAria')}>
        <li data-done={!!secrets.opencode_go_api_key || undefined}>
          <b>{t(locale, 'settings.providers.apiKey')}</b>
          <SecretInput
            locale={locale}
            id="opencode_go_api_key"
            label={t(locale, 'settings.providers.accountEditor.apiKeyOf', { name: 'OpenCode Go' })}
            configured={!!secrets.opencode_go_api_key}
            onSaved={loadSecrets}
            aside={
              <>
                {t(locale, 'settings.providers.accountEditor.createIn')} <Link href={LINKS.opencodeConsole}>OpenCode › Console</Link>.
              </>
            }
          />
        </li>
        <HealthStep id="opencode_go" {...healthFor('opencode_go', !cfg.opencodeGo.enabled)} />
      </ol>
    </Section>
  );
}

/** Paneles de APIs y conexiones NaN/9Router (T2c slice 2 C2, #66). Extraídos de
 *  `Settings()` para poder renderizarlos en pruebas de i18n. Los títulos son marcas
 *  y no se traducen; tampoco `Base URL` ni los rótulos de consolas de terceros. */
export function OpenRouterPanel({ locale, cfg, secrets, setVisibility, loadSecrets, healthFor }: PanelProps) {
  return (
    <Section kicker={t(locale, 'settings.providers.panels.openrouter.kicker')} title="OpenRouter">
      <Toggle
        label={t(locale, 'settings.providers.showInWidget')}
        checked={isAccountVisible(cfg, 'openrouter', cfg.openrouter.enabled)}
        onChange={(v) => setVisibility('openrouter', v)}
      />
      <p className="q-note">{t(locale, 'settings.providers.panels.openrouter.note')}</p>
      <ol className="q-steps" aria-label={t(locale, 'settings.providers.panels.stepsAria')}>
        <li data-done={!!secrets.openrouter_api_key || undefined}>
          <b>{t(locale, 'settings.providers.apiKey')}</b>
          <SecretInput
            locale={locale}
            id="openrouter_api_key"
            label={t(locale, 'settings.providers.apiKey')}
            configured={!!secrets.openrouter_api_key}
            onSaved={loadSecrets}
            aside={
              <>
                {t(locale, 'settings.providers.panels.createApiKeyIn')} <Link href={LINKS.openrouterKeys}>openrouter.ai › Keys</Link>.
              </>
            }
          />
        </li>
        <HealthStep id="openrouter" {...healthFor('openrouter', !cfg.openrouter.enabled)} />
      </ol>
    </Section>
  );
}

export function NanPanel({ locale, cfg, secrets, set, setVisibility, loadSecrets, healthFor }: PanelProps) {
  return (
    <Section kicker={t(locale, 'settings.providers.panels.nan.kicker')} title="NaN Builders">
      <Toggle
        label={t(locale, 'settings.providers.showInWidget')}
        checked={isAccountVisible(cfg, 'nan', cfg.nan.enabled)}
        onChange={(v) => setVisibility('nan', v)}
      />
      <p className="q-note">
        {t(locale, 'settings.providers.panels.nan.noteBefore')} <code>/v1/usage</code> {t(locale, 'settings.providers.panels.nan.noteAfter')}{' '}
        <Link href={LINKS.nanDocs}>Docs</Link>
      </p>
      <ol className="q-steps" aria-label={t(locale, 'settings.providers.panels.stepsAria')}>
        <li data-done={!!secrets.nan_session || !!secrets.nan_api_key || undefined}>
          <b>{t(locale, 'settings.providers.panels.nan.stepTitle')}</b>
          <NanConnect locale={locale} connected={!!secrets.nan_session} onChange={loadSecrets} />
          <SecretInput
            locale={locale}
            id="nan_api_key"
            label={t(locale, 'settings.providers.accountEditor.nanApiKeyAlt')}
            configured={!!secrets.nan_api_key}
            onSaved={loadSecrets}
            aside={
              <>
                {t(locale, 'settings.providers.panels.createApiKeyIn')} <Link href={LINKS.nanKeys}>cloud.nan.builders</Link> › API Keys
              </>
            }
          />
        </li>
        <li data-done>
          <b>{t(locale, 'settings.providers.planLabel')}</b>
          <Field label={t(locale, 'settings.providers.planLabel')}>
            <select value={cfg.nan.plan} onChange={(e) => set('nan', { plan: e.target.value })}>
              <option value="member">nan_member</option>
              <option value="gentle">Gentle</option>
              <option value="inference">Inference</option>
              <option value="premium">Premium</option>
              <option value="community">Community</option>
            </select>
          </Field>
        </li>
        <HealthStep id="nan" {...healthFor('nan', !cfg.nan.enabled)} />
      </ol>
      <details className="q-details">
        <summary>{t(locale, 'settings.providers.panels.nan.advancedSummary')}</summary>
        <Field label="Base URL">
          <input type="text" spellCheck={false} value={cfg.nan.baseUrl} onChange={(e) => set('nan', { baseUrl: e.target.value })} />
        </Field>
        <Field label={t(locale, 'settings.providers.panels.nan.billingDayLabel')} hint={t(locale, 'settings.providers.panels.nan.billingDayHint')}>
          <input type="number" min={1} max={28} value={cfg.nan.billingDay} onChange={(e) => set('nan', { billingDay: Number(e.target.value) || 1 })} />
        </Field>
        <NanProbe locale={locale} />
        <Field label={t(locale, 'settings.providers.panels.nan.usageEndpointLabel')} hint={t(locale, 'settings.providers.panels.nan.usageEndpointHint')}>
          <input type="text" spellCheck={false} value={cfg.nan.usageUrl ?? ''} onChange={(e) => set('nan', { usageUrl: strOrNull(e.target.value) })} />
        </Field>
        <div className="q-cols">
          <Field label={t(locale, 'settings.providers.panels.nan.pointerUsedLabel')} hint={t(locale, 'settings.providers.panels.nan.pointerUsedHint')}>
            <input type="text" spellCheck={false} value={cfg.nan.usedPointer ?? ''} onChange={(e) => set('nan', { usedPointer: strOrNull(e.target.value) })} />
          </Field>
          <Field label={t(locale, 'settings.providers.panels.nan.pointerLimitLabel')} hint={t(locale, 'settings.providers.panels.nan.pointerLimitHint')}>
            <input
              type="text"
              spellCheck={false}
              value={cfg.nan.limitPointer ?? ''}
              onChange={(e) => set('nan', { limitPointer: strOrNull(e.target.value) })}
            />
          </Field>
        </div>
        <Field label={t(locale, 'settings.providers.panels.nan.usageLabelField')}>
          <input
            type="text"
            value={cfg.nan.usageLabel ?? ''}
            placeholder={t(locale, 'settings.providers.panels.nan.usageLabelPlaceholder')}
            onChange={(e) => set('nan', { usageLabel: strOrNull(e.target.value) })}
          />
        </Field>
      </details>
    </Section>
  );
}

export function NineRouterPanel({ locale, cfg, secrets, set, setVisibility, loadSecrets, healthFor }: PanelProps) {
  return (
    <Section kicker={t(locale, 'settings.providers.panels.nineRouter.kicker')} title="9Router">
      <Toggle label={t(locale, 'settings.providers.showInWidget')} checked={cfg.nineRouter.enabled} onChange={(v) => setVisibility('nine_router', v)} />
      <p className="q-note">
        {t(locale, 'settings.providers.panels.nineRouter.noteBefore')} <b>9Router</b> {t(locale, 'settings.providers.panels.nineRouter.noteAfter')}
      </p>
      <ol className="q-steps" aria-label={t(locale, 'settings.providers.panels.nineRouter.stepsAria')}>
        <li data-done={!!secrets.nine_router_password || undefined}>
          <b>{t(locale, 'settings.providers.panels.nineRouter.connectTitle')}</b>
          <NineRouterConnect locale={locale} connected={!!secrets.nine_router_password} baseUrl={cfg.nineRouter.baseUrl} onChange={loadSecrets} />
        </li>
        <li data-done>
          <b>{t(locale, 'settings.providers.panels.nineRouter.periodTitle')}</b>
          <Field label={t(locale, 'settings.providers.panels.nineRouter.periodLabel')} hint={t(locale, 'settings.providers.panels.nineRouter.periodHint')}>
            <select value={cfg.nineRouter.period} onChange={(e) => set('nineRouter', { period: e.target.value as NineRouterPeriod })}>
              <option value="today">{t(locale, 'settings.providers.panels.nineRouter.periodToday')}</option>
              <option value="24h">{t(locale, 'settings.providers.panels.nineRouter.period24h')}</option>
              <option value="7d">{t(locale, 'settings.providers.panels.nineRouter.period7d')}</option>
              <option value="30d">{t(locale, 'settings.providers.panels.nineRouter.period30d')}</option>
              <option value="60d">{t(locale, 'settings.providers.panels.nineRouter.period60d')}</option>
              <option value="all">{t(locale, 'settings.providers.panels.nineRouter.periodAll')}</option>
            </select>
          </Field>
          <Toggle
            label={t(locale, 'settings.providers.panels.nineRouter.subprovidersToggle')}
            checked={cfg.nineRouter.showSubProviders}
            onChange={(v) => set('nineRouter', { showSubProviders: v })}
          />
          <Field label={t(locale, 'settings.providers.panels.nineRouter.minSpendLabel')} hint={t(locale, 'settings.providers.panels.nineRouter.minSpendHint')}>
            <input
              type="number"
              min={0}
              step="0.5"
              value={cfg.nineRouter.minSpendUsd}
              onChange={(e) => set('nineRouter', { minSpendUsd: Math.max(0, Number(e.target.value) || 0) })}
            />
          </Field>
          <Field label={t(locale, 'settings.providers.panels.nineRouter.budgetLabel')} hint={t(locale, 'settings.providers.panels.nineRouter.budgetHint')}>
            <input
              type="number"
              min={0}
              step="1"
              value={cfg.nineRouter.monthlyBudgetUsd ?? ''}
              onChange={(e) => set('nineRouter', { monthlyBudgetUsd: strOrNull(e.target.value) == null ? null : Number(e.target.value) })}
            />
          </Field>
        </li>
        <HealthStep id="nine_router" {...healthFor('nine_router', !cfg.nineRouter.enabled)} />
      </ol>
      <details className="q-details">
        <summary>{t(locale, 'settings.providers.panels.nineRouter.advancedSummary')}</summary>
        <Field label="Base URL" hint={t(locale, 'settings.providers.panels.nineRouter.baseUrlHint')}>
          <input type="text" spellCheck={false} value={cfg.nineRouter.baseUrl} onChange={(e) => set('nineRouter', { baseUrl: e.target.value })} />
        </Field>
      </details>
      {(() => {
        // Suborbes de 9Router ocultados desde el widget: se pueden recuperar aquí.
        const hidden = hiddenNineRouterIds(cfg.hiddenProviders);
        if (hidden.length === 0) return null;
        return (
          <div className="eg-field">
            <span className="eg-field__label">{t(locale, 'settings.providers.panels.nineRouter.hiddenTitle')}</span>
            <div className="q-chips">
              {hidden.map((id) => (
                <button key={id} type="button" className="eg-chip" onClick={() => set('hiddenProviders', revealIds(cfg.hiddenProviders, [id]))}>
                  {nineRouterSubName(id)} · {t(locale, 'settings.providers.panels.nineRouter.hiddenShow')}
                </button>
              ))}
            </div>
            <small className="eg-field__hint">{t(locale, 'settings.providers.panels.nineRouter.hiddenHint')}</small>
          </div>
        );
      })()}
    </Section>
  );
}

export function AdminApiPanel({ locale, cfg, secrets, set, setVisibility, loadSecrets, healthFor, tab }: PanelProps & { tab: 'anthropic_api' | 'openai_api' }) {
  const k = tab === 'anthropic_api' ? 'anthropicApi' : 'openaiApi';
  const secret: SecretKey = tab === 'anthropic_api' ? 'anthropic_admin_key' : 'openai_admin_key';
  return (
    <Section kicker={t(locale, 'settings.providers.panels.adminApi.kicker')} title={tab === 'anthropic_api' ? 'Anthropic API' : 'OpenAI API'}>
      <Toggle
        label={t(locale, 'settings.providers.panels.adminApi.showSpend')}
        checked={isAccountVisible(cfg, tab, cfg[k].enabled)}
        onChange={(v) => setVisibility(tab, v)}
      />
      <ol className="q-steps" aria-label={t(locale, 'settings.providers.panels.stepsAria')}>
        <li data-done={!!secrets[secret] || undefined}>
          <b>{t(locale, 'settings.providers.accountEditor.adminKey')}</b>
          <SecretInput
            locale={locale}
            id={secret}
            label={tab === 'anthropic_api' ? 'Admin API key (sk-ant-admin…)' : t(locale, 'settings.providers.accountEditor.adminKey')}
            configured={!!secrets[secret]}
            onSaved={loadSecrets}
            aside={
              tab === 'anthropic_api' ? (
                <>
                  {t(locale, 'settings.providers.panels.adminApi.anthropicHintBefore')} <Link href={LINKS.anthropicAdmin}>Admin key</Link>{' '}
                  {t(locale, 'settings.providers.panels.adminApi.anthropicHintAfter')}
                </>
              ) : (
                <>
                  {t(locale, 'settings.providers.panels.createApiKeyIn')} <Link href={LINKS.openaiAdmin}>Organization › Admin keys</Link>.
                </>
              )
            }
          />
        </li>
        <li data-done={cfg[k].monthlyBudgetUsd != null || undefined}>
          <b>{t(locale, 'settings.providers.accountEditor.budgetTitle')}</b>
          <Field label={t(locale, 'settings.providers.accountEditor.budgetLabel')}>
            <input
              type="number"
              min={0}
              step="any"
              value={cfg[k].monthlyBudgetUsd ?? ''}
              onChange={(e) => set(k, { monthlyBudgetUsd: numOrNull(e.target.value) })}
            />
          </Field>
        </li>
        <HealthStep id={tab} {...healthFor(tab, !cfg[k].enabled)} />
      </ol>
    </Section>
  );
}
