// Espejo de src-tauri/src/model.rs y config.rs

export type Status = 'ok' | 'warning' | 'error' | 'needsLogin' | 'unconfigured';
export type Kind = 'subscription' | 'api';

export interface Meter {
  /** Identificador estable (snake_case); la lógica se apoya en él, no en `label`. Vacío en datos antiguos. */
  id: string;
  label: string;
  percent: number | null;
  used: number | null;
  limit: number | null;
  unit: string | null;
  resetsAt: string | null;
  /** Duración de la ventana en segundos (5 h, 7 días, mes…) */
  windowSeconds: number | null;
  /**
   * Base contra la que se midió este medidor, declarada por el proveedor. El frente la
   * trata como texto opaco: la compara (sólo le importa si cambió entre dos lecturas:
   * el porcentaje bajó porque cambió el denominador, no porque la cuota se reiniciara)
   * y la muestra como presentación cuando el medidor no se midió contra la cuota de la
   * cuenta. Sin base, el medidor se compara siempre.
   */
  quotaSource?: string;
  /**
   * Marcado por el propio front (el backend no lo declara): este medidor no se
   * pudo actualizar en el último ciclo y se conserva del anterior, así que lo que
   * se ve es viejo. Un informe entero puede traer medidores frescos y otros viejos.
   */
  stale?: boolean;
  /**
   * Marcado por el propio front (el backend no lo declara): instante de la última
   * lectura de este medidor (`fetchedAt` del informe del que viene). Sólo lo
   * llevan los medidores conservados de un ciclo anterior: dice cuándo se leyó,
   * para que el dato viejo se pueda leer como tal.
   */
  readAt?: string;
}

/**
 * Un elemento del desglose que declara el proveedor: rótulo + importe + unidad.
 * El frente no sabe qué son esos rótulos (ni de qué proveedor ni de qué régimen
 * se trata): sólo los muestra.
 */
export interface BreakdownItem {
  label: string;
  amount: number;
  unit: string | null;
}

export interface Spend {
  amount: number;
  currency: string;
  periodLabel: string;
  budget: number | null;
}

export interface UsageReport {
  id: string;
  name: string;
  kind: Kind;
  status: Status;
  plan: string | null;
  /** Explicit provider dates only; period end does not confirm cancellation. */
  validity?: { at: string; kind: 'period' | 'key' } | null;
  /** Saldo de resets comunicado por Codex, no una proyección de reinicios automáticos. */
  availableResets?: number | null;
  meters: Meter[];
  spend: Spend | null;
  message: string | null;
  action: 'login' | 'settings' | null;
  /** Tokens por día, si el proveedor los da (NaN) */
  daily?: { date: string; value: number }[];
  /**
   * Desglose declarado por el proveedor: una lista genérica de rótulo + importe +
   * unidad. El frente no sabe de qué se trata: lo muestra tal cual (sin porcentajes:
   * es una lista informativa).
   */
  breakdown?: BreakdownItem[] | null;
  fetchedAt: string;
  /** Solo frontend: datos del último ciclo correcto porque el actual falló. */
  stale?: boolean;
  /**
   * Régimen de facturación que declara el proveedor. El frente lo trata como texto
   * opaco: no sabe qué significa, sólo compara si cambió entre dos informes (un
   * cambio de régimen no es un reinicio de cuota: los topes del régimen anterior ya no
   * aplican). Lo declaran los proveedores que lo conocen; si un informe no lo declara,
   * no hay comparación.
   */
  billingRegime?: string;
}

export interface SubscriptionConfig {
  enabled: boolean;
  credentialsPath: string | null;
  loginCommand: string;
}

export interface ApiCostConfig {
  enabled: boolean;
  monthlyBudgetUsd: number | null;
}

/** MiniMax. `baseUrl` cubre las dos regiones: global `api.minimax.io` y China `api.minimaxi.com`. */
export interface MiniMaxConfig {
  enabled: boolean;
  baseUrl: string;
}

export interface NanConfig {
  enabled: boolean;
  baseUrl: string;
  plan: 'community' | 'member' | 'premium' | string;
  usageUrl: string | null;
  usedPointer: string | null;
  limitPointer: string | null;
  usageLabel: string | null;
  /** Día de inicio del periodo de facturación (solo glm5.3) */
  billingDay: number;
}

/** Periodos de uso que acepta 9Router (`GET /api/usage/stats?period=…`). */
export type NineRouterPeriod = 'today' | '24h' | '7d' | '30d' | '60d' | 'all';

/** Proveedor agregador local: lee el uso que 9Router ya registra. */
export interface NineRouterConfig {
  enabled: boolean;
  /** Base del servidor local (por defecto http://localhost:20128) */
  baseUrl: string;
  period: NineRouterPeriod;
  /** Presupuesto opcional en USD para pintar la barra de gasto */
  monthlyBudgetUsd: number | null;
  /** Mostrar cada sub-proveedor (Claude, Kiro, GLM…) como su propia cuenta */
  showSubProviders: boolean;
  /** Gasto mínimo en USD para mostrar un sub-proveedor como orbe (0 = los que gasten) */
  minSpendUsd: number;
}

export type Effect = 'confetti' | 'glow' | 'custom' | 'none';
export type AlertMoment = 'exceeded' | 'reset';
export type MediaSize = 'small' | 'medium' | 'full';

