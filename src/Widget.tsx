import { Pressable } from '@egdev/ui';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { availableMonitors, currentMonitor, cursorPosition, getAllWindows, getCurrentWindow, primaryMonitor, type Monitor } from '@tauri-apps/api/window';
import { PhysicalPosition } from '@tauri-apps/api/dpi';
import { emitTo, listen } from '@tauri-apps/api/event';
import { isPermissionGranted, requestPermission, sendNotification } from '@tauri-apps/plugin-notification';
import { api, type WidgetPatch } from './lib/api';
import { mergeReports, peakMeter, sessionsLost, trayTooltip } from './lib/format';
import { derivePalette } from './lib/palette';
import { detectAlerts, effectFor, nativeAlertsEnabled, notificationText, type AlertMemory } from './lib/alerts';
import { dispatchEmailAlerts } from './lib/email';
import { applyOrder, dropIndex, moveTo, officialUsageUrl } from './lib/order';
import { contains, isEdge, isVertical, nearestEdge, panelHeightLimit, stripRect, type Edge, type Rect } from './lib/dock';
import { ORB_SIZE, type AppConfig, type UsageReport } from './lib/types';
import { checkForUpdate, emitUpdateAvailable, installUpdate, shouldNotifyUpdate, startUpdatePolling, updateErrorText, type UpdatePhase } from './lib/updater';
import { useUpdaterMode } from './lib/useUpdater';
import { retryWithBackoff, USAGE_RETRY } from './lib/startup';
import { createSessionMonitor } from './lib/session-monitor';
import { envKey, needsRefresh } from './lib/widget-refresh';
import { useWidgetStartup } from './lib/use-widget-startup';
import { createWidgetRecovery, shouldAuditNativePosition } from './lib/widget-recovery';
import {
  placementOutcome,
  readPlacementWithRetries,
  reasonKey,
  samePlacement,
  type WidgetPlacementReason,
  type WidgetPlacementReport,
} from './lib/widget-placement';
import { clickPanel, closePanel, hoverPanel, isReorderGesture, NO_PANEL, panelHoldsOpen, type PanelState } from './lib/anchor-panel';
import { pointerInsideViewport } from './lib/pointer-viewport';
import { holdOnDrop, onOrbEnter, onOrbLeave, orbIdAtPoint, NO_HOLD, type ReorderHold } from './lib/reorder-hold';
import { createFocusTracker, FOCUS_EVENT, type OwnWindow } from './lib/anchor-focus';
import {
  createLatestQueue,
  physicalPanelBounds,
  samePhysical,
  DETAIL_EVENTS,
  DETAIL_WINDOW,
  isCurrentDetailInteraction,
  panelWidthFor,
  type DetailInteraction,
  type DetailState,
  type PhysicalBounds,
} from './lib/detail-panel';
import { createDetailPresence, presenceFromPoint, shouldSampleNativePresence } from './lib/detail-presence';
import {
  forgetSurface,
  nextPointerTarget,
  POINTER_SURFACE_EVENT,
  pointerInsideWidget,
  shouldArmClose,
  type HoverTransition,
  type PointerPresence,
  type PointerSurfacePayload,
  type PointerTarget,
} from './lib/hover-presence';
import { openDelayForOs, osFromUA } from './lib/os-detect';
import { ProviderGauge } from './components/ProviderGauge';
import { accountTags } from './lib/accounts';
import { clipSurfaceSafely, measureSurfaceClip } from './lib/surface-clip';
import { peekRect, usesPeekWindow, waitForViewport, watchPreparation } from './lib/auto-hide';
import { useDockReveal } from './lib/useDockReveal';
import { useTextScale } from './lib/useTextScale';
import { toCss, toMonitor } from './lib/text-scale';
import { currentDragMode, dragMode, fallbackDragMode, resetDragMode, setDragMode } from './lib/drag-session';
import { detectWindowManager } from './lib/wm-detect';
import { t } from './i18n';
import { localeFrom } from './i18n/use-locale';
import { StripFallback } from './components/StripFallback';
import { StripTools } from './components/StripTools';

const CLOSE_DELAY = 280;
/**
 * Platform-scoped, not global: Linux needs the long delay because nothing else
 * contains an accidental sweep there, while Windows and macOS keep the original
 * 90 ms. The rationale and the per-platform values live in `openDelayForOs()`.
 */
const OPEN_DELAY = openDelayForOs(osFromUA(navigator.userAgent));
const HIDE_DELAY = 900;
/** Tras un aviso, la tira se muestra este tiempo aunque esté en auto-ocultar. */
const REVEAL_MS = 6000;

/** Zona útil del monitor (sin barra de tareas) en píxeles lógicos + escala + monitor completo en físicos. */
interface Geo {
  area: Rect;
  sf: number;
  monitor: string | null;
  screen: { x: number; y: number; width: number; height: number };
}

type WithWorkArea = Monitor & {
  workArea?: { position: { x: number; y: number }; size: { width: number; height: number } };
};

function geoOf(m: Monitor): Geo {
  // `workArea` excluye la barra de tareas; si la API no lo trae, usamos el monitor entero.
  const wa = (m as WithWorkArea).workArea ?? { position: m.position, size: m.size };
  const sf = m.scaleFactor || 1;
  return {
    area: { x: wa.position.x / sf, y: wa.position.y / sf, w: wa.size.width / sf, h: wa.size.height / sf },
    sf,
    monitor: m.name ?? null,
    screen: { x: m.position.x, y: m.position.y, width: m.size.width, height: m.size.height },
  };
}

async function resolveGeo(name: string | null): Promise<Geo | null> {
  const all = await availableMonitors().catch(() => [] as Monitor[]);
  // El principal es sólo el respaldo de la solicitud (#113); no sustituye el monitor guardado (#314).
  const m =
    (name ? all.find((x) => x.name === name) : undefined) ?? (await primaryMonitor().catch(() => null)) ?? (await currentMonitor().catch(() => null)) ?? all[0];
  return m ? geoOf(m) : null;
}

/**
 * Avisa al backend de que la persona está arrastrando la tira (#314): el
 * backend no corrige nada mientras dura.
 */
function notifyDragActive(active: boolean): void {
  dragGate.seq = nextDragSeq(dragGate.seq, dragSeqBase);
  void api.setDragActive(active, dragGate.seq).catch((e) => {
    console.warn('quorb: no se pudo avisar al backend del arrastre', e);
  });
}

/**
 * El número del siguiente aviso del arrastre (#314, S16): **sólo crece**.
 */
export function nextDragSeq(current: number, base: number): number {
  return Math.max(current + 1, base);
}

/**
 * La puerta del arrastre (#314): una **bandera global** del backend.
 */
const dragGate = { armed: false, pointer: -1, timer: 0, seq: 0 };

/**
 * La base de la secuencia del arrastre (#314, S16): aquí se guarda **el máximo**
 * de las semillas.
 */
let dragSeqBase = Date.now() + 1000;

/**
 * Pide al backend la semilla de la secuencia del arrastre (#314, S16): el front
 * se reinicia con el webview y el backend no.
 */
function dragSeqSeed() {
  let mounted = true;
  void api
    .dragSessionSeq()
    .then((seed) => {
      // Una semilla que no sea un número no puede envenenar la base.
      if (mounted && Number.isFinite(seed)) dragSeqBase = Math.max(dragSeqBase, seed);
    })
    .catch(() => {
      // La red (#314, S16): la base del módulo (el reloj del sistema) sigue en pie.
    });
  return () => {
    mounted = false;
  };
}

/**
 * Cada cuánto se renueva la puerta (#314). El backend la caduca a los 10 s:
 * si expirara a mitad de un arrastre, corregiría con la persona arrastrándola.
 *
 * El desarme perdido ya no deja la ventana fuera: al caducar el plazo, el
 * backend reintenta las ventanas vigiladas (#314, S17).
 */
const DRAG_GATE_RENEW_MS = 3000;

function armDragGate(pointerId: number): void {
  dragGate.armed = true;
  dragGate.pointer = pointerId;
  notifyDragActive(true);
  window.clearInterval(dragGate.timer);
  dragGate.timer = window.setInterval(() => notifyDragActive(true), DRAG_GATE_RENEW_MS);
}

function disarmDragGate(): void {
  // El renewal se para **antes** de desarmar: si no, un aviso en vuelo volvería a armarla.
  window.clearInterval(dragGate.timer);
  dragGate.timer = 0;
  if (!dragGate.armed) return;
  dragGate.armed = false;
  notifyDragActive(false);
}

/**
 * La red de seguridad de la puerta (#314): el `pointerup` puede no llegar al grip.
 */
function dragGateLifecycle() {
  const disarm = (event?: Event) => {
    const pointer = (event as { pointerId?: number } | undefined)?.pointerId;
    if (pointer !== undefined && pointer !== dragGate.pointer) return;
    disarmDragGate();
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('pointerup', disarm);
    document.addEventListener('pointercancel', disarm);
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('blur', disarm);
  }
  return () => {
    if (typeof document !== 'undefined') {
      document.removeEventListener('pointerup', disarm);
      document.removeEventListener('pointercancel', disarm);
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('blur', disarm);
    }
    disarmDragGate();
  };
}

/** Campos que, si cambian, obligan a volver a pedir datos. */

// Pequeñas preferencias locales del widget (no críticas).
const local = {
  get<T>(k: string, d: T): T {
    try {
      const v = localStorage.getItem(k);
      return v == null ? d : (JSON.parse(v) as T);
    } catch {
      return d;
    }
  },
  set(k: string, v: unknown) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {
      /* sin almacenamiento */
    }
  },
};

/** Cada cuánto se mira si algún CLI ha renovado su sesión (lectura de fechas, barata). */
const SESSION_CHECK_MS = 15_000;

async function notify(title: string, body: string) {
  try {
    let ok = await isPermissionGranted();
    if (!ok) ok = (await requestPermission()) === 'granted';
    if (ok) sendNotification({ title, body });
  } catch {
    /* sin notificaciones */
  }
}

const Icon = {
  grip: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="9" cy="6" r="1.4" />
      <circle cx="15" cy="6" r="1.4" />
      <circle cx="9" cy="12" r="1.4" />
      <circle cx="15" cy="12" r="1.4" />
      <circle cx="9" cy="18" r="1.4" />
      <circle cx="15" cy="18" r="1.4" />
    </svg>
  ),
  refresh: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5" />
    </svg>
  ),
  gear: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
    </svg>
  ),
  update: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
    </svg>
  ),
};

