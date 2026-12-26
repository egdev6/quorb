import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { persistEmailTestAlerts } from './lib/email';
import { listen } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { enable, disable, isEnabled } from '@tauri-apps/plugin-autostart';
import { useAppName } from './lib/app-identity';
import { api } from './lib/api';
import { configKeyFor, isAccountVisible, setAccountVisibility } from './lib/settings-visibility';
import type { Account, AccountProvider, AppConfig, Locale, SecretStatus } from './lib/types';
import { ACCOUNT_SECRETS, accountsOf, newAccount, secretKey } from './lib/accounts';
import { normalizeHex } from './lib/palette';
import { applyExternalConfig, isDirty, isSettingsDirty, liveConfirmedAfter, reconcileAfterSave, reconcileLive, withCanonicalLive } from './lib/settings-dirty';
import { createConfigSync } from './lib/settings-config-sync';
import { quitStateFrom, registerNexoQuitState, type NexoQuitState } from './lib/nexo-quit';
import { createLiveCloseHandler, createLiveSaver, type LiveSaver, type LiveState } from './lib/settings-live';
import { createAutostartController } from './lib/autostart-controller';
import {
  configPersistedAfterSave,
  createWriteQueue,
  enqueueCanonicalConfig,
  runMixedSave,
  mixedSaveMessage,
  reloadSecretsAfterSave,
  type WriteQueue,
} from './lib/settings-save';
import { isConnectionDirty } from './lib/account-health';
import { createCodexInstallController } from './lib/codex-install';
import { detectWindowManager, type WindowManagerInfo } from './lib/wm-detect';
import { osFromUA } from './lib/os-detect';
import { showDesktopCompat } from './lib/desktop-compat';
import { changeLocale as applyLocaleChange, useLocale } from './i18n/use-locale';

import { AlertsSection } from './settings/alerts';
import { AutostartNotice, AutostartSwitch, DesktopSessionNotice, SettingsFoot, SettingsHeadTitles, SettingsNav } from './settings/chrome';
import { LanguageSection } from './settings/language';
import { LookSection } from './settings/look';
import { useSettingsNavCollapse } from './settings/nav-collapse';
import { loadSection, type PageId } from './settings/pages';
import { AccountEditor, AccountsBar } from './settings/providers/accounts';
import { PROVIDER_TABS, ProviderDrawerHead, ProvidersCard, loadTab, providerState, type ProviderTab } from './settings/providers/cards';
import type { HealthProps } from './settings/providers/health';
import {
  AdminApiPanel,
  AntigravityPanel,
  CopilotPanel,
  CursorPanel,
  MiniMaxPanel,
  NanPanel,
  NineRouterPanel,
  OpenCodeGoPanel,
  OpenRouterPanel,
  SubscriptionPanel,
  ZaiPanel,
} from './settings/providers/panels';
import { ShortcutsSection } from './settings/shortcuts';
import { InDrawer } from './settings/ui';
import { ProjectSection, UpdatesSection } from './settings/updates';
import { SettingsZoom } from './settings/zoom';