/** Avisos en dos momentos: al superar el límite y al reiniciarse. */
export interface AlertsConfig {
  enabled: boolean;
  native: boolean;
  /** % a partir del cual se considera superado */
  threshold: number;
  exceededEffect: Effect;
  onReset: boolean;
  resetEffect: Effect;
  /** Efecto propio: vídeo WebM con alfa o GIF/WebP/APNG animado */
  exceededMedia: string | null;
  resetMedia: string | null;
  mediaSize: MediaSize;
  mediaSound: boolean;
  /** Ausente en snapshots antiguos; backend siempre devuelve los defaults. */
  email?: EmailAlertsConfig;
}

export interface EmailAlertsConfig {
  enabled: boolean;
  consent: boolean;
  sender: string;
  recipient: string;
}

export type EmailStatus =
  | 'idle'
  | 'accepted'
  | 'disabled'
  | 'consentRequired'
  | 'configurationMissing'
  | 'keyMissing'
  | 'keyringError'
  | 'authenticationError'
  | 'senderRejected'
  | 'requestRejected'
  | 'rateLimited'
  | 'serviceError'
  | 'acceptanceUnknown';

export interface EmailEvent {
  provider: string;
  meter: string;
  window: string;
  percent: number;
  kind: AlertMoment;
}

/** Atajos globales en formato «Ctrl+Alt+U»; vacío = sin atajo */
export interface ShortcutsConfig {
  enabled: boolean;
  toggle: string;
  openPeak: string;
  refresh: string;
}

export interface CopilotConfig {
  enabled: boolean;
  username: string;
  plan: 'free' | 'pro' | 'pro_plus' | 'business' | 'enterprise' | 'custom' | string;
  customAllowance: number | null;
}

/** Idioma de la interfaz (config.rs › LOCALES). El backend sanea cualquier otro valor a `es`. */
export type Locale = 'es' | 'en';

export interface AppConfig {
  /** Idioma de la interfaz; `es` por defecto */
  locale: Locale;
  /** El usuario ya eligió idioma en el selector de primer arranque (#235). */
  localeSelected: boolean;
  /** Factor de zoom nativo solo de Ajustes; ausente = 1 (100 %). */
  settingsZoom?: number;
  refreshMinutes: number;
  /** Entorno donde viven los CLIs y sus sesiones: `host` o `wsl` (#91/#92) */
  sessionEnv: 'host' | 'wsl';
  /** Distro WSL elegida cuando `sessionEnv` es `wsl` (vacía = sin elegir) */
  wslDistro: string;
  opacity: number;
  compact: boolean;
  /** Mostrar el saldo de resets en los círculos; el popup lo conserva siempre. */
  showResets: boolean;
  /** Diámetro de los círculos (px) */
  orbSize: number;
  /** Color base de anillos y barras (#rrggbb) */
  accentColor: string;
  alwaysOnTop: boolean;
  dockEdge: 'top' | 'bottom' | 'left' | 'right';
  dockOffset: number;
  dockMonitor: string | null;
  autoHide: boolean;
  /** Buscar actualizaciones automáticamente */
  autoUpdate: boolean;
  providerOrder: string[];
  hiddenProviders: string[];
  alerts: AlertsConfig;
  shortcuts: ShortcutsConfig;
  claude: SubscriptionConfig;
  codex: SubscriptionConfig;
  gemini: SubscriptionConfig;
  cursor: SubscriptionConfig;
  grok: SubscriptionConfig;
  copilot: CopilotConfig;
  openrouter: { enabled: boolean };
  anthropicApi: ApiCostConfig;
  openaiApi: ApiCostConfig;
  zai: { enabled: boolean };
  opencodeGo: { enabled: boolean };
  antigravity: { enabled: boolean };
  nan: NanConfig;
  minimax: MiniMaxConfig;
  nineRouter: NineRouterConfig;
  /** Cuentas adicionales de un proveedor (la principal es la de su campo) */
  accounts: Account[];
}

export type AccountProvider =
  | 'claude'
  | 'codex'
  | 'gemini'
  | 'grok'
  | 'cursor'
  | 'copilot'
  | 'nan'
  | 'openrouter'
  | 'anthropic_api'
  | 'openai_api'
  | 'nine_router'
  | 'zai'
  | 'opencode_go';

/** Cuenta adicional (config.rs › Account). `id` = `<proveedor>:<sufijo>` */
export interface Account {
  id: string;
  provider: AccountProvider;
  /** Nombre en la tira: «Claude · Trabajo» */
  label: string;
  enabled: boolean;
  /** Claude, Codex y Gemini: carpeta de sesión del CLI; null = la de Quorb */
  configDir: string | null;
  /** Copilot */
  username: string;
  /** Copilot o NaN */
  plan: string;
  customAllowance: number | null;
  /** Anthropic / OpenAI API */
  monthlyBudgetUsd: number | null;
}

export type SecretKey =
  | 'anthropic_admin_key'
  | 'openai_admin_key'
  | 'nan_api_key'
  | 'nan_session'
  | 'openrouter_api_key'
  | 'minimax_subscription_key'
  | 'minimax_api_key'
  | 'github_token'
  | 'cursor_token'
  | 'nine_router_password'
  | 'nine_router_session'
  | 'nine_router_bound_url'
  | 'zai_api_key'
  | 'opencode_go_api_key'
  | 'resend_api_key';
/** Secreto de la cuenta principal o de una adicional (`<secreto>@<id de cuenta>`) */
export type ScopedSecretKey = SecretKey | `${SecretKey}@${string}`;
export type SecretStatus = Partial<Record<ScopedSecretKey, boolean>>;

/** Límites del tamaño de los círculos (iguales que en config.rs). */
export const ORB_SIZE = { min: 32, max: 80, default: 48 } as const;

/** Punto del historial (src-tauri/src/history.rs) */
export interface Sample {
  t: number;
  p: string;
  l: string;
  v: number;
}