interface Size {
  w: number;
  h: number;
}

const sameSize = (a: Size | null, b: Size) => !!a && a.w === b.w && a.h === b.h;

/**
 * CSS px to physical px of this WebView where it is now, which during a drag may
 * already be another monitor (#228); `fallback` when the ratio is unreadable.
 */
const liveRatio = (fallback: number) => {
  const ratio = globalThis.devicePixelRatio;
  return Number.isFinite(ratio) && ratio > 0 ? ratio : fallback;
};

/**
 * Cancels the close of the panel and forgets its id (#264/S21).
 *
 * With the id gone, "is a close pending?" can be answered: an exit that
 * repeats while a close is already running must not push that close back.
 */
function cancelClose(timer: { current: number | undefined }) {
  window.clearTimeout(timer.current);
  timer.current = undefined;
}

export function Widget() {
  // Callbacks ESTABLES para `useWidgetStartup` (revisión PR #271): si se
  // pasaran inline, `onReadyToShow`/`onConfigChange` cambiarían de identidad en
  // cada render y `useWidgetStartup` re-ejecutaría sus efectos — reiniciando la
  // red de seguridad de 2,5 s y el retry de `getConfig` en cada re-render
  // (justo lo que hace falta evitar en un arranque lento).
  const showStripIfVisible = useCallback(() => {
    // La visibilidad es del usuario (#179): una tira oculta desde la bandeja
    // no se vuelve a mostrar por nuestra cuenta, ni siquiera por la red de
    // seguridad. `shown`/`hiddenByUser` son refs estables: sin closure stale.
    if (!shown.current && !hiddenByUser.current) {
      shown.current = true;
      getCurrentWindow()
        .show()
        .catch(() => {});
    }
  }, []);
  const clearReportsOnEnvChange = useCallback((c: AppConfig) => {
    // La limpieza de informes al cambiar de entorno es de Widget (#248); el
    // hook aplica la config y avisa aquí (también para `config-changed`).
    // El ref se actualiza de forma SINCRONA (revisión PR #271): `retryStartup`
    // y `patchConfig` hacen `applyConfig(...)` y luego leen `configRef` en el
    // mismo turno (`refresh`, alertas, locale); un efecto posterior al render
    // llegaría tarde.
    const prev = configRef.current;
    configRef.current = c;
    if (prev && envKey(prev) !== envKey(c)) {
      reportsRef.current = [];
      setReports([]);
    }
  }, []);

  // Arranque de la configuración (#271): config pendiente → estado neutro;
  // reintentos agotados → fallo definitivo; red de seguridad de 2,5 s para
  // `show()` (el hook es puro; `Widget` decide la visibilidad real).
  const { config, configFailed, configError, applyConfig } = useWidgetStartup({
    onReadyToShow: showStripIfVisible,
    onConfigChange: clearReportsOnEnvChange,
  });

  const [reports, setReports] = useState<UsageReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  // dock
  const locale = localeFrom(config);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [stripSize, setStripSize] = useState<Size | null>(null);
  const [panel, setPanel] = useState<PanelState>(NO_PANEL);
  const [anchorRel, setAnchorRel] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [pos, setPos] = useState({ strip: { x: 0, y: 0 } });

  // auto-ocultar
  const [inside, setInside] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [focused, setFocused] = useState(false);
  const { phase, markPrepared, finishTransition } = useDockReveal(collapsed);
  const [peekFocused, setPeekFocused] = useState(false);
  const [placementRetry, setPlacementRetry] = useState(0);
  const [placementFailed, setPlacementFailed] = useState(false);
  /** Motivo del backend cuando el gestor no concedió la geometría (#179). */
  const [placementReason, setPlacementReason] = useState<WidgetPlacementReason | null>(null);
  /** El motivo localizado: el código del backend se traduce con el catálogo (#179). */
  const placementReasonKey = reasonKey(placementReason);
  const placementReasonText = placementReasonKey ? t(locale, placementReasonKey) : null;
  const [revealUntil, setRevealUntil] = useState(0);

  // reordenar círculos
  const [reorder, setReorder] = useState<{ id: string; order: string[] } | null>(null);
  const [update, setUpdate] = useState<UpdatePhase>({ phase: 'idle' });
  const updaterMode = useUpdaterMode();
  /** Windows text scale (#228): the strip is laid out in CSS px and placed in monitor units. */
  const textScale = useTextScale();

  const stripRef = useRef<HTMLDivElement>(null);
  const peekRef = useRef<HTMLButtonElement>(null);
  const widgetQueue = useRef(createLatestQueue()).current;
  const widgetBounds = useRef<PhysicalBounds | null>(null);
  /** True si la geometría cacheada vino del read-back del compositor (X11). */
  const widgetBoundsReadBack = useRef(false);
  const placementInFlight = useRef(false);
  const orbsRef = useRef<HTMLDivElement>(null);
  const detailStateRef = useRef<DetailState | null>(null);
  const detailReadyRef = useRef(false);
  const detailRevision = useRef(Date.now());
  /**
   * Pointer presence of the two surfaces (#250): the close decision follows
   * this model, never a flag that only one of the surfaces owns. A native
   * compositor can drop the strip's `mouseleave` (Wayland native), so the
   * detail's own `leave` has to be enough to close the popup.
   */
  const hoverRef = useRef<PointerTarget>('outside');
  /**
   * The instant of the observation behind `hoverRef` (#264/S13): a `leave`
   * that arrives long after the evidence of the other surface is authority,
   * not the remainder of the same gesture.
   */
  const hoverAtRef = useRef(0);
  /**
   * Whether the native relay has already reported a crossing, per surface
   * (#264/S20).
   *
   * The native crossings and the DOM `enter`/`leave` describe the same
   * crossing, and when both arrive the second one re-arms the close and
   * delays it. The native one is the authority as soon as it exists: from
   * the first crossing of a surface on, the DOM stops deciding the presence
   * of THAT surface.
   *
   * The precedence is per surface because the relay is hooked per window:
   * if it reaches the strip but not the detail, the detail keeps deciding
   * with its own DOM events. With a single flag the first native crossing
   * of any surface silenced the DOM of the two, and a surface without a
   * relay lost its exit for good (#264/S20).
   *
   * It is a capability detection, not a per-OS branch: on Windows and macOS
   * no native crossing ever arrives, so both flags stay false and the DOM
   * keeps deciding the presence. It does so through the shared model (with
   * its 250 ms stale-leave rule), not through the `insideRef` flag that
   * `main` used there, so it is not identical to what `main` did.
   *
   * It is declared after `hoverAtRef` so that it does not shift the ref
   * indexes the test harness reads.
   */
  const nativeCrossingsRef = useRef<{ widget: boolean; detail: boolean }>({ widget: false, detail: false });
  const configRef = useRef<AppConfig | null>(null);
  /** Última config que el efecto `[config, refresh]` ya procesó: `configRef`
   *  se sobrescribe de forma síncrona en cada `applyConfig`, así que aquí se
   *  guarda el valor anterior para decidir si hay que volver a pedir datos. */
  const appliedConfigRef = useRef<AppConfig | null>(null);
  const reportsRef = useRef<UsageReport[]>([]);
  const geoRef = useRef<Geo | null>(null);
  const inFlight = useRef(false);
  const refreshAbort = useRef<AbortController | null>(null);
  /**
   * Entorno (host/WSL + distro) con el que se lanzó el refresco en vuelo
   * (revisión PR #248). Si cambia antes de que responda, la respuesta ya no es
   * válida: se aborta y se descarta (`refreshSeq`), y se vuelve a pedir con el
   * entorno nuevo.
   */
  const refreshSeq = useRef(0);
  const refreshEnv = useRef<string>('');
  const closeTimer = useRef<number | undefined>(undefined);
  const openTimer = useRef<number | undefined>(undefined);
  /**
   * The latest presence rule. The tracker that observes the native cursor
   * outlives the render that created it, so it reaches the rule through this
   * ref: the rule reads the live state, not the state of the first render
   * (#264/L15).
   */
  const applyPresenceRef = useRef<(target: PointerTarget) => void>(() => {});
  /**
   * Where the pointer really is, when the platform can answer it: macOS
   * samples the global cursor because the DOM can lose the `mouseleave` of a
   * transparent window (#154). `null` on the platforms with no native answer
   * (Linux and Windows), where the DOM decides.
   */
  const nativeAskRef = useRef<(() => Promise<boolean>) | null>(null);
  /**
   * Native cursor presence (#154): on macOS the DOM can stop delivering
   * `mouseleave` in transparent non-activating windows, pinning the popup.
   * While the popup is open we sample the global cursor position against the
   * native bounds of both windows — platform-independent close guarantee.
   */
  const presenceRef = useRef(
    createDetailPresence({
      isOpen: () => detailStateRef.current != null,
      // The tracker observes; the rule decides (#278).
      applyPresence: (target) => applyPresenceRef.current(target),
    }),
  ).current;
  const shown = useRef(false);
  /** El usuario ocultó la tira desde la bandeja: la visibilidad es suya (#179). */
  const hiddenByUser = useRef(false);
  const drag = useRef<{ sx: number; sy: number; start: PhysicalPosition | null; scale: number; raf: number; pointerId: number; ending: boolean } | null>(null);
  const orbDrag = useRef<{ id: string; x: number; y: number; moved: boolean; cancelled: boolean } | null>(null);
  const lastReorderAt = useRef(0);
  // Tras reordenar, el hover no abre hasta que el puntero salga de la tira (#222).
  // La libera el modelo de presencia (#264/S19): cuando la presencia pasa de
  // `widget` a otro estado, el puntero dejó la tira. Solo frena la vía del
  // puntero; foco y clic no la consultan.
  // #264/S23: el bloqueo tras reordenar cubre un solo orbe: el que quedó
  // bajo el puntero al soltar. Los demás orbes de la tira siguen abriendo.
  const reorderHold = useRef<ReorderHold>(NO_HOLD);
  const openPeakRef = useRef<() => void>(() => {});
  const dragWork = useRef<Promise<void>>(Promise.resolve());
  const dragMounted = useRef(true);

  /** The presence of the pointer as the model keeps it. */
  const hoverPresence = (): PointerPresence => ({ target: hoverRef.current, at: hoverAtRef.current });

  /** Move the pointer's location in the presence model (#250). */
  const setHoverPresence = (presence: PointerPresence) => {
    const previous = hoverRef.current;
    hoverRef.current = presence.target;
    hoverAtRef.current = presence.at;
    // The strip's presence follows the model: the pointer cannot be in both
    // windows, so the detail's `enter` releases the strip's auto-hide.
    setInside(pointerInsideWidget(presence.target));
    // #264/S19: the pointer left the strip, so the reorder hold is released.
    // This is the only writer of the presence, so it is the only place that
    // knows the pointer left: the DOM exit, the native exit, the detail's
    // `enter` and the native sample all land here.
    //
    // Only a real transition out of `widget` releases it: a write that keeps
    // the pointer on the strip (`widget` -> `widget`) does not, so the
    // detail's own closing effect does not reopen the panel right after a
    // reorder, with the pointer on the orb (#222).
    if (previous === 'widget' && presence.target !== 'widget') reorderHold.current = NO_HOLD;
  };

  /**
   * One rule, one place: what the close timer does, given where the pointer
   * is (#278).
   *
   * Every source of presence evidence goes through here: the DOM transitions
   * of both surfaces, the native crossing relay (Linux) and the native sample
   * (macOS). Before this rule there were two: the DOM path armed and cancelled
   * the close here, and the native tracker armed and cancelled it in hooks of
   * its own — so a close armed by one source could not be cancelled by the
   * other, and a late exit closed the panel with the pointer on it.
   */
  const applyPresence = (target: PointerTarget) => {
    const previous = hoverPresence();
    // #264/S21: an exit that arrives with the pointer already outside and a
    // close already running does not re-arm it: the close that is running is
    // the one that closes the panel, and re-arming it would push the close
    // back by another 280 ms. With no close pending the exit still arms it:
    // that is the recovery of a close that was cancelled on the way.
    if (previous.target === 'outside' && target === 'outside' && closeTimer.current !== undefined) return;
    setHoverPresence({ target, at: Date.now() });
    // The close is armed only while the pointer is outside both surfaces.
    if (shouldArmClose(target)) scheduleClose();
    else cancelClose(closeTimer);
  };
  // The rule outlives the render that created it: the sources that observe
  // the pointer reach it through the ref.
  applyPresenceRef.current = applyPresence;

  /** A pointer transition reported by one of the two surfaces. */
  const applyHover = (event: HoverTransition) => {
    // Entry between native samples ends shortcut grace, without feeding
    // ordinary hover into the native presence tracker.
    if (event.kind === 'enter') presenceRef.entryDuringShortcutGrace(event.surface);
    const at = Date.now();
    const next = nextPointerTarget(hoverPresence(), { ...event, at });
    applyPresence(next.target);
  };

  const edge: Edge = config && isEdge(config.dockEdge) ? config.dockEdge : 'top';
  const offset = config?.dockOffset ?? 0.5;
  const vertical = isVertical(edge);
  const orbSize = Math.min(ORB_SIZE.max, Math.max(ORB_SIZE.min, config?.orbSize ?? ORB_SIZE.default));
  const panelWidth = panelWidthFor(orbSize);
  const [ring1, ring2, ring3] = derivePalette(config?.accentColor ?? '');
  geoRef.current = geo;

  // ───── avisos ─────
  const runAlerts = useCallback((prev: UsageReport[], next: UsageReport[]) => {
    const a = configRef.current?.alerts;
    if (!a?.enabled) return;
    const memory = local.get<AlertMemory>('alertMemory', {});
    const res = detectAlerts(prev, next, memory, a);
    local.set('alertMemory', res.memory);
    if (!res.events.length) return;

    setRevealUntil(Date.now() + REVEAL_MS);
    if (nativeAlertsEnabled(a)) {
      const n = notificationText(res.events);
      if (n) notify(n.title, n.body);
    }
    const fx = effectFor(res.events, a);
    if (fx && fx.effect !== 'none') {
      const { effect, moment } = fx;
      // En el primer ciclo puede que aún no sepamos el monitor: lo resolvemos aquí.
      const g = geoRef.current ? Promise.resolve(geoRef.current) : resolveGeo(configRef.current?.dockMonitor ?? null);
      g.then((geo) => geo && api.playEffect(effect, moment, geo.screen)).catch(() => {});
    }
    // La memoria local ya se actualizó: un fallo remoto no se reintenta ni
    // altera efectos/notificaciones. No pasa por retryWithBackoff del sondeo.
    void dispatchEmailAlerts(res.events, a, api.sendEmailAlert);
  }, []);

  // ───── datos ─────
  const refresh = useCallback(async (): Promise<boolean> => {
    // Un refresco en vuelo pertenece a un entorno que puede haber cambiado:
    // su respuesta ya no vale (revisión PR #248). Se aborta y su resultado se
    // descarta; esta llamada sigue con el entorno VIGENTE.
    const env = envKey(configRef.current);
    if (inFlight.current && refreshEnv.current === env) return false;
    if (inFlight.current) refreshAbort.current?.abort();
    const seq = ++refreshSeq.current;
    refreshEnv.current = env;
    inFlight.current = true;
    const controller = new AbortController();
    refreshAbort.current = controller;
    setLoading(true);
    try {
      // Reintento acotado en cada refresco (arranque, manual o intervalo): un
      // fallo transitorio no obliga a esperar al siguiente ciclo. Si se agota,
      // el error se muestra (no se oculta el fallo).
      const next = await retryWithBackoff(() => api.fetchUsage(), { ...USAGE_RETRY, signal: controller.signal });
      if (controller.signal.aborted || seq !== refreshSeq.current) return false;
      const prev = reportsRef.current;
      const merged = mergeReports(prev, next);
      reportsRef.current = merged;
      setReports(merged);
      api.setTrayTooltip(trayTooltip(merged)).catch(() => {});
      runAlerts(prev, merged);
      if (nativeAlertsEnabled(configRef.current?.alerts)) {
        const loc = localeFrom(configRef.current);
        for (const r of sessionsLost(prev, merged)) {
          notify(t(loc, 'widget.sessionExpiredTitle', { name: r.name }), t(loc, 'widget.sessionExpiredBody'));
        }
      }
      setUpdatedAt(new Date());
      setError(null);
      return true;
    } catch (e) {
      if (!controller.signal.aborted && seq === refreshSeq.current) setError(String(e));
      return false;
    } finally {
      // Solo la lectura vigente libera el bloqueo y apaga el indicador.
      if (seq === refreshSeq.current) {
        inFlight.current = false;
        if (!controller.signal.aborted) setLoading(false);
      }
    }
  }, [runAlerts]);

  const patchConfig = useCallback(
    async (patch: WidgetPatch) => {
      // El hook aplica la config (y avisa vía `onConfigChange` para la
      // limpieza de informes por cambio de entorno, #248).
      applyConfig(await api.patchConfig(patch));
    },
    [applyConfig],
  );

  // Recuperación manual tras agotar los reintentos: recarga la config si aún no
  // llegó y vuelve a pedir datos, sin que el usuario tenga que reiniciar.
  const retryStartup = useCallback(async () => {
    if (!configRef.current) {
      try {
        applyConfig(await api.getConfig());
      } catch (e) {
        setError(String(e));
        return;
      }
    }
    await refresh();
  }, [applyConfig, refresh]);

  useEffect(() => {
    // El retry del primer `getConfig` y el listener `config-changed` viven en
    // `useWidgetStartup` (#271). Aquí quedan los eventos de la ventana.
    // `config-changed` vuelve a leer la config (el hook aplica el nuevo
    // `config`); este efecto detecta ese cambio y refresca solo si cambió
    // algo que obliga a pedir datos (mover la tira o cambiar colores no).
    const unlisten = [
      listen('refresh-now', () => refresh()),
      listen('open-peak', () => openPeakRef.current()),
      // La visibilidad de la tira es del usuario (#179): cuando la oculta
      // desde la bandeja no se vuelve a mostrar por nuestra cuenta, y cuando
      // la vuelve a mostrar hay que pedir la colocación de nuevo (la anterior
      // pudo quedarse sin leer mientras estaba oculta).
      listen('widget-hidden', () => {
        hiddenByUser.current = true;
      }),
      listen('widget-shown', () => {
        hiddenByUser.current = false;
        setPlacementRetry((n) => n + 1);
      }),
    ];
    return () => {
      for (const p of unlisten) p.then((f) => f());
    };
  }, [refresh]);

  // `config-changed` altera `config` (vía el hook): `configRef` ya se mantiene
  // al día de forma SINCRONA en `clearReportsOnEnvChange` (leído por
  // `refresh`/`runAlerts` justo después de un `applyConfig`). Este efecto solo
  // refresca si la config nueva obliga a pedir datos (revisión PR #271: el
  // cambio de idioma no dispara una lectura de proveedores, pero sí
  // re-renderiza la UI). `appliedConfigRef` guarda el último valor que este
  // efecto ya procesó (configRef ya está sobrescrito al llegar aquí).
  useEffect(() => {
    const prev = appliedConfigRef.current;
    appliedConfigRef.current = config;
    if (prev && config && needsRefresh(prev, config)) refresh();
  }, [config, refresh]);

  // Al desmontar, corta cualquier reintento de uso pendiente (sin setState tardío).
  useEffect(() => () => refreshAbort.current?.abort(), []);

  const refreshMinutes = config?.refreshMinutes;
  useEffect(() => {
    if (refreshMinutes == null) return;
    refresh();
    const id = window.setInterval(refresh, Math.max(1, refreshMinutes) * 60_000);
    return () => window.clearInterval(id);
  }, [refreshMinutes, refresh]);

  // Si Claude Code, Codex o Gemini renuevan su token (o se inicia sesión), sus
  // ficheros de credenciales cambian: se recarga al momento sin esperar al ciclo.
  useEffect(() => {
    const monitor = createSessionMonitor({
      stamp: () => api.sessionStamp(),
      refresh: () => refresh(),
    });
    const check = () => void monitor.check();
    check();
    const id = window.setInterval(check, SESSION_CHECK_MS);
    return () => {
      window.clearInterval(id);
      monitor.dispose();
    };
  }, [refresh]);

  // ───── monitor (y cambios de resolución / barra de tareas) ─────
  // Se resuelve aunque la config aún no haya llegado (monitor principal por defecto),
  // para que la tira no quede vacía ni en una posición arbitraria si el primer
  // getConfig agota sus reintentos.
  const dockMonitor = config ? config.dockMonitor : null;
  useEffect(() => {
    let alive = true;
    let disposed = false;
    let unlisten: (() => void) | null = null;
    const update = () =>
      resolveGeo(dockMonitor).then((g) => {
        if (!alive || !g) return;
        setGeo((old) => (old && JSON.stringify(old) === JSON.stringify(g) ? old : g));
      });
    // El backend es quien vigila los monitores; el front no sondea por reloj.
    // La lectura inicial espera al registro: un aviso en esa ventana se pierde.
    listen('monitors-changed', update)
      .then((fn) => {
        if (disposed) fn();
        else unlisten = fn;
      })
      .catch(console.warn)
      .finally(() => {
        if (alive) update();
      });
    return () => {
      alive = false;
      disposed = true;
      unlisten?.();
    };
  }, [dockMonitor]);

  // ───── círculos visibles y en su orden ─────
  // El orden guardado manda en el DOM (#264/L18): durante el arrastre el DOM
  // no se reordena, porque mover un nodo con `insertBefore` libera la captura
  // del puntero y el gesto se cortaba a mitad de camino (perdía el
  // `pointercapture` al arrastrar hacia la derecha). La vista previa del orden
  // nuevo la cuenta la propiedad CSS `order` de cada orbe (`.strip__orbs` es
  // flex); al soltar, la config reordena el DOM, cuando la captura ya no
  // importa.
  const savedOrder = config?.providerOrder ?? [];
  const hiddenIds = config?.hiddenProviders ?? [];
  /** Orden visual: el guardado, o la vista previa mientras se arrastra. */
  const visible = applyOrder(reports, reorder?.order ?? savedOrder).filter((r) => !hiddenIds.includes(r.id));
  /** Orden del DOM: el guardado, estable durante todo el gesto. */
  const rendered = applyOrder(reports, savedOrder).filter((r) => !hiddenIds.includes(r.id));
  /** Posición visual de cada orbe: la de la vista previa durante el arrastre. */
  const visualPos = new Map(visible.map((r, i) => [r.id, i]));
  const tags = config ? accountTags(config) : {};
  const active = reports.find((r) => r.id === panel.providerId) ?? null;

  // ───── auto-ocultar ─────
  // Actualizaciones: primera comprobación a los 20 s y luego cada 6 h. Los fallos son silenciosos.
  const autoUpdate = config?.autoUpdate ?? false;
  useEffect(() => {
    if (!autoUpdate) return;
    let stopped = false;
    const run = async () => {
      try {
        const info = await checkForUpdate();
        if (stopped) return;
        if (!info) {
          setUpdate((u) => (u.phase === 'installing' ? u : { phase: 'none', checkedAt: Date.now() }));
          return;
        }
        setUpdate((u) => (u.phase === 'installing' ? u : { phase: 'available', info }));
        // Ajustes puede estar abierto: comparte el hallazgo aunque el aviso nativo ya se haya visto.
        void emitUpdateAvailable(info);
        let store: Storage | null = null;
        try {
          store = localStorage;
        } catch {
          /* sin almacenamiento */
        }
        if (shouldNotifyUpdate(info.version, store)) {
          const loc = localeFrom(configRef.current);
          notify(t(loc, 'widget.updateAvailableTitle', { version: info.version }), t(loc, 'widget.updateAvailableBody'));
          setRevealUntil(Date.now() + REVEAL_MS);
        }
      } catch {
        /* sin red o sin releases: se reintenta en la siguiente vuelta */
      }
    };
    const stopPolling = startUpdatePolling(updaterMode, run);
    return () => {
      stopped = true;
      stopPolling();
    };
  }, [autoUpdate, updaterMode]);

  const startUpdate = async () => {
    if (updaterMode !== 'native' || update.phase !== 'available') return;
    const info = update.info;
    setUpdate({ phase: 'installing', info, progress: null });
    try {
      await installUpdate((progress) => setUpdate({ phase: 'installing', info, progress }));
    } catch (e) {
      setUpdate({ phase: 'available', info });
      notify(t(localeFrom(configRef.current), 'widget.updateFailedTitle'), updateErrorText(e));
    }
  };

  const autoHide = config?.autoHide ?? false;
  const showHandle = autoHide || phase !== 'open';
  // Idioma seguro para controles accesibles (#271): `pending` (config pendiente
  // y sin fallo definitivo) no monta botones sin nombre. El peek y las tools
  // solo se montan con config válida o fallo definitivo (locale `es`).
  const configKnown = config != null || configFailed;
  useEffect(() => {
    if (!autoHide) {
      setCollapsed(false);
      return;
    }
    const busy = inside || focused || panel.providerId != null || dragging || reorder != null;
    const wait = Math.max(HIDE_DELAY, revealUntil - Date.now());
    if (busy) {
      setCollapsed(false);
      return;
    }
    const t = window.setTimeout(() => setCollapsed(true), wait);
    return () => window.clearTimeout(t);
  }, [autoHide, inside, focused, panel.providerId, dragging, reorder, revealUntil]);
  useEffect(() => {
    if (revealUntil > Date.now()) setCollapsed(false);
  }, [revealUntil]);

  // ───── tamaño real de la tira (el detalle se mide en su propia ventana) ─────
  useLayoutEffect(() => {
    const ro = new ResizeObserver(() => {
      const s = stripRef.current?.getBoundingClientRect();
      if (s) {
        const n = { w: Math.ceil(s.width), h: Math.ceil(s.height) };
        setStripSize((o) => (sameSize(o, n) ? o : n));
      }
    });
    if (stripRef.current) ro.observe(stripRef.current);
    return () => ro.disconnect();
  }, []);

  // Expand before entering; shrink only after the exit transition. Hovering between
  // providers never changes this window, and each native rectangle is applied atomically.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the extra dependencies are intentional re-run triggers.
  useEffect(() => {
    if (dragging) {
      // El arrastre manda: cancela la estabilización pendiente (#179).
      try {
        api.cancelWidgetPlacement().catch(() => {});
      } catch {
        /* un backend sin este comando no impide arrastrar */
      }
      widgetBounds.current = null;
      return;
    }
    if (!geo || !stripSize) return;
    let disposed = false;
    const s = stripRect(geo.area, edge, offset, toMonitor(stripSize.w, textScale), toMonitor(stripSize.h, textScale));
    const win = usesPeekWindow(phase) ? peekRect(s, edge, textScale) : s;
    // La petición lleva el borde anclado y el factor con el que se calculó el
    // rectángulo: con otro tamaño efectivo, el borde se conserva y la
    // conversión no depende del factor de la ventana (DPI mixto) (#179).
    const physical = { ...physicalPanelBounds(win, geo.sf), anchor: edge, scale: geo.sf };
    // The strip offset inside the window is a CSS position (#228).
    setPos({ strip: { x: toCss(s.x - win.x, textScale), y: toCss(s.y - win.y, textScale) } });
    placementInFlight.current = true;
    widgetQueue(async (current) => {
      if (disposed || !current()) return;
      let limited = false;
      let reason: WidgetPlacementReason | null = null;
      // La comparación con la geometría cacheada usa la tolerancia del
      // backend **sólo** si esa geometría vino del read-back de X11: en el
      // resto de plataformas un cambio de 1 px sí es un cambio (#179).
      const same = samePlacement(widgetBounds.current, physical, widgetBoundsReadBack.current);
      // El backend es la autoridad: responde con la geometría que quedó en
      // pantalla, no con la solicitud encolada (#179).
      const apply = (report: WidgetPlacementReport) => {
        const outcome = placementOutcome(report, physical);
        // Sólo se cachea geometría fiable: una colocación cancelada (quedó a
        // medias) o una lectura fallida dejan la caché vacía.
        if (outcome.bounds) {
          widgetBounds.current = outcome.bounds;
          widgetBoundsReadBack.current = outcome.readBack;
        }
        limited = outcome.failed;
        reason = outcome.reason;
      };
      if (!same) {
        widgetBounds.current = null; // Never reuse a cache invalidated by a stale in-flight move.
        widgetBoundsReadBack.current = false;
        const report = await api.setWidgetBounds(physical);
        if (disposed || !current()) return;
        apply(report);
      }
      const surface = usesPeekWindow(phase) ? peekRef.current : stripRef.current;
      if (!surface) throw new Error('Widget surface is not mounted');
      // CSS radii to physical px through the target monitor, not the live ratio: the
      // window may still be on another monitor (#228).
      const clip = measureSurfaceClip(surface, physical, textScale * geo.sf);
      // Auto-hide uses CSS blur throughout, so its moving shape has no static native
      // blur rectangle and no blur-radius change at the start/end of the animation.
      await clipSurfaceSafely(clip, (c) => api.setSurfaceClip(c, !autoHide && phase === 'open'), console.warn, surface);
      if (disposed || !current()) return;
      if (!shown.current && !hiddenByUser.current) {
        // La visibilidad es del frontend: el backend nunca muestra la ventana.
        await getCurrentWindow().show();
        if (disposed || !current()) return;
        shown.current = true;
      }
      // El backend no puede leer una ventana que todavía no es visible: se
      // vuelve a pedir la colocación para confirmar la geometría (#179). Si el
      // compositor tarda en mapear la ventana recién mostrada, ese
      // `not_viewable` no es un fallo real: se reintenta en silencio en vez
      // de mostrarse como un fallo que no ha ocurrido.
      if (!same && reason === 'not_viewable' && !hiddenByUser.current) {
        const report = await readPlacementWithRetries(
          async () => {
            if (disposed || !current() || hiddenByUser.current) return null;
            return api.setWidgetBounds(physical);
          },
          { shouldAbort: () => disposed || !current() || hiddenByUser.current },
        );
        if (disposed || !current() || hiddenByUser.current || !report) return;
        apply(report);
      }
      if (phase === 'preparing' || phase === 'settling') await waitForViewport();
      if (disposed || !current()) return;
      setPlacementFailed(false);
      // El gestor no concedió la geometría: se informa (con su motivo) y la
      // tira ofrece reintento.
      if (limited) setPlacementFailed(true);
      setPlacementReason(limited ? reason : null);
      if (phase === 'preparing' || phase === 'settling') markPrepared(phase);
    })
      .catch((error) => {
        if (disposed) return;
        widgetBounds.current = null;
        setPlacementFailed(true); // The still-visible handle offers an explicit user retry.
        console.warn(error);
      })
      .finally(() => {
        if (!disposed) placementInFlight.current = false;
      });
    return () => {
      disposed = true;
    };
  }, [geo, stripSize, edge, offset, dragging, phase, autoHide, placementRetry, widgetQueue, markPrepared, textScale]);

  // Windows can displace or resize a normal window without changing the
  // monitor geometry or our cached target. Audit reality without moving healthy
  // windows or undoing a user hide/minimize/drag. The existing queue owns all moves.
  useEffect(() => {
    let disposed = false;
    const win = getCurrentWindow();
    // Windows DWM recovery (#147/#148): on Wayland/Linux, outerPosition() returns (0,0)
    // and GTK window sizing differs, causing infinite false-positive recovery loops.
    if (!shouldAuditNativePosition(osFromUA(navigator.userAgent))) return;
    const allowed = () =>
      !disposed && !drag.current && !placementInFlight.current && (phase === 'open' || phase === 'hidden') && shown.current && widgetBounds.current !== null;
    const check = createWidgetRecovery({
      allowed,
      expected: () => widgetBounds.current,
      read: async () => {
        const expected = widgetBounds.current;
        const [position, size, monitors, visible, minimized] = await Promise.all([
          win.outerPosition(),
          win.outerSize(),
          availableMonitors(),
          win.isVisible(),
          win.isMinimized(),
        ]);
        return {
          bounds: { x: position.x, y: position.y, w: size.width, h: size.height },
          monitors: monitors.map((m) => ({ x: m.position.x, y: m.position.y, w: m.size.width, h: m.size.height })),
          visible,
          minimized,
          expected,
        };
      },
      recover: async (snapshot) => {
        // Refresh the dock target too: its saved monitor may have disconnected.
        const [fresh, visible, minimized] = await Promise.all([resolveGeo(dockMonitor), win.isVisible(), win.isMinimized()]);
        if (!allowed() || !fresh || !visible || minimized || !snapshot.expected || !samePhysical(widgetBounds.current, snapshot.expected)) return;
        widgetBounds.current = null;
        setGeo(fresh);
        setPlacementRetry((n) => n + 1);
      },
    });
    void check();
    const id = window.setInterval(() => {
      void check();
    }, 5_000);
    return () => {
      disposed = true;
      window.clearInterval(id);
    };
  }, [dockMonitor, phase]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the extra dependencies are intentional re-run triggers.
  useEffect(() => watchPreparation(phase, () => setPlacementFailed(true)), [phase, placementRetry]);

  useLayoutEffect(() => {
    if (phase === 'open' && document.activeElement === peekRef.current) {
      stripRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
    }
  }, [phase]);

  // Dragging rounds all corners without changing the native window dimensions.
  useEffect(() => {
    if (!dragging || !geo || !stripRef.current) return;
    let disposed = false;
    // Placement and dragging mutate the same native surface. Share their lane,
    // including the size read, rather than racing an outstanding docked clip.
    widgetQueue(async (current) => {
      if (disposed || !current()) return;
      const size = await getCurrentWindow().innerSize();
      if (disposed || !current() || !stripRef.current) return;
      await clipSurfaceSafely(
        measureSurfaceClip(stripRef.current, { w: size.width, h: size.height }, liveRatio(geo.sf * textScale)),
        (clip) => api.setSurfaceClip(clip, !autoHide),
        console.warn,
        stripRef.current,
      );
    }).catch(console.warn);
    return () => {
      disposed = true;
    };
  }, [dragging, geo, autoHide, widgetQueue, textScale]);

  // Safety net for the compositor drag (issue #180, maintainer review point
  // 3): under the compositor's move grab the client may never receive the
  // closing pointerup, which would leave `dragging` stuck true (detail panel
  // blocked, auto-hide busy, placement not re-requested). A later buttonless
  // pointermove is the reliable release signal the webview still sees after
  // the grab ends. Compositor-only: the native branch owns its release
  // pipeline in onGripUp and must not be bypassed.
  const compositorReleaseNet = () => {
    if (!dragging || currentDragMode() !== 'compositor') return;
    const release = (e: { buttons: number }) => {
      if (e.buttons !== 0) return;
      setDragging(false);
      // El gesto terminó sin `pointerup`: la puerta se desarma aquí.
      disarmDragGate();
    };
    window.addEventListener('pointermove', release);
    return () => window.removeEventListener('pointermove', release);
  };
  useEffect(compositorReleaseNet, [dragging]);

  // The detail window owns its dimensions; hovering never mutates widget geometry.
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional dependency list; adding the reported values would change when this hook re-runs.
  useEffect(() => {
    const strip = geo && stripSize ? stripRect(geo.area, edge, offset, toMonitor(stripSize.w, textScale), toMonitor(stripSize.h, textScale)) : null;
    const state: DetailState | null =
      active && geo && strip && !dragging && !collapsed && phase === 'open'
        ? {
            // Keep the interaction session valid during background usage/config updates.
            revision: detailStateRef.current?.report.id === active.id ? detailStateRef.current.revision : ++detailRevision.current,
            report: active,
            area: geo.area,
            strip,
            edge,
            anchor: (vertical ? strip.y : strip.x) + toMonitor(anchorRel, textScale),
            width: panelWidth,
            maxHeight: panelHeightLimit(geo.area, edge, strip),
            scaleFactor: geo.sf,
            orbSize,
            opacity: config?.opacity ?? 0.94,
            colors: [ring1, ring2, ring3],
            updatedAt: updatedAt?.getTime() ?? null,
            refreshMinutes: config?.refreshMinutes ?? 5,
            error,
            // La URL de uso se resuelve aquí, que sí hay config: 9Router apunta a su
            // Base URL configurada (no a localhost fijo). Al detalle solo cruza la URL.
            usageUrl: officialUsageUrl(active.id, config?.nineRouter.baseUrl),
          }
        : null;
    detailStateRef.current = state;
    // The detail window is gone: its presence is void, the strip keeps its own.
    if (!state) setHoverPresence(forgetSurface(hoverPresence(), 'detail'));
    if (detailReadyRef.current) emitTo(DETAIL_WINDOW, DETAIL_EVENTS.state, state).catch(console.warn);
  }, [
    active,
    geo,
    stripSize,
    textScale,
    edge,
    offset,
    vertical,
    anchorRel,
    dragging,
    collapsed,
    phase,
    panelWidth,
    orbSize,
    config?.opacity,
    config?.refreshMinutes,
    config?.nineRouter.baseUrl,
    ring1,
    ring2,
    ring3,
    updatedAt,
    error,
  ]);

  // ───── panel al pasar el ratón ─────
  /**
   * Arms the close of the panel and keeps the id of the timer (#264/S21):
   * with the id, "is a close pending?" can be answered.
   *
   * `confirmNative` asks the native truth before closing (#278): on macOS the
   * DOM can lose the `mouseleave` of a transparent window (#154), so the panel
   * closes only if the pointer is really outside both surfaces. The
   * shortcut's eight seconds are not confirmed: that lifetime is not the close
   * by hover (the owner, #278).
   */
  const armClose = (delay: number, confirmNative = false) => {
    const id = window.setTimeout(() => {
      const closeNow = () => {
        if (closeTimer.current !== id) return;
        closeTimer.current = undefined;
        setPanel((current) => (panelHoldsOpen(current) ? current : closePanel()));
      };
      const ask = confirmNative ? nativeAskRef.current : null;
      // The platform has no native answer (Linux and Windows): the DOM's
      // decision stands.
      if (!ask) {
        closeNow();
        return;
      }
      void ask()
        .then((inside) => {
          // The pointer is over a surface: the panel stays open. Only this
          // confirmation's own close is cancelled: a newer close, armed by
          // later evidence, is not this confirmation's to cancel.
          if (inside) {
            if (closeTimer.current === id) cancelClose(closeTimer);
            return;
          }
          closeNow();
        })
        // A native answer that fails leaves no evidence, so the panel closes:
        // the confirmation never blocks the close for ever.
        .catch(() => closeNow());
    }, delay);
    closeTimer.current = id;
  };

  const cancelTimers = () => {
    cancelClose(closeTimer);
    window.clearTimeout(openTimer.current);
  };

  /**
   * Cierre del panel pedido por el detalle (#250/S22): el backend cerró la
   * ventana (`dismiss`) o el detalle declaró que no pudo colocarse
   * (`placement-failed`). Una sola rutina para las dos entradas, idéntica al
   * cierre normal que ya hacía `dismiss`: cancela los timers pendientes, baja
   * la presencia del detalle y cierra el panel.
   *
   * Sólo usa refs y el setter estable de `panel`, así que no necesita entrar
   * en las dependencias del efecto que la usa.
   */
  const closeFromDetail = () => {
    cancelTimers();
    // The detail is gone: its presence is void, the strip keeps its own.
    setHoverPresence(forgetSurface(hoverPresence(), 'detail'));
    setPanel(closePanel());
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional dependency list; adding the reported values would change when this hook re-runs.
  useEffect(() => {
    let disposed = false;
    const unlisteners: (() => void)[] = [];
    const add = async (promise: Promise<() => void>) => {
      const unlisten = await promise;
      if (disposed) unlisten();
      else unlisteners.push(unlisten);
    };
    const register = async () => {
      await add(
        listen(DETAIL_EVENTS.ready, () => {
          if (disposed) return;
          detailReadyRef.current = true;
          emitTo(DETAIL_WINDOW, DETAIL_EVENTS.state, detailStateRef.current).catch(console.warn);
        }),
      );
      await add(
        listen<DetailInteraction>(DETAIL_EVENTS.interaction, ({ payload }) => {
          if (disposed) return;
          const state = detailStateRef.current;
          // Un aviso de una sesión vieja se ignora: sólo cuenta la sesión
          // vigente, sea el que sea el tipo de aviso.
          if (!isCurrentDetailInteraction(state, payload)) return;
          if (payload.kind === 'placement-failed') {
            // El detalle declara que no pudo colocarse (#250/S22): la tira
            // decide y lo cierra como en un cierre normal.
            closeFromDetail();
            return;
          }
          if (payload.kind === 'enter') {
            // The pointer cannot be in both windows at once: the detail's
            // presence invalidates the strip's, even if the strip's
            // `mouseleave` never arrives (Wayland native drops it).
            // The native crossing of this surface wins when it exists (#264/S20).
            if (!nativeCrossingsRef.current.detail) applyHover({ surface: 'detail', kind: 'enter' });
          } else if (payload.kind === 'leave') {
            // The detail's own `leave` arms the close: it does not depend on a
            // flag that only the strip owns.
            // The native crossing of this surface wins when it exists (#264/S20).
            if (!nativeCrossingsRef.current.detail) applyHover({ surface: 'detail', kind: 'leave' });
          } else if (payload.kind === 'hide') {
            cancelTimers();
            setPanel(closePanel());
            const hidden = configRef.current?.hiddenProviders ?? [];
            patchConfig({ hiddenProviders: [...new Set([...hidden, payload.provider])] }).catch((err) => setError(String(err)));
          }
        }),
      );
      // El relé nativo del backend (#264/S16): GTK entrega el `enter`/`leave`
      // de una ventana aunque WebKitGTK no lo traduzca al DOM (Wayland
      // nativo). Llega como otra fuente de presencia de esa superficie y
      // alimenta el mismo modelo, sin reglas nuevas.
      await add(
        listen<PointerSurfacePayload>(POINTER_SURFACE_EVENT, ({ payload }) => {
          if (disposed) return;
          // The native crossing is the authority as soon as it exists for that
          // surface (#264/S20): from here on the DOM stops deciding the
          // presence of THAT surface. The relay is hooked per window, so a
          // surface without a relay keeps deciding with its DOM events.
          nativeCrossingsRef.current[payload.surface] = true;
          applyHover({ surface: payload.surface, kind: payload.kind });
        }),
      );
      await add(
        listen(DETAIL_EVENTS.widgetHidden, () => {
          cancelTimers();
          setHoverPresence({ target: 'outside', at: Date.now() });
          // #264/S19: this is a total reset (the user hid the strip), not a
          // presence transition. The transition rule only releases the hold when
          // the presence was `widget`, and the hold can be set while the model
          // says `outside` (the DOM `enter` of the strip can be lost, which is
          // the very case this change fixes). A reset leaves no stale hold, and
          // it cannot reopen the panel: it closes it.
          reorderHold.current = NO_HOLD;
          setPanel(closePanel());
        }),
      );
      await add(
        listen(DETAIL_EVENTS.dismiss, () => {
          closeFromDetail();
        }),
      );
      // `Escape` desde el panel (#170): con el foco dentro del detalle, la
      // tecla la atiende esa ventana, no la tira. Cancela aperturas pendientes
      // para que no vuelva a abrirse de forma espuria al vencer el temporizador.
      await add(
        listen(DETAIL_EVENTS.escape, () => {
          if (disposed) return;
          cancelTimers();
          setPanel(closePanel());
        }),
      );
      if (!disposed) await emitTo(DETAIL_WINDOW, DETAIL_EVENTS.requestReady);
    };
    register().catch(console.warn);
    return () => {
      disposed = true;
      detailReadyRef.current = false;
      for (const unlisten of unlisteners) unlisten();
      emitTo(DETAIL_WINDOW, DETAIL_EVENTS.state, null).catch(console.warn);
    };
  }, [patchConfig]);

  // El foco de nuestras propias ventanas (#170): el anclaje se suelta cuando el
  // foco sale de las DOS (la tira y el detalle). El seam vive en
  // `src/lib/anchor-focus.ts`, con su ventana de asentamiento.
  //
  // Si el panel está anclado, se cierra inmediatamente y se limpian los
  // temporizadores. Si el panel es transitorio (abierto por hover/atajo sin
  // anclar), la pérdida de foco no cancela su temporizador de cierre: el
  // autocierre programado (280 ms o los 8 s del atajo) sigue su curso.
  useEffect(() => {
    let disposed = false;
    const tracker = createFocusTracker(() => {
      if (disposed) return;
      setPanel((current) => {
        if (!panelHoldsOpen(current)) return current;
        cancelClose(closeTimer);
        window.clearTimeout(openTimer.current);
        return closePanel();
      });
    });
    let unlisten: (() => void) | null = null;
    listen<[OwnWindow, boolean]>(FOCUS_EVENT, ({ payload }) => {
      if (disposed) return;
      tracker.setFocus(payload[0], payload[1]);
    })
      .then((fn) => {
        if (disposed) fn();
        else unlisten = fn;
      })
      .catch(console.warn);
    return () => {
      disposed = true;
      unlisten?.();
      tracker.cancel();
    };
  }, []);

  // `Escape` cierra el panel (#170): lo atiende la tira, que tiene el foco
  // desde el clic que ancló. Cancela también cualquier apertura pendiente.
  // El efecto lleva nombre: el arnés lo busca por nombre y no por el texto de
  // su fuente (#279/S19), que se rompe con cualquier refactor.
  const onEscapeKey = () => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // #279: Escape durante un arrastre cancela el reordenamiento: la vista
      // previa se descarta y el orden guardado queda como estaba. Antes sólo
      // cerraba el panel y el gesto seguía vivo.
      //
      // El gesto no termina aquí —el botón sigue apretado y la captura
      // puesta—, así que se **marca** cancelado en vez de borrarse: la suelta
      // que viene después lo trata como una suelta sin persistencia, con las
      // defensas del `click` de la cola y del `enter` diferido (#279/S16).
      const od = orbDrag.current;
      if (od) {
        orbDrag.current = { ...od, cancelled: true };
        if (od.moved) discardReorderPreview();
      }
      cancelTimers();
      setPanel(closePanel());
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional dependency list; adding the reported values would change when this hook re-runs.
  useEffect(onEscapeKey, []);

  /** La posición del panel respecto de la tira, según el orbe. */
  const relOf = (el: HTMLElement): number => {
    const strip = stripRef.current?.getBoundingClientRect();
    const orb = el.getBoundingClientRect();
    if (!strip) return 0;
    return vertical ? orb.top + orb.height / 2 - strip.top : orb.left + orb.width / 2 - strip.left;
  };

  const openFor = (id: string, el: HTMLElement) => {
    // Con el panel anclado el puntero no lo toca (#170): el anclaje lo eligió
    // un clic y se cambia con otro clic.
    if (panel.anchored) return;
    if (phase !== 'open' || drag.current || orbDrag.current?.moved || isReorderGesture(lastReorderAt.current, Date.now())) return;
    cancelTimers();
    const rel = relOf(el);
    const go = () => {
      // The pointer is on the strip: its presence is already in the model, so
      // the detail's presence does not need to be cleared here.
      setAnchorRel(rel);
      setPanel((current) => hoverPanel(current, id));
    };
    if (panel.providerId) go();
    else openTimer.current = window.setTimeout(go, OPEN_DELAY);
  };

  // ───── anclar el panel con un clic (#170) ─────
  const anchorOn = (id: string, el: HTMLElement) => {
    if (phase !== 'open' || drag.current) return;
    // Reordenar no ancla: el gesto fue un arrastre, no un clic. El umbral de
    // 6 px marca `orbDrag.moved` y la guarda tras reordenar
    // (`lastReorderAt`) cubre el clic que llega después de soltar.
    if (isReorderGesture(lastReorderAt.current, Date.now())) return;
    cancelTimers();
    setAnchorRel(relOf(el));
    setPanel((current) => clickPanel(current, id));
  };

  // Atajo «abrir el más cargado»: muestra la tira y abre el panel del círculo con el % más alto.
  openPeakRef.current = () => {
    const top = [...visible].sort((a, b) => (peakMeter(b)?.percent ?? -1) - (peakMeter(a)?.percent ?? -1))[0];
    if (!top) return;
    // Con el panel anclado el atajo tampoco lo toca (#170).
    if (panel.anchored) return;
    setRevealUntil(Date.now() + 8000);
    setCollapsed(false);
    window.setTimeout(() => {
      const el = orbsRef.current?.querySelector<HTMLElement>(`[data-orb][data-id="${top.id}"]`);
      if (!el) return;
      cancelTimers();
      setAnchorRel(relOf(el));
      setPanel((current) => hoverPanel(current, top.id));
      presenceRef.beginShortcut();
      // Si no pasas el ratón por encima, se cierra solo (salvo que se anclara).
      armClose(8000);
    }, 80);
  };

  const scheduleClose = () => {
    cancelTimers();
    // Con el panel anclado, el puntero no lo cierra (#170).
    if (panel.anchored) return;
    // El cierre por hover pregunta la verdad nativa antes de cerrar (#278).
    armClose(CLOSE_DELAY, true);
  };

  // Muestreo nativo de presencia (#154): mientras el popup esté abierto, la
  // posición global del cursor frente a los bounds nativos de ambas ventanas
  // alimenta el tracker. Falla en silencio (Wayland puede no exponer la
  // posición): el muestreo degrada, nunca adivina.
  useEffect(() => {
    if (!panel.providerId) {
      presenceRef.reset();
      return;
    }
    // Solo aplica en macOS (donde WebKit pierde eventos mouseleave en ventanas transparentes).
    // En Linux/Wayland, cursorPosition() devuelve (0,0) y causa falsos cierres del popup.
    if (!shouldSampleNativePresence(osFromUA(navigator.userAgent))) return;
    let disposed = false;
    const boundsOf = async (label: string): Promise<PhysicalBounds | null> => {
      try {
        const win = (await getAllWindows()).find((w) => w.label === label);
        if (!win) return null;
        const [pos, size] = await Promise.all([win.outerPosition(), win.outerSize()]);
        return { x: pos.x, y: pos.y, w: size.width, h: size.height };
      } catch {
        return null;
      }
    };
    /** One native observation: where is the pointer right now. */
    const askNative = async (): Promise<{ widget: boolean; detail: boolean } | null> => {
      try {
        const point = await cursorPosition();
        const [widget, detail] = await Promise.all([boundsOf('widget'), boundsOf(DETAIL_WINDOW)]);
        if (disposed || !widget || !detail) return null;
        return presenceFromPoint(point, widget, detail);
      } catch {
        // Sin posición de cursor (p. ej. Wayland): no hay conclusión.
        return null;
      }
    };

    const sample = async () => {
      const seen = await askNative();
      if (!seen) return;
      try {
        // La verdad nativa sobre el puntero (#154): corrige el `enter` del
        // detalle que el WebView transparente no entregó, y también el de la
        // tira (#278). El tracker informa lo que vio y la regla única decide
        // (#278): una evidencia posterior de "dentro" cancela el cierre armado.
        presenceRef.sample(seen.widget, seen.detail);
      } catch {
        // El tracker no puede lanzar en producción (sólo refs, `setState` y
        // `setTimeout`), pero el muestreo degrada en silencio: nunca adivina.
      }
    };

    // El cierre por hover pregunta la verdad nativa antes de cerrar (#278):
    // el DOM puede perder la salida de una ventana transparente, y una salida
    // tardía cerraría el panel con el puntero encima.
    nativeAskRef.current = async () => {
      const seen = await askNative();
      return !!seen && (seen.widget || seen.detail);
    };
    const interval = window.setInterval(() => {
      void sample();
    }, 400);
    void sample();
    return () => {
      disposed = true;
      window.clearInterval(interval);
      nativeAskRef.current = null;
    };
  }, [panel.providerId, presenceRef]);
  // #180: drag strategy decision, fetched ONCE at mount (single fast
  // `get_wm_info` command). Two deterministic defaults, both recorded here:
  // - While the decision is unresolved (`currentDragMode() === null`) the
  //   grip does nothing: starting the old delta pipeline on a Wayland
  //   session is precisely the corruption this issue fixes, so the drag is
  //   BLOCKED instead of guessed. Detection is a fast startup command, so
  //   blocking until it resolves is deterministic and imperceptible.
  // - If detection fails, the fallback is Linux-only (#210 review minor):
  //   Linux degrades to 'compositor' because the gesture cannot touch
  //   config.json, while Windows/macOS keep 'native' so a one-off probe
  //   failure never removes their magnet (see fallbackDragMode in
  //   src/lib/drag-session.ts).
  // - On unmount the store is cleared so a re-mounted widget re-detects
  //   instead of inheriting a stale decision.
  useEffect(() => {
    let disposed = false;
    detectWindowManager()
      .then((info) => {
        if (disposed) return;
        // `displayBackend` ships in the get_wm_info response (wm_compat.rs,
        // WU4 serde camelCase) and the TS mirror declares it typed now (WU5).
        // Detection failure still falls back to 'compositor' (catch below).
        setDragMode(dragMode(info.displayBackend).mode);
      })
      .catch(() => {
        if (!disposed) setDragMode(fallbackDragMode(osFromUA(navigator.userAgent)));
      });
    return () => {
      disposed = true;
      resetDragMode();
    };
  }, []);

  // El efecto lleva nombre: el arnés lo busca por nombre (#279/S19).
  const dragMountLifecycle = () => {
    dragMounted.current = true;
    return () => {
      cancelTimers();
      dragMounted.current = false;
      if (drag.current) cancelAnimationFrame(drag.current.raf);
      drag.current = null;
    };
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional dependency list; adding the reported values would change when this hook re-runs.
  useEffect(dragMountLifecycle, []);

  useEffect(dragGateLifecycle, []);

  // La semilla de la secuencia del arrastre (#314, S16).
  useEffect(dragSeqSeed, []);

  // La red de seguridad (mostrar la ventana a los 2,5 s si sigue pendiente)
  // vive en `useWidgetStartup` (#271): el hook llama `onReadyToShow` y aquí se
  // respeta la visibilidad del usuario (#179). La colocación normal también
  // muestra la ventana (ver el efecto de colocación), sin depender de esto.

  // ───── arrastrar la tira y soltar con imán al borde más cercano ─────
  const enqueueDrag = (job: () => Promise<void>) => {
    const result = dragWork.current.then(job);
    dragWork.current = result.catch(() => {});
    return result;
  };

  const onGripDown = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.button !== 0 || !geo || !dragMounted.current) return;
    // #180: until the startup decision is known the grip does nothing (see
    // the decision effect above for both defaults).
    const mode = currentDragMode();
    if (mode == null) return;
    e.preventDefault();
    armDragGate(e.pointerId);
    if (mode === 'compositor') {
      // Compositor branch: the drag is delegated to the compositor via the
      // xdg-shell move gesture. startDragging() consumes the pointerdown
      // serial itself, so we set up no pointer capture and no `drag.current`
      // delta state: under xdg-shell the client has no absolute position to
      // delta from (see onGripUp for the release-side counterpart).
      setDragging(true);
      cancelTimers();
      setPanel(closePanel());
      getCurrentWindow()
        .startDragging()
        .catch((err) => {
          setError(String(err));
          setDragging(false);
          // El gesto no llegó a empezar: la puerta se desarma.
          disarmDragGate();
        });
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    if (drag.current) cancelAnimationFrame(drag.current.raf);
    cancelTimers();
    setPanel(closePanel());
    setDragging(true);
    // `widgetBounds.current` es la verdad incluso cuando el compositor no
    // reporta posición: el caché lo escribe el propio `setWidgetBounds` que
    // colocó la ventana, no una lectura de `outerPosition()`. Por eso sirve
    // como origen síncrono del arrastre en xdg-shell, donde `outerPosition()`
    // devuelve (0, 0) por diseño y no puede arrancar la aritmética por delta.
    const initialStart = widgetBounds.current ? new PhysicalPosition(widgetBounds.current.x, widgetBounds.current.y) : null;
    // `screenX`/`screenY` are CSS px of the docked window (#228): its monitor scale
    // times the text scale turns their delta into physical px.
    const d = { sx: e.screenX, sy: e.screenY, start: initialStart, scale: geo.sf * textScale, raf: 0, pointerId: e.pointerId, ending: false };
    drag.current = d;
    const current = () => dragMounted.current && drag.current === d;
    enqueueDrag(async () => {
      if (!current()) return;
      const position = await getCurrentWindow().outerPosition();
      // Un (0, 0) real es una esquina legítima; solo se descarta cuando ya
      // tenemos un origen creíble del caché.
      if (current() && (position.x !== 0 || position.y !== 0 || !d.start)) {
        d.start = position;
      }
    }).catch((err) => {
      if (!current()) return;
      setError(String(err));
      drag.current = null;
      setDragging(false);
    });
  };

  const onGripMove = (e: PointerEvent<HTMLSpanElement>) => {
    // #180: in compositor mode the compositor moves the window during the
    // gesture, so this is a no-op — early return before any arithmetic or
    // rAF work. The native branch below keeps today's pipeline untouched.
    if (currentDragMode() === 'compositor') return;
    const d = drag.current;
    if (!d?.start || d.ending || e.pointerId !== d.pointerId) return;
    const current = () => dragMounted.current && drag.current === d;
    const x = Math.round(d.start.x + (e.screenX - d.sx) * d.scale);
    const y = Math.round(d.start.y + (e.screenY - d.sy) * d.scale);
    cancelAnimationFrame(d.raf);
    d.raf = requestAnimationFrame(() => {
      enqueueDrag(async () => {
        if (!current()) return;
        await getCurrentWindow().setPosition(new PhysicalPosition(x, y));
      }).catch((err) => {
        if (current()) setError(String(err));
      });
    });
  };

  const onGripUp = async (e: PointerEvent<HTMLSpanElement>) => {
    // #180: in compositor mode the compositor owns the grab and the final
    // position, so this is minimal cleanup only — mirror of the `finally`
    // below, minus the native snap/persist work: no outerPosition(), no
    // nearestEdge(), no patchConfig(), no resolveGeo(). In this mode we set
    // up no pointer capture, no rAF and no `drag.current`: un edge calculado
    // con coordenadas no fiables corrompería el config.json.
    if (currentDragMode() === 'compositor') {
      setDragging(false);
      // El arrastre terminó: el backend vuelve a decidir (#314).
      disarmDragGate();
      return;
    }
    const d = drag.current;
    if (!d || d.ending || e.pointerId !== d.pointerId) {
      // No hay un gesto que cerrar: la puerta no puede quedar armada (#314).
      if (!d || d.ending) disarmDragGate();
      return;
    }
    d.ending = true;
    const current = () => dragMounted.current && drag.current === d;
    const grip = (e.target as HTMLElement).closest('.strip__grip')?.getBoundingClientRect();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* ya liberado */
    }
    cancelAnimationFrame(d.raf);
    try {
      // Core setters acknowledge enqueue; later getters follow those tasks in UI FIFO.
      await enqueueDrag(async () => {
        if (!current()) return;
        const [wpos, mons] = await Promise.all([getCurrentWindow().outerPosition(), availableMonitors()]);
        if (!current()) return;
        // `wpos` manda cuando el compositor informa algo: es la posición real.
        // Si informa (0,0) con un origen en caché, se toma la rama por delta
        // (caso de la esquina superior izquierda, reportado en #168). Como
        // `start` sale del mismo caché que escribió `setWidgetBounds`, la
        // desviación solo puede ser redondeo del compositor; si algún día se
        // reporta el orbe imantado en esa esquina, revisar primero el redondeo.
        const posX = wpos.x !== 0 || wpos.y !== 0 ? wpos.x : (d.start?.x ?? 0) + (e.screenX - d.sx) * d.scale;
        const posY = wpos.x !== 0 || wpos.y !== 0 ? wpos.y : (d.start?.y ?? 0) + (e.screenY - d.sy) * d.scale;
        // The grip offset is CSS px of the window where it was dropped (#228).
        const ratio = liveRatio(d.scale);
        const cx = posX + (grip ? grip.left + grip.width / 2 : 0) * ratio;
        const cy = posY + (grip ? grip.top + grip.height / 2 : 0) * ratio;
        const mon = mons.find((m) => contains({ x: m.position.x, y: m.position.y, w: m.size.width, h: m.size.height }, cx, cy)) ?? (await currentMonitor());
        if (!current() || !mon) return;
        const g = geoOf(mon);
        const snap = nearestEdge(g.area, cx / g.sf, cy / g.sf);
        const saved = await api.setDockPlacement({ dockEdge: snap.edge, dockOffset: snap.offset, dockMonitor: g.monitor });
        if (!current()) return;
        setGeo(g);
        applyConfig(saved);
      });
    } catch (err) {
      if (current()) setError(String(err));
    } finally {
      if (current()) {
        drag.current = null;
        setDragging(false);
      }
      // Si el componente se desmonta a mitad del arrastre, el `current()` es
      // falso: la puerta se desarma igual, o quedaría armada para siempre.
      disarmDragGate();
    }
  };

  /**
   * Descarta la vista previa del reordenamiento: el DOM conserva el orden
   * guardado, así que con la propiedad CSS `order` basta con quitarla.
   */
  const discardReorderPreview = () => setReorder(null);

  /**
   * Libera la captura del puntero del orbe. Con la captura puesta el
   * navegador se traga los movimientos; al liberarla, re-sincroniza el hover.
   */
  const releaseOrbCapture = (e: PointerEvent<HTMLButtonElement>) => {
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* ya liberado */
    }
  };

  /**
   * Termina el gesto de arrastre de un orbe: un solo punto de verdad para lo
   * que pasa cuando el gesto acaba (#279).
   *
   * `commit`: la suelta normal — se guarda el orden.
   * `cancel`: el usuario lo canceló (Escape) pero el gesto físico sigue vivo:
   *   el navegador va a despachar el `click` de la cola y el `enter` diferido,
   *   así que quedan las mismas defensas que en una suelta, sin persistir.
   * `abort` : la cancelación del sistema (el gesto ya lo terminó el
   *   navegador) — se descarta la vista previa y no se guarda nada.
   */
  const finishOrbDrag = (e: PointerEvent<HTMLButtonElement>, mode: 'commit' | 'cancel' | 'abort') => {
    const od = orbDrag.current;
    orbDrag.current = null;
    const wasDrag = od?.moved === true;
    const wasCancelled = od?.cancelled === true;
    if (mode === 'abort') {
      // La cancelación del sistema: el navegador ya terminó el gesto, así que
      // no hay `click` de la cola ni `enter` diferido que blindar. La vista
      // previa se descarta y nada más (#279/S5, S14).
      if (wasDrag) discardReorderPreview();
      releaseOrbCapture(e);
      return;
    }
    // El gesto termina físicamente: el navegador va a despachar el `click` de
    // la cola y el `enter` diferido, así que van blindados (#279/S16). Un
    // gesto que ni se movió ni fue cancelado es un clic normal y no toca
    // nada (#279/S18).
    if (wasDrag || wasCancelled) lastReorderAt.current = Date.now();
    if (wasDrag) {
      // `.dock` es `inset: 0`: dentro de la ventana es dentro de la tira. Con
      // la captura, la presencia del puntero queda desactualizada: se usan
      // las coordenadas.
      const inside = pointerInsideViewport(e.clientX, e.clientY, window.innerWidth, window.innerHeight);
      // #264/S23: el orbe bloqueado es el que quedó bajo el puntero. En este
      // instante el estado del ratón del navegador es el de antes del arrastre
      // (la captura se tragó los movimientos) y el `target` del `pointerup`
      // tampoco sirve, así que se pregunta al documento qué hay en el punto.
      reorderHold.current = holdOnDrop(od?.id ?? null, inside ? orbIdAtPoint(e.clientX, e.clientY) : null);
    }
    // La captura se libera después de blindar: al liberarla el navegador
    // re-sincroniza el hover (#264, odd/tasks/222-reorder-reopen.md).
    releaseOrbCapture(e);
    if (mode === 'commit' && wasDrag && reorder) {
      const next = reorder.order;
      discardReorderPreview();
      patchConfig({ providerOrder: next }).catch((err) => setError(String(err)));
    }
  };

  // ───── reordenar círculos arrastrándolos ─────
  const orbHandlers = (id: string) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0) return;
      orbDrag.current = { id, x: e.clientX, y: e.clientY, moved: false, cancelled: false };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: PointerEvent<HTMLButtonElement>) => {
      const od = orbDrag.current;
      if (!od || od.id !== id) return;
      // Un gesto cancelado con Escape no mueve más la vista previa (#279/S16).
      if (od.cancelled) return;
      if (!od.moved && Math.hypot(e.clientX - od.x, e.clientY - od.y) < 6) return;
      if (!od.moved) {
        od.moved = true;
        cancelTimers();
        setPanel(closePanel());
      }
      const ids = visible.map((r) => r.id);
      const others = [...(orbsRef.current?.querySelectorAll<HTMLElement>('[data-orb]') ?? [])].filter((el) => el.dataset.id !== id);
      // Los centros llegan en el orden del DOM, que durante el gesto no es el
      // visual (la vista previa va con el `order` de CSS): `dropIndex` los
      // ordena por posición.
      const centers = others.map((el) => {
        const b = el.getBoundingClientRect();
        return vertical ? b.top + b.height / 2 : b.left + b.width / 2;
      });
      const idx = dropIndex(centers, vertical ? e.clientY : e.clientX);
      const full = applyOrder(reports, config?.providerOrder ?? []).map((r) => r.id);
      // Reordenamos sobre la lista visible y conservamos los ocultos al final.
      const nextVisible = moveTo(ids, id, idx);
      setReorder({ id, order: [...nextVisible, ...full.filter((x) => !nextVisible.includes(x))] });
    },
    onPointerUp: (e: PointerEvent<HTMLButtonElement>) => {
      // El modo lo decide el gesto: si el usuario lo canceló con Escape, la
      // suelta no persiste el orden pero sí blinda el `click` de la cola y el
      // `enter` diferido (#279/S16).
      finishOrbDrag(e, orbDrag.current?.cancelled ? 'cancel' : 'commit');
    },
    // #279: una cancelación del sistema (pérdida de la captura, un gesto
    // interrumpido, la ventana que pierde el foco) no es una suelta: descarta
    // la vista previa y deja el orden guardado como estaba. Antes `pointercancel`
    // iba al mismo handler que `pointerup` y confirmaba el reordenamiento.
    onPointerCancel: (e: PointerEvent<HTMLButtonElement>) => {
      finishOrbDrag(e, 'abort');
    },
  });

  const small = config?.compact ?? false;
  const opacity = config?.opacity ?? 0.94;

  return (
    <div
      className="dock"
      role="toolbar"
      aria-label="Quorb"
      aria-orientation={vertical ? 'vertical' : 'horizontal'}
      data-edge={edge}
      data-dragging={dragging || undefined}
      data-collapsed={phase === 'hidden' || undefined}
      data-auto-hide={showHandle || undefined}
      data-reveal={phase}
      data-placement-failed={placementFailed || undefined}
      data-placement-reason={placementReason ?? undefined}
      onFocusCapture={() => {
        setFocused(true);
        setCollapsed(false);
      }}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
      style={{ '--panel-alpha': String(opacity), '--ring-1': ring1, '--ring-2': ring2, '--ring-3': ring3 } as CSSProperties}
      onMouseEnter={() => {
        // The native crossing of this surface wins when it exists (#264/S20).
        if (nativeCrossingsRef.current.widget) return;
        applyHover({ surface: 'widget', kind: 'enter' });
      }}
      onMouseLeave={() => {
        // #264/S19: the release of the reorder hold is not here any more: it
        // is the presence model's, and it happens when the presence leaves
        // `widget`. When the native relay of THIS surface is in charge, its
        // DOM events do not reach the model and the native exit of the strip
        // does (#264/S20); a surface without a relay keeps deciding with its
        // own DOM events.
        // The native crossing of this surface wins when it exists (#264/S20).
        if (nativeCrossingsRef.current.widget) return;
        applyHover({ surface: 'widget', kind: 'leave' });
      }}
    >
      {showHandle && configKnown && (
        <Pressable
          ref={peekRef}
          type="button"
          data-peek=""
          radius="full"
          label={placementFailed ? `${t(locale, 'widget.retryShow')}${placementReasonText ? `: ${placementReasonText}` : ''}` : t(locale, 'widget.show')}
          title={placementFailed ? (placementReasonText ?? undefined) : undefined}
          aria-controls="quorb-strip"
          aria-hidden={(phase === 'open' && !peekFocused) || undefined}
          tabIndex={phase === 'hidden' || (placementFailed && (usesPeekWindow(phase) || phase === 'preparing')) ? 0 : -1}
          onTransitionEnd={(e) => {
            if (phase === 'leaving-handle' && e.target === e.currentTarget && e.propertyName === 'opacity') finishTransition();
          }}
          onFocus={() => setPeekFocused(true)}
          onBlur={() => setPeekFocused(false)}
          onClick={() => {
            setCollapsed(false);
            setPlacementRetry((n) => n + 1);
          }}
        >
          <span className="q-peek">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6 14 6-6 6 6" />
            </svg>
          </span>
        </Pressable>
      )}

      <div
        ref={stripRef}
        id="quorb-strip"
        className="strip"
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget && e.propertyName === 'transform' && !e.currentTarget.getAnimations().some((a) => a.playState === 'running'))
            finishTransition();
        }}
        data-small={small || undefined}
        data-vertical={vertical || undefined}
        aria-hidden={phase !== 'open' || undefined}
        inert={phase !== 'open'}
        style={{ left: pos.strip.x, top: pos.strip.y, '--orb': orbSize } as CSSProperties}
      >
        <span
          className="strip__grip"
          title={configKnown ? t(locale, 'widget.dragHint') : undefined}
          onPointerDown={onGripDown}
          onPointerMove={onGripMove}
          onPointerUp={onGripUp}
          onPointerCancel={onGripUp}
        >
          {Icon.grip}
        </span>

        <div ref={orbsRef} className="strip__orbs" data-reordering={reorder ? true : undefined}>
          {rendered.map((r) => (
            <ProviderGauge
              key={r.id}
              report={r}
              small={small}
              size={orbSize}
              active={panel.providerId === r.id}
              account={tags[r.id]}
              locale={locale}
              showResets={config?.showResets ?? true}
              threshold={config?.alerts.threshold}
              dragging={reorder?.id === r.id}
              colors={[ring1, ring2, ring3]}
              // La vista previa del reordenamiento va con el `order` de CSS:
              // el DOM conserva el orden guardado y sólo cambia lo que se ve.
              order={reorder ? visualPos.get(r.id) : undefined}
              onHover={(el) => openFor(r.id, el)}
              onPointerEnter={(el) => {
                const enter = onOrbEnter(reorderHold.current, r.id);
                reorderHold.current = enter.hold;
                if (!enter.blocked) openFor(r.id, el);
              }}
              onPointerLeave={() => {
                reorderHold.current = onOrbLeave(reorderHold.current, r.id);
              }}
              onClick={(el) => anchorOn(r.id, el)}
              pointer={orbHandlers(r.id)}
            />
          ))}
          {visible.length === 0 && (
            <StripFallback
              state={configFailed ? 'failed' : config != null ? 'ready' : 'pending'}
              // En `ready` el error genérico de uso (refresco/arrastre) se
              // muestra, no se oculta; en `failed` el error de un reintento
              // manual (`setError`) tiene prioridad sobre el error de config
              // viejo (revisión PR #271).
              error={configFailed ? (error ?? configError) : error}
              busy={loading}
              locale={locale}
              onRetry={retryStartup}
              onConfigure={() => api.openSettings()}
            />
          )}
        </div>

        {/* Las herramientas solo se montan con idioma seguro: mientras la config
            está pendiente no hay botones sin nombre accesible (#271, precisión
            2). En el fallo definitivo se montan con el locale por defecto. */}
        {configKnown && (
          <StripTools
            locale={locale}
            loading={loading}
            updaterMode={updaterMode}
            update={update}
            onRefresh={refresh}
            onOpenSettings={() => api.openSettings()}
            onStartUpdate={startUpdate}
            icons={{ update: Icon.update, refresh: Icon.refresh, gear: Icon.gear }}
          />
        )}
      </div>
    </div>
  );
}