export function Settings() {
  const appName = useAppName();
  // Idioma de esta ventana: una lectura + `config-changed`; `es` hasta cargar.
  const locale = useLocale();
  const [cfg, setCfg] = useState<AppConfig | null>(null);
  const [baseline, setBaseline] = useState<AppConfig | null>(null);
  // Espejo del estado para la suscripción: el efecto no se recrea en cada render.
  const syncStateRef = useRef<{ baseline: AppConfig | null; draft: AppConfig | null }>({ baseline: null, draft: null });
  syncStateRef.current = { baseline, draft: cfg };
  const [secrets, setSecrets] = useState<SecretStatus>({});
  // CLIs de login instalados (Claude Code, Codex, Gemini): se avisa antes de pulsar
  // «Iniciar sesión» y se detecta solo cuando se instala (cada 5 s o al volver a la ventana).
  // Estado por proveedor: 'ready' | 'missing' | 'stopped' | 'error' (#92).
  // Solo 'missing' propone instalar la CLI: una distro detenida (stopped) o
  // un fallo de WSL (error) no se arreglan instalando nada.
  const [cli, setCli] = useState<Record<string, string>>({});
  // El ENTORNO DEL BORRADOR (host/WSL + distro) es el que se detecta (revisión
  // PR #92, punto 10): `cli_status` refleja lo que el usuario ve, no la config
  // persistida. Cambiar el entorno en el selector re-sondea; el objeto se
  // memoiza para que un render no reinicie el sondeo.
  const cliSessionEnv = cfg?.sessionEnv;
  const cliWslDistro = cfg?.wslDistro;
  const cliEnv = useMemo(
    () => (cliSessionEnv === undefined ? undefined : { sessionEnv: cliSessionEnv, wslDistro: cliWslDistro ?? '' }),
    [cliSessionEnv, cliWslDistro],
  );
  // Ref del entorno: el controlador de instalación de Codex se crea una sola
  // vez y conserva la clausura del primer render; el recheck debe leer el
  // entorno VIGENTE, no el de entonces.
  const cliEnvRef = useRef(cliEnv);
  cliEnvRef.current = cliEnv;
  // UNA secuencia para TODAS las lecturas de `cli_status` — intervalo, foco y
  // `cliRecheck` (revisión PR #253): solo la última petición lanzada escribe
  // el estado, así una respuesta tardía no pisa la del entorno nuevo ni
  // deshabilita «Guardar»/el login con un `missing` viejo.
  const cliSeqRef = useRef(0);
  const requestCliStatus = useCallback(() => {
    const n = ++cliSeqRef.current;
    return api
      .cliStatus(cliEnvRef.current)
      .then((st) => {
        if (n === cliSeqRef.current) setCli(st);
      })
      .catch(() => {});
  }, []);
  // Relectura puntual del CLI fuera del intervalo: la usa la instalación asistida
  // al terminar para habilitar el login sin depender de que la ventana siga abierta.
  const cliRecheck = useCallback(() => {
    void requestCliStatus();
  }, [requestCliStatus]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: the extra dependencies are intentional re-run triggers.
  useEffect(() => {
    let alive = true;
    // Entorno nuevo: el estado anterior es de otro sitio; no se muestra hasta
    // que llegue la lectura vigente (y no puede bloquear el login entremedias).
    setCli({});
    const check = () => {
      if (alive) void requestCliStatus();
    };
    check();
    const t = window.setInterval(check, 5000);
    window.addEventListener('focus', check);
    return () => {
      alive = false;
      // Descarta lo que esté en vuelo: solo la secuencia nueva escribe.
      cliSeqRef.current += 1;
      window.clearInterval(t);
      window.removeEventListener('focus', check);
    };
  }, [cliEnv, requestCliStatus]);
  // Controlador de la instalación asistida de Codex: vive en la raíz de Ajustes
  // para seguir vivo si el aviso del CLI desaparece (o se desmonta) antes de que
  // resuelva la instalación. Nunca instala por sí solo: solo lee estado pasivo.
  const [codexInstaller] = useState(() =>
    createCodexInstallController({
      getStatus: () => api.codexSetupStatus(),
      install: () => api.installCodex(),
      onInstalled: () => cliRecheck(),
    }),
  );
  useEffect(() => {
    codexInstaller.start();
    return () => codexInstaller.stop();
  }, [codexInstaller]);
  const [autostartController] = useState(() => createAutostartController({ read: isEnabled, enable, disable }));
  const [autostartState, setAutostartState] = useState(() => autostartController.getState());
  const [autostartDraft, setAutostartDraft] = useState<boolean | null>(null);
  // El borrador solo se siembra con la primera lectura: los reintentos no pisan ediciones.
  const autostartDraftReady = useRef(false);
  // Guarda síncrona además de `saving`: evita guardados manuales solapados.
  const savingRef = useRef(false);
  const [saved, setSaved] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<ProviderTab>(loadTab);
  // Cuenta abierta en el panel del proveedor: su id, o el del proveedor para la principal.
  const [accountSel, setAccountSel] = useState<string>(tab);
  const { collapsed, onCollapsedChange } = useSettingsNavCollapse();
  // Panel lateral con la configuración del proveedor: entra de derecha a izquierda.
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerClose = useRef<HTMLButtonElement>(null);
  const drawerOpener = useRef<HTMLElement | null>(null);
  const closeDrawer = () => {
    setDrawerOpen(false);
    drawerOpener.current?.focus();
  };
  useEffect(() => {
    if (!drawerOpen) return;
    // El foco entra en el panel cuando ha empezado a deslizarse; Esc lo cierra.
    const t = window.setTimeout(() => drawerClose.current?.focus({ preventScroll: true }), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setDrawerOpen(false);
        drawerOpener.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen]);
  const selectTab = (t: ProviderTab) => {
    drawerOpener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setTab(t);
    setAccountSel(t);
    setDrawerOpen(true);
    try {
      localStorage.setItem('settingsTab', t);
    } catch {
      /* sin almacenamiento */
    }
  };
  const [section, setSection] = useState<PageId>(loadSection);
  useEffect(() => {
    if (section !== 'providers') setDrawerOpen(false);
  }, [section]);
  const selectSection = (p: PageId) => {
    setSection(p);
    try {
      localStorage.setItem('settingsSection', p);
    } catch {
      /* sin almacenamiento */
    }
    document.querySelector('.q-settings__main')?.scrollTo({ top: 0 });
  };
  const [shortcutErrors, setShortcutErrors] = useState<string[]>([]);
  const [shortcutWarnings, setShortcutWarnings] = useState<string[]>([]);
  const savedTimer = useRef<number | undefined>(undefined);
  // Ciclo de vida: en `false` no se actualiza la UI ni se recrean timers.
  const aliveRef = useRef(true);
  const [liveState, setLiveState] = useState<LiveState>({ saving: false, error: null, pending: false, saveError: null });
  const liveRef = useRef<LiveSaver | null>(null);
  // Cola única de escrituras de Ajustes: guardado manual, patch vivo y
  // relecturas se serializan para no pisarse (B5).
  const queueRef = useRef<WriteQueue | null>(null);
  if (!queueRef.current) queueRef.current = createWriteQueue();

  // Estado que consulta el hub de Nexo antes de dejar salir (#281): si hay
  // cambios sin guardar, un guardado en curso o un autoguardado fallido, la
  // salida se rechaza. Se recalcula en cada render para que la respuesta sea la
  // del momento, no la de un render viejo. Va antes del `return` temprano: los
  // hooks no pueden ser condicionales.
  const nexoQuitRef = useRef<NexoQuitState>({ dirty: false, saving: false, failed: false, applyFailed: false });
  nexoQuitRef.current = quitStateFrom({
    dirty: isSettingsDirty(baseline, cfg, autostartState.confirmed, autostartDraft),
    manualSaving: saving,
    live: liveState,
  });
  useEffect(() => registerNexoQuitState(() => nexoQuitRef.current), []);

  // Cola de escrituras de config de Ajustes: el guardado inmediato y el completo
  // no se pisan a medias y la base solo avanza con lo que confirma el backend.
  const enqueueSave = useCallback((build: () => AppConfig | Promise<AppConfig>): Promise<AppConfig> => {
    return queueRef.current!.run(async () => {
      const savedCfg = await api.saveConfig(await build());
      // Si el componente ya no está, no se actualiza la base ni se notifica nada.
      if (aliveRef.current) setBaseline(savedCfg);
      return savedCfg;
    });
  }, []);

  // La prueba de un efecto guarda antes los avisos del formulario: pasa por la
  // misma cola para que la base canónica no quede desincronizada del backend.
  const persistAlerts = (alerts: AppConfig['alerts'], options?: { emailTest: boolean }) =>
    options?.emailTest
      ? persistEmailTestAlerts(alerts, enqueueSave)
      : enqueueSave(() => api.getConfig().then((current) => ({ ...current, alerts }))).then(() => undefined);

  // El selector de Idioma guarda por la misma cola que el resto de Ajustes y
  // también lo adopta en el borrador (ver `changeLocale` en i18n/use-locale).
  // Si el guardado falla, ese helper devuelve el borrador al locale del backend
  // y aquí solo queda avisarlo: el selector ya refleja lo persistido.
  const [localeError, setLocaleError] = useState<string | null>(null);
  const changeLocale = (loc: Locale) =>
    applyLocaleChange(loc, { setDraft: setCfg, getConfig: api.getConfig, enqueueSave })
      .then(() => setLocaleError(null))
      .catch((err: unknown) => setLocaleError(err instanceof Error ? err.message : String(err)));

  const loadSecrets = () => api.secretStatus().then(setSecrets).catch(console.error);

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional dependency list; adding the reported values would change when this hook re-runs.
  useEffect(() => {
    api
      .getConfig()
      .then((c) => {
        setCfg(c);
        setBaseline(c);
      })
      .catch(console.error);
    loadSecrets();
    api
      .shortcutErrors()
      .then(setShortcutErrors)
      .catch(() => {});
    api
      .shortcutWarnings()
      .then(setShortcutWarnings)
      .catch(() => {});
  }, []);

  // Ciclo de vida del autostart (simétrico para StrictMode): la lectura inicial
  // la dispara `start()`; `stop()` descarta resultados en vuelo al desmontar.
  useEffect(() => {
    const off = autostartController.subscribe((s) => {
      setAutostartState(s);
      if (s.confirmed !== null && !autostartDraftReady.current) {
        autostartDraftReady.current = true;
        setAutostartDraft(s.confirmed);
      }
    });
    autostartController.start();
    return () => {
      off();
      autostartController.stop();
    };
  }, [autostartController]);

  // Bloque «Sesión de escritorio» (solo Linux): informa de límites por superficie
  // según el compositor detectado. El error de lectura se muestra silencioso
  // (sin intervención): no es un ajuste, es un estado informativo.
  const [wmInfo, setWmInfo] = useState<WindowManagerInfo | null>(null);
  useEffect(() => {
    if (!showDesktopCompat(navigator.userAgent)) return;
    detectWindowManager()
      .then(setWmInfo)
      .catch(() => {}); // sin lectura (p. ej. sin entorno de escritorio): el bloque no aparece
  }, []);

  // Ciclo de vida del componente: al desmontar se marca inactivo y se limpia el
  // timer de mensajes. Simétrico para StrictMode (setup/cleanup/setup).
  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      window.clearTimeout(savedTimer.current);
    };
  }, []);

  // El autosave vivo se crea en un efecto (no en render) para que la simetría de
  // StrictMode cree una instancia nueva tras cada cleanup en vez de revivir una
  // desechada, que ignoraría los pushes siguientes (B3).
  useEffect(() => {
    const queue = queueRef.current!;
    let self: LiveSaver | null = null;
    const saver = createLiveSaver({
      delay: 120,
      // Patch atómico por la misma cola que el guardado manual: sin carreras (B5).
      save: (patch) => queue.run(() => api.patchLiveConfig(patch)),
      onSaved: (config, patch) => {
        // Descarta resultados de una instancia ya reemplazada o desmontada.
        if (liveRef.current !== self || !aliveRef.current) return;
        setCfg((c) => (c ? reconcileLive(c, patch, config) : c));
      },
    });
    self = saver;
    liveRef.current = saver;
    setLiveState(saver.getState());
    const off = saver.subscribe(setLiveState);
    return () => {
      off();
      if (liveRef.current === saver) liveRef.current = null;
      saver.dispose();
    };
  }, []);

  // Cerrar la ventana (la X o el botón «Cerrar») no debe perder el último cambio
  // vivo ni cerrarse con un fallo sin resolver: se frena el cierre, se envía lo
  // pendiente y, si algo queda sin resolver, la ventana sigue abierta con su
  // error y reintento visibles (B4).
  useEffect(() => {
    const win = getCurrentWindow();
    let unlisten: (() => void) | undefined;
    let disposed = false;
    win
      .onCloseRequested(
        createLiveCloseHandler(
          () => liveRef.current,
          () => win.close(),
        ),
      )
      .then((u) => {
        if (disposed) u();
        else unlisten = u;
      })
      .catch(() => {});
    return () => {
      disposed = true;
      unlisten?.();
    };
  }, []);

  // Adopta la config que cambian otros sin pisar los campos manuales sin guardar.
  useEffect(() => {
    const sync = createConfigSync({
      listen: (onChange) => listen('config-changed', onChange),
      getConfig: () => api.getConfig(),
      current: () => {
        const s = syncStateRef.current;
        if (!aliveRef.current || !s.baseline || !s.draft) return null;
        return { baseline: s.baseline, draft: s.draft, live: liveRef.current?.latestLive() ?? {} };
      },
      apply: (next) => {
        if (!aliveRef.current) return;
        setBaseline(next.baseline);
        setCfg(next.draft);
      },
    });
    return () => sync.dispose();
  }, []);

  if (!cfg) return <div className="q-settings" />;

  const dirty = isSettingsDirty(baseline, cfg, autostartState.confirmed, autostartDraft);

  const set = <K extends keyof AppConfig>(key: K, patch: Partial<AppConfig[K]> | AppConfig[K]) =>
    setCfg((c) =>
      c
        ? ({
            ...c,
            [key]: typeof patch === 'object' && patch !== null && !Array.isArray(patch) ? { ...(c[key] as object), ...(patch as object) } : patch,
          } as AppConfig)
        : c,
    );

  const setVisibility = (id: string, enabled: boolean) => setCfg((c) => (c ? setAccountVisibility(c, id, enabled) : c));

  // Personalización inmediata (#97): tamaño, color y los seis controles de la
  // tira se aplican ya y se persisten por patch atómico del backend. No cuentan
  // como cambios manuales, así «Guardar cambios» sigue gobernando solo el resto
  // del formulario (y el autostart, que es otro flujo).
  const liveChange = (patch: Partial<AppConfig>) => {
    setCfg((c) => (c ? { ...c, ...patch } : c)); // optimista, para verlo ya
    liveRef.current?.push(patch);
  };
  const changeOrbSize = (v: number) => liveChange({ orbSize: v });
  const changeAccent = (hex: string) => liveChange({ accentColor: normalizeHex(hex) });

  const save = async (): Promise<boolean> => {
    // Un guardado ya en marcha no confirma nada: quien espere para abrir un
    // login recibe `false` y no abre la cuenta antes de que esté persistida.
    if (savingRef.current) return false;
    savingRef.current = true;
    setSaving(true);
    // Lee el backend antes de armar la instantánea: un cambio externo sin aviso no se pisa.
    const live = liveRef.current?.latestLive() ?? {};
    const fresh = await api.getConfig().catch(() => null);
    const merged = fresh && baseline ? applyExternalConfig(baseline, cfg, fresh, live) : null;
    const snapshot = merged ? merged.draft : withCanonicalLive(cfg, live);
    const desired = autostartDraft; // instantánea del borrador al pulsar Guardar
    const cfgDirtyNow = isDirty(merged ? merged.baseline : baseline, snapshot);
    const autostartDirtyNow = autostartState.confirmed !== null && desired !== null && desired !== autostartState.confirmed;
    let message: string | null = null;
    let persisted = false;
    try {
      const result = await runMixedSave(
        {
          configDirty: cfgDirtyNow,
          configSnapshot: snapshot,
          autostartDirty: autostartDirtyNow,
          autostartDesired: desired ?? autostartState.confirmed ?? false,
        },
        {
          // Con fusión, la instantánea viene de la lectura fresca: sólo se superponen
          // los vivos confirmados después de esa foto.
          saveConfig: (s) =>
            enqueueCanonicalConfig(
              enqueueSave,
              s,
              merged ? () => liveConfirmedAfter(live, liveRef.current?.latestLive() ?? {}) : () => liveRef.current?.latestLive() ?? {},
            ),
          applyAutostart: (d) => autostartController.apply(d),
        },
      );
      // Guardada o sin cambios que guardar: la config persistida es la misma.
      // Un fallo del autostart no impide abrir el login de la cuenta.
      persisted = configPersistedAfterSave(result);
      // El backend ya escribió; si el componente se desmontó a mitad, no tocamos UI.
      if (!aliveRef.current) return false;
      if (result.config.status === 'saved') {
        const savedCfg = result.config.saved;
        // No descartes ediciones hechas mientras se guardaba: adopta lo canónico
        // del backend salvo en los campos que el usuario tocó después.
        setCfg((latest) => (latest ? reconcileAfterSave({ draftAtClick: cfg, snapshot, merged: merged !== null, saved: savedCfg, latest }) : savedCfg));
        const [errors, warnings, status] = await Promise.all([
          api.shortcutErrors().catch(() => []),
          api.shortcutWarnings().catch(() => []),
          // secret_status solo enumera cuentas persistidas: sin releerlo, una key
          // guardada antes de crear la cuenta deja el proveedor en «Falta conectar».
          reloadSecretsAfterSave(result.config, () => api.secretStatus()).catch(() => null),
        ]);
        if (!aliveRef.current) return false;
        setShortcutErrors(errors);
        setShortcutWarnings(warnings);
        if (status) setSecrets(status);
      }
      // Mensaje explícito por parte: nunca un «Guardado ✓» conjunto falso.
      message = mixedSaveMessage(result, locale);
      setSaved(message);
    } catch (e) {
      persisted = false;
      if (aliveRef.current) {
        message = String(e);
        setSaved(message);
      }
    } finally {
      // El candado se libera siempre, aunque el componente se haya desmontado.
      savingRef.current = false;
      if (aliveRef.current) {
        setSaving(false);
        if (message) savedTimer.current = window.setTimeout(() => setSaved(null), 2500);
      }
    }
    return persisted;
  };

  const tabAccounts = accountsOf(cfg, tab);
  // Paso de comprobación: se repite al guardar o al cambiar una clave, y avisa si
  // hay cambios sin guardar en esa cuenta (se comprueba siempre lo guardado).
  const secretsSig = JSON.stringify(secrets);
  const sectionDirty = (id: string) => {
    const acc = cfg.accounts.find((a) => a.id === id);
    const k = configKeyFor(acc?.provider ?? id);
    // El entorno (host/WSL + distro) es parte de la conexión (revisión PR
    // #92): cambiarlo y pulsar iniciar sesión sin guardar usaría el entorno
    // guardado, no el que se ve.
    const envOf = (c: typeof cfg) => ({ sessionEnv: c.sessionEnv, wslDistro: c.wslDistro });
    return isConnectionDirty(
      acc,
      baseline?.accounts.find((a) => a.id === id),
      k ? cfg[k] : undefined,
      k ? baseline?.[k] : undefined,
      envOf(cfg),
      baseline ? envOf(baseline) : undefined,
    );
  };
  const healthFor = (id: string, hidden: boolean): HealthProps => ({
    saved: baseline,
    secretsSig,
    dirty: sectionDirty(id),
    hidden,
    saving,
    onSave: save,
    locale,
  });
  const panel = { locale, cfg, secrets, set, setVisibility, loadSecrets, healthFor };
  const selAccount = tabAccounts.find((a) => a.id === accountSel) ?? null;
  /** Contenido del panel de cada pestaña del drawer (quorb#356): panel del
   *  proveedor en la pestaña principal y `AccountEditor` en cada cuenta. Vive
   *  aquí porque depende del estado de Settings; el estado persistente ya está
   *  levantado en `cfg`, así que al desmontar el panel al cambiar de pestaña no
   *  se pierde nada (contrato de `Tabs`). */
  const renderDrawerContent = (id: string): ReactNode => {
    const a = tabAccounts.find((x) => x.id === id);
    if (!a) {
      return (
        <>
          {(tab === 'claude' || tab === 'codex' || tab === 'gemini' || tab === 'grok') && (
            <SubscriptionPanel {...panel} p={tab} cli={cli} codexInstall={codexInstaller} onCodexRecheck={cliRecheck} />
          )}

          {tab === 'cursor' && <CursorPanel {...panel} />}
          {tab === 'antigravity' && <AntigravityPanel {...panel} />}

          {tab === 'copilot' && <CopilotPanel {...panel} />}

          {tab === 'minimax' && <MiniMaxPanel {...panel} />}
          {tab === 'openrouter' && <OpenRouterPanel {...panel} />}

          {tab === 'zai' && <ZaiPanel {...panel} />}

          {tab === 'opencode_go' && <OpenCodeGoPanel {...panel} />}

          {tab === 'nan' && <NanPanel {...panel} />}

          {tab === 'nine_router' && <NineRouterPanel {...panel} />}

          {(tab === 'anthropic_api' || tab === 'openai_api') && <AdminApiPanel {...panel} tab={tab} />}
        </>
      );
    }
    return (
      <AccountEditor
        locale={locale}
        account={a}
        visible={isAccountVisible(cfg, a.id, a.enabled)}
        onVisibility={(v) => setVisibility(a.id, v)}
        persisted={accountPersisted(a)}
        secrets={secrets}
        onChange={(patch) => patchAccount(a.id, patch)}
        onRemove={() => removeAccount(a)}
        onSecrets={loadSecrets}
        health={healthFor(a.id, !a.enabled)}
        cliMissing={cli[a.provider] === 'missing'}
        sessionEnv={cfg.sessionEnv}
        wslDistro={cfg.wslDistro}
        loginCommand={a.provider === 'claude' || a.provider === 'codex' || a.provider === 'gemini' || a.provider === 'grok' ? cfg[a.provider].loginCommand : ''}
        codexInstall={codexInstaller}
        onCodexRecheck={cliRecheck}
      />
    );
  };
  const addAccount = () => {
    const a = newAccount(cfg, tab as AccountProvider);
    set('accounts', [...cfg.accounts, a]);
    setAccountSel(a.id);
  };
  const patchAccount = (id: string, patch: Partial<Account>) =>
    set(
      'accounts',
      cfg.accounts.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    );
  /** ¿Está guardada tal cual? El login por CLI la busca en la config guardada. */
  const accountPersisted = (a: Account) => {
    const b = baseline?.accounts.find((x) => x.id === a.id);
    return !!b && b.configDir === a.configDir;
  };
  const removeAccount = (a: Account) => {
    set(
      'accounts',
      cfg.accounts.filter((x) => x.id !== a.id),
    );
    setAccountSel(tab);
    // Si nunca se guardó, el backend no sabrá borrar sus claves al guardar: se borran ya.
    if (!baseline?.accounts.some((x) => x.id === a.id)) {
      Promise.all(ACCOUNT_SECRETS[a.provider].map((k) => api.setSecret(secretKey(k, a.id), '')))
        .then(loadSecrets)
        .catch(console.error);
    }
  };
  const pendingProviders = PROVIDER_TABS.filter((t) => providerState(t.id, cfg, secrets) === 'warn').length;

  return (
    <div className="q-settings">
      <SettingsNav
        appName={appName}
        section={section}
        locale={locale}
        collapsed={collapsed}
        onSelectSection={selectSection}
        onCollapsedChange={onCollapsedChange}
        pendingProviders={pendingProviders}
        shortcutErrors={shortcutErrors}
        shortcutWarnings={shortcutWarnings}
      />

      <main className="q-settings__main">
        <div className="q-settings__content">
          <header className="q-head">
            <SettingsHeadTitles locale={locale} section={section} />
            <AutostartSwitch
              locale={locale}
              checked={autostartDraft ?? autostartState.confirmed ?? false}
              disabled={autostartState.busy || autostartState.confirmed === null}
              onChange={setAutostartDraft}
            />
          </header>

          {autostartState.error && (
            <AutostartNotice
              locale={locale}
              error={autostartState.error}
              unread={autostartState.confirmed === null}
              busy={autostartState.busy}
              onRetry={() => void autostartController.load()}
            />
          )}

          {wmInfo && <DesktopSessionNotice locale={locale} wmInfo={wmInfo} />}

          {section === 'providers' && (
            <ProvidersCard
              locale={locale}
              cfg={cfg}
              secrets={secrets}
              tab={tab}
              drawerOpen={drawerOpen}
              onSelectTab={selectTab}
              onRefreshMinutes={(minutes) => set('refreshMinutes', minutes)}
              onSessionEnv={(env) => set('sessionEnv', env)}
              onWslDistro={(distro) => set('wslDistro', distro)}
              platform={osFromUA(navigator.userAgent)}
            />
          )}

          {section === 'look' && (
            <>
              <div className="q-grid-2 q-grid-2--lead">
                <LookSection
                  locale={locale}
                  cfg={cfg}
                  liveError={liveState.error}
                  onOrbSize={changeOrbSize}
                  onAccent={changeAccent}
                  onLiveChange={liveChange}
                  onRetry={() => void liveRef.current?.retry()}
                />

                <LanguageSection locale={locale} error={localeError} onChange={changeLocale} />

                <SettingsZoom locale={locale} zoom={cfg.settingsZoom} onChange={(settingsZoom) => liveChange({ settingsZoom })} />
              </div>
            </>
          )}

          {section === 'alerts' && (
            <div className="q-grid-2">
              <AlertsSection
                locale={locale}
                alerts={cfg.alerts}
                onAlerts={(patch) => set('alerts', patch)}
                onPersist={persistAlerts}
                onError={setSaved}
                secrets={secrets}
                onSecrets={loadSecrets}
              />
            </div>
          )}

          {section === 'shortcuts' && (
            <ShortcutsSection
              locale={locale}
              shortcuts={cfg.shortcuts}
              onShortcuts={(patch) => set('shortcuts', patch)}
              errors={shortcutErrors}
              warnings={shortcutWarnings}
            />
          )}

          {section === 'updates' && (
            <div className="q-grid-2">
              <UpdatesSection locale={locale} auto={cfg.autoUpdate} onAuto={(v) => set('autoUpdate', v)} />
              <ProjectSection locale={locale} />
            </div>
          )}
        </div>

        <SettingsFoot locale={locale} variant="window" saved={saved} dirty={dirty} saving={saving} onSave={save} onClose={() => getCurrentWindow().close()} />
      </main>

      {section === 'providers' && (
        <>
          <div className="q-drawer-scrim" data-open={drawerOpen || undefined} onClick={closeDrawer} aria-hidden="true" />
          <aside
            className="q-drawer"
            data-open={drawerOpen || undefined}
            role="dialog"
            aria-modal="true"
            aria-labelledby="q-drawer-title"
            aria-hidden={!drawerOpen}
            inert={!drawerOpen}
          >
            <ProviderDrawerHead locale={locale} tab={tab} state={providerState(tab, cfg, secrets)} closeRef={drawerClose} onClose={closeDrawer} />
            <div className="q-drawer__body" key={tab}>
              <InDrawer.Provider value={true}>
                <AccountsBar
                  locale={locale}
                  tab={tab}
                  accounts={tabAccounts}
                  selectedId={selAccount?.id ?? tab}
                  onSelect={setAccountSel}
                  onAdd={addAccount}
                  renderContent={renderDrawerContent}
                />
              </InDrawer.Provider>
            </div>
            <SettingsFoot locale={locale} variant="drawer" saved={saved} dirty={dirty} saving={saving} onSave={save} onClose={closeDrawer} />
          </aside>
        </>
      )}
    </div>
  );
}

