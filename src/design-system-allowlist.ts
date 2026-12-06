// biome-ignore-all lint/suspicious/noTemplateCurlyInString: Guard patterns quote exact opening tags, including their template syntax.
import type { GuardAllowlistEntry } from '@egdev/cli';

// Migration debt: keep one entry per occurrence, even when opening tags match.
export const designSystemAllowlist: readonly GuardAllowlistEntry[] = [
  {
    file: 'src/components/ProviderCard.tsx',
    pattern:
      '<button type="button" className="eg-btn eg-btn--primary eg-btn--sm" title={report.stale ? t(locale, \'details.action.renewHint\') : undefined} onClick={() => { setError(null); api.openLogin(report.id).catch((e) => setError(String(e))); }} >',
    issue: 'quorb#327',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#327.',
  },
  {
    file: 'src/components/ProviderCard.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--secondary eg-btn--sm" onClick={() => api.openSettings().catch(console.error)}>',
    issue: 'quorb#327',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#327.',
  },
  {
    file: 'src/components/ProviderDetails.tsx',
    pattern: '<button key={r.hours} type="button" role="tab" className="eg-tabs__item" aria-selected={hours === r.hours} onClick={() => setHours(r.hours)}>',
    issue: 'quorb#327',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#327.',
  },
  {
    file: 'src/components/ProviderGauge.tsx',
    pattern:
      "<button type=\"button\" className={cls} data-id={report.id} data-dragging={dragging || undefined} data-status={report.status} data-account={account} aria-label={accessibleTitle} title={account || reason || validity || resets ? accessibleTitle : undefined} aria-expanded={active} style={{ '--size': `${size}px`, '--w': `${w}px`, '--gap': `${gap}px`, order } as CSSProperties} onMouseEnter={(e) => (onPointerEnter ?? onHover)(e.currentTarget)} onMouseLeave={(e) => onPointerLeave?.(e.currentTarget)} onFocus={(e) => { // Windows can restore pointer-acquired focus when the popup hides. // Treating that as hover reopens it outside both windows, causing a loop. // Keep keyboard focus opening, and leave other platforms unchanged. if (/Windows/.test(navigator.userAgent) && !e.currentTarget.matches(':focus-visible')) return; onHover(e.currentTarget); }} onClick={(e) => (onClick ?? onHover)(e.currentTarget)} {...pointer} // #279: la cancelación del sistema no confirma el reordenamiento: va a // su propio handler, no al de la suelta. onPointerCancel={pointer?.onPointerCancel} >",
    issue: 'quorb#327',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#327.',
  },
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
    file: 'src/DetailPanel.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={() => openUrl(usageUrl).catch(console.warn)}>',
    issue: 'quorb#327',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#327.',
  },
  {
    file: 'src/DetailPanel.tsx',
    pattern:
      '<button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={async () => setToast((await copyText(reportSummary(data.report, new Date(), locale))) ? t(locale, \'details.copy.copied\') : t(locale, \'details.copy.failed\')) } >',
    issue: 'quorb#327',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#327.',
  },
  {
    file: 'src/settings/chrome.tsx',
    pattern:
      "<button type=\"button\" className=\"eg-menu__item q-nav-toggle\" aria-expanded={!navCollapsed} aria-label={navCollapsed ? t(locale, 'settings.nav.expand') : t(locale, 'settings.nav.collapse')} title={navCollapsed ? t(locale, 'settings.nav.expand') : t(locale, 'settings.nav.collapse')} onClick={onToggleNav} >",
    issue: 'egdev6/egdev-design-system#676',
    reason:
      'The collapse toggle is ours, outside NavList; remove when the DS ships the collapsed NavList rail mode (egdev-design-system#676) and Quorb adopts it.',
  },
  {
    file: 'src/Widget.tsx',
    pattern:
      "<button ref={peekRef} type=\"button\" className=\"peek\" aria-label={placementFailed ? `${t(locale, 'widget.retryShow')}${placementReasonText ? `: ${placementReasonText}` : ''}` : t(locale, 'widget.show')} title={placementFailed ? (placementReasonText ?? undefined) : undefined} aria-controls=\"quorb-strip\" aria-hidden={(phase === 'open' && !peekFocused) || undefined} tabIndex={phase === 'hidden' || (placementFailed && (usesPeekWindow(phase) || phase === 'preparing')) ? 0 : -1} onTransitionEnd={(e) => { if (phase === 'leaving-handle' && e.target === e.currentTarget && e.propertyName === 'opacity') finishTransition(); }} onFocus={() => setPeekFocused(true)} onBlur={() => setPeekFocused(false)} onClick={() => { setCollapsed(false); setPlacementRetry((n) => n + 1); }} >",
    issue: 'quorb#326',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#326.',
  },
  {
    file: 'src/settings/ui.tsx',
    pattern: '<small className="q-field-aside" id={asideId}>',
    issue: 'egdev6/egdev-design-system#682',
    kind: 'component-gap',
    comment: '// TODO(egdev-design-system#682): FieldMessage.children is `string` in 0.15.0, so rich secondary',
    reason: 'Remove when the DS ships rich secondary field text (egdev-design-system#682) and Quorb adopts it.',
  },
];
