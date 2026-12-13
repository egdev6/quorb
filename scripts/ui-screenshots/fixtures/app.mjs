import { CAPTURE_TIME } from '../determinism.mjs';
import { captureDpr, MONITOR } from '../views.mjs';

const HOUR = 3600;
const accent = '#ff0036';
const providerOrder = ['claude', 'codex', 'openrouter'];
const orbSize = 48;
const opacity = 0.94;
const refreshMinutes = 5;
const iso = (secondsFromNow) => new Date(CAPTURE_TIME + secondsFromNow * 1000).toISOString();
const subscription = (loginCommand, enabled = false) => ({ enabled, loginCommand, credentialsPath: null });
const apiCost = { enabled: false, monthlyBudgetUsd: null };

function config(locale, label) {
  return {
    locale,
    localeSelected: label !== 'locale',
    refreshMinutes,
    sessionEnv: 'host',
    wslDistro: '',
    opacity,
    compact: false,
    showResets: true,
    orbSize,
    accentColor: accent,
    alwaysOnTop: true,
    dockEdge: 'top',
    dockOffset: 0.5,
    dockMonitor: null,
    autoHide: false,
    autoUpdate: true,
    providerOrder,
    hiddenProviders: [],
    alerts: {
      enabled: true,
      native: true,
      threshold: 90,
      exceededEffect: 'confetti',
      onReset: true,
      resetEffect: 'glow',
      exceededMedia: null,
      resetMedia: null,
      mediaSize: 'medium',
      mediaSound: false,
      email: { enabled: true, consent: true, sender: 'quorb@example.test', recipient: 'alerts@example.test' },
    },
    shortcuts: { enabled: true, toggle: 'Ctrl+Alt+U', openPeak: 'Ctrl+Alt+P', refresh: 'Ctrl+Alt+R' },
    claude: subscription('claude', true),
    codex: subscription('codex', true),
    gemini: subscription('gemini'),
    cursor: subscription(''),
    grok: subscription('grok'),
    copilot: { enabled: false, username: '', plan: 'pro', customAllowance: null },
    openrouter: { enabled: true },
    anthropicApi: apiCost,
    openaiApi: apiCost,
    zai: { enabled: false },
    opencodeGo: { enabled: false },
    antigravity: { enabled: false },
    nan: {
      enabled: false,
      baseUrl: 'https://api.nan.builders/v1',
      plan: 'member',
      usageUrl: null,
      usedPointer: null,
      limitPointer: null,
      usageLabel: null,
      billingDay: 1,
    },
    minimax: { enabled: false, baseUrl: 'https://api.minimax.io' },
    nineRouter: { enabled: false, baseUrl: 'http://localhost:20128', period: '7d', monthlyBudgetUsd: null, showSubProviders: false, minSpendUsd: 0 },
    accounts: [],
  };
}

const meter = (id, label, percent, windowSeconds, secondsToReset) => ({
  id,
  label,
  percent,
  used: null,
  limit: null,
  unit: null,
  resetsAt: iso(secondsToReset),
  windowSeconds,
});

function usageReports(locale) {
  const en = locale === 'en';
  const base = { status: 'ok', action: null, message: null, fetchedAt: iso(-60) };
  return [
    {
      ...base,
      id: 'claude',
      name: 'Claude',
      kind: 'subscription',
      plan: 'Pro',
      meters: [
        meter('session', en ? 'Session · 5 h' : 'Sesión · 5 h', 37, 5 * HOUR, 2 * HOUR),
        meter('weekly', en ? 'Week · all' : 'Semana · todos', 58, 168 * HOUR, 48 * HOUR),
      ],
      spend: null,
    },
    {
      ...base,
      id: 'codex',
      name: 'Codex',
      kind: 'subscription',
      plan: 'Plus',
      availableResets: 2,
      meters: [meter('session', en ? 'Session · 5 h' : 'Sesión · 5 h', 83, 5 * HOUR, HOUR), meter('weekly', en ? 'Week' : 'Semana', 26, 168 * HOUR, 86 * HOUR)],
      spend: null,
    },
    {
      ...base,
      id: 'openrouter',
      name: 'OpenRouter',
      kind: 'api',
      plan: null,
      meters: [
        {
          id: 'balance_spent',
          label: en ? 'Balance spent' : 'Saldo gastado',
          percent: 26.13,
          used: 26.13,
          limit: 100,
          unit: 'USD',
          resetsAt: null,
          windowSeconds: null,
        },
      ],
      spend: { amount: 8.17, currency: 'USD', periodLabel: en ? 'This month' : 'Este mes', budget: null },
    },
  ];
}

// Sample.t is Unix seconds; Sample.l is the stable meter ID, not its translation.
function history(report) {
  const hoursAgo = [3, 2, 1, 0];
  return hoursAgo.flatMap((hours, i) =>
    report.meters.map((m) => ({ t: CAPTURE_TIME / 1000 - hours * HOUR, p: report.id, l: m.id, v: m.percent - (3 - i) * 6 })),
  );
}

const position = { x: 0, y: 0 };
const monitorFor = (scaleFactor) => ({
  name: 'Capture monitor',
  position,
  size: MONITOR,
  workArea: { position, size: { width: MONITOR.width, height: MONITOR.height - 40 } },
  scaleFactor,
});