export { SecretInput } from './settings/ui';
export { SettingsFoot, AutostartSwitch, AutostartNotice, DesktopSessionNotice, SettingsHeadTitles, SettingsNav } from './settings/chrome';
export { LanguageSection } from './settings/language';
export { LookSection } from './settings/look';
export { MomentEffect, EmailStatusLine, AlertsSection } from './settings/alerts';
export { ShortcutRow, ShortcutNotices, ShortcutsSection } from './settings/shortcuts';
export { UpdatesSection, ProjectSection } from './settings/updates';
export { NanConnect, NanProbe, NineRouterConnect } from './settings/providers/connections';
export { type Health, healthSummary, HealthStepView } from './settings/providers/health';
export { CliMissing, CliMissingWsl, CliConnectView } from './settings/providers/cli-connect';
export { AccountEditor, AccountsBar } from './settings/providers/accounts';
export { ProvidersCard, ProviderDrawerHead } from './settings/providers/cards';
export {
  SubscriptionPanel,
  CursorPanel,
  AntigravityPanel,
  CopilotPanel,
  MiniMaxPanel,
  ZaiPanel,
  OpenCodeGoPanel,
  OpenRouterPanel,
  NanPanel,
  NineRouterPanel,
  AdminApiPanel,
} from './settings/providers/panels';
