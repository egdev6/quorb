// biome-ignore-all lint/suspicious/noTemplateCurlyInString: Guard patterns quote exact opening tags, including their template syntax.
import type { GuardAllowlistEntry } from '@egdev/cli';

// Migration debt: keep one entry per occurrence, even when opening tags match.
export const designSystemAllowlist: readonly GuardAllowlistEntry[] = [
  {
    file: 'src/components/StripFallback.tsx',
    pattern: '<button type="button" className="btn btn--accent btn--sm" onClick={onRetry} title={error ?? undefined}>',
    issue: 'quorb#326',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#326.',
  },
  {
    file: 'src/components/StripFallback.tsx',
    pattern: '<button type="button" className="btn btn--accent btn--sm" onClick={onRetry}>',
    issue: 'quorb#326',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#326.',
  },
  {
    file: 'src/components/StripFallback.tsx',
    pattern: '<button type="button" className="btn btn--accent btn--sm" onClick={onConfigure}>',
    issue: 'quorb#326',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#326.',
  },
  {
    file: 'src/components/StripTools.tsx',
    pattern:
      "<button type=\"button\" className=\"icon-btn icon-btn--update\" data-spin={update.phase === 'installing' || undefined} onClick={onStartUpdate} disabled={update.phase === 'installing'} title={ update.phase === 'installing' ? t(locale, 'widget.updatingTo', { version: update.info.version, detail: update.progress != null ? ` · ${update.progress} %` : '…' }) : t(locale, 'widget.updateTo', { version: update.info.version }) } >",
    issue: 'quorb#326',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#326.',
  },
  {
    file: 'src/components/StripTools.tsx',
    pattern: '<button type="button" className="icon-btn" data-spin={loading || undefined} onClick={onRefresh} title={t(locale, \'widget.refreshNow\')}>',
    issue: 'quorb#326',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#326.',
  },
  {
    file: 'src/components/StripTools.tsx',
    pattern: '<button type="button" className="icon-btn" onClick={onOpenSettings} title={t(locale, \'widget.settings\')}>',
    issue: 'quorb#326',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#326.',
  },
  {
    file: 'src/Widget.tsx',
    pattern:
      "<button ref={peekRef} type=\"button\" className=\"peek\" aria-label={placementFailed ? `${t(locale, 'widget.retryShow')}${placementReasonText ? `: ${placementReasonText}` : ''}` : t(locale, 'widget.show')} title={placementFailed ? (placementReasonText ?? undefined) : undefined} aria-controls=\"quorb-strip\" aria-hidden={(phase === 'open' && !peekFocused) || undefined} tabIndex={phase === 'hidden' || (placementFailed && (usesPeekWindow(phase) || phase === 'preparing')) ? 0 : -1} onTransitionEnd={(e) => { if (phase === 'leaving-handle' && e.target === e.currentTarget && e.propertyName === 'opacity') finishTransition(); }} onFocus={() => setPeekFocused(true)} onBlur={() => setPeekFocused(false)} onClick={() => { setCollapsed(false); setPlacementRetry((n) => n + 1); }} >",
    issue: 'quorb#326',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#326.',
  },
];