export function makeFixture(locale, view, version, scaleFactor = captureDpr(view)) {
  const monitor = monitorFor(scaleFactor);
  const cfg = config(locale, view.label);
  const reports = usageReports(locale);
  const claude = reports[0];

  return {
    responses: {
      get_config: cfg,
      fetch_usage: reports,
      get_history: history(claude),
      check_provider: claude, // The fixture's default Settings drawer is Claude.
      email_status: 'accepted',
      secret_status: { openrouter_api_key: true, resend_api_key: true },
      cli_status: { claude: 'ready', codex: 'ready', gemini: 'missing', grok: 'missing' },
      codex_setup_status: { supported: true, busy: false, nodeAvailable: true, installed: true, package: '@openai/codex', message: null, outcome: null },
      account_session: true,
      session_stamp: 1,
      shortcut_errors: [],
      shortcut_warnings: [],
      updater_mode: 'native',
      get_wm_info: { displayBackend: 'x11' },
      show_detail: true,
      // Tauri's Rust unit result travels as JSON null, not undefined.
      set_surface_clip: null,
      set_tray_tooltip: null,
      overlay_done: null,
      'plugin:app|name': 'Quorb',
      'plugin:app|version': version,
      'plugin:autostart|is_enabled': true,
      'plugin:dialog|open': null,
      'plugin:notification|is_permission_granted': false,
      'plugin:opener|open_url': null,
      'plugin:process|restart': null,
      'plugin:updater|check': null,
      'plugin:window|available_monitors': [monitor],
      'plugin:window|current_monitor': monitor,
      'plugin:window|primary_monitor': monitor,
      'plugin:window|inner_size': view.viewport,
      'plugin:window|outer_size': view.viewport,
      'plugin:window|outer_position': position,
      'plugin:window|scale_factor': scaleFactor,
      'plugin:window|set_size': null,
      'plugin:window|is_minimized': false,
      'plugin:window|is_visible': true,
      'plugin:window|show': null,
      'plugin:window|hide': null,
      'plugin:window|get_all_windows': ['widget', 'detail', 'settings', 'overlay'],
    },
    detail: {
      revision: 1,
      report: claude,
      area: { x: 0, y: 0, w: MONITOR.width, h: monitor.workArea.size.height },
      strip: { x: 832, y: 0, w: 256, h: 72 },
      edge: 'top',
      anchor: MONITOR.width / 2,
      width: view.viewport.width,
      maxHeight: view.viewport.height,
      scaleFactor,
      orbSize,
      opacity,
      // The backend event carries the already resolved palette.
      colors: [accent, '#ffebef', '#ff859f'],
      updatedAt: CAPTURE_TIME - 60_000,
      refreshMinutes,
      error: null,
      usageUrl: 'https://claude.ai/settings/usage',
    },
    overlay: { kind: 'confetti', moment: 'exceeded', mediaPath: null, mediaSize: 'medium', mediaSound: false, accent },
  };
}

export function desktopResponses(version, area, dockEdge, scaleFactor) {
  const { responses } = makeFixture('es', { label: 'widget', viewport: area }, version, scaleFactor);
  const claude = responses.fetch_usage[0];
  const demo = (id, name, plan, meters, extra = {}) => ({ ...claude, id, name: `${name} · DEMO`, plan, meters, ...extra });
  const reports = [
    demo(
      'nan',
      'NaN Builders',
      'plan.premium',
      [
        { ...meter('allocation', 'Asignación del periodo', 42, 720 * HOUR, 216 * HOUR), used: 2100, limit: 5000, unit: 'credits' },
        { ...meter('balance', 'Saldo de packs', null, null, 600 * HOUR), used: 725, unit: 'credits' },
      ],
      {
        breakdown: [
          { label: 'Modelo Ejemplo A', amount: 1250, unit: 'credits' },
          { label: 'Modelo Ejemplo B', amount: 850, unit: 'credits' },
        ],
      },
    ),
    demo('opencode_go', 'OpenCode Go', 'Go Plus', [
      meter('five_hour', 'Sesión 5 h', 36, 5 * HOUR, 2 * HOUR),
      meter('weekly', 'Semanal', 58, 168 * HOUR, 72 * HOUR),
      meter('billing_cycle', 'Ciclo de facturación', 24, 720 * HOUR, 360 * HOUR),
    ]),
    demo('antigravity', 'Antigravity', 'Ejemplo', [
      meter('model_a', 'Ejemplo A', 31, 5 * HOUR, 3 * HOUR),
      meter('model_b', 'Ejemplo B', 64, 168 * HOUR, 80 * HOUR),
    ]),
    demo(claude.id, claude.name, claude.plan, claude.meters),
  ];
  const size = { width: area.width * scaleFactor, height: area.height * scaleFactor };
  const monitor = { ...monitorFor(scaleFactor), size, workArea: { position, size } };
  return {
    ...responses,
    get_config: {
      ...responses.get_config,
      dockEdge,
      orbSize: 60,
      providerOrder: reports.map(({ id }) => id),
      nan: { ...responses.get_config.nan, enabled: true },
      opencodeGo: { enabled: true },
      antigravity: { enabled: true },
      codex: { ...responses.get_config.codex, enabled: false },
      openrouter: { enabled: false },
    },
    fetch_usage: reports,
    get_history: reports.flatMap((report) => history({ ...report, meters: report.meters.filter(({ percent }) => percent !== null) })),
    cancel_widget_placement: null,
    'plugin:window|available_monitors': [monitor],
    'plugin:window|current_monitor': monitor,
    'plugin:window|primary_monitor': monitor,
  };
}
