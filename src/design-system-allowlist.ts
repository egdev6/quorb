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
  {
    file: 'src/styles.css',
    pattern: 'font-size: max(5px, calc(6px * var(--k, 1)))',
    issue: 'quorb#386',
    reason: 'Logo tag size is proportional to the orb diameter (--k); no --text-* token scales with it.',
  },
  {
    file: 'src/styles.css',
    pattern: 'font-size: max(5px, calc(6px * var(--k, 1)))',
    issue: 'quorb#386',
    reason: 'Logo mono caption size is proportional to the orb diameter (--k); no --text-* token scales with it.',
  },
  {
    file: 'src/styles.css',
    pattern: 'font-size: calc(13px * var(--k, 1))',
    issue: 'quorb#386',
    reason: 'Logo monogram size is proportional to the orb diameter (--k); no --text-* token scales with it.',
  },
  {
    file: 'src/styles.css',
    pattern: 'font-size: calc(10.5px * var(--k, 1))',
    issue: 'quorb#386',
    reason: 'Three-letter monogram size is proportional to the orb diameter (--k); no --text-* token scales with it.',
  },
  {
    file: 'src/styles.css',
    pattern: 'font-size: calc(14px * var(--k))',
    issue: 'quorb#386',
    reason: 'Small-strip monogram size is proportional to the orb diameter (--k); no --text-* token scales with it.',
  },
  {
    file: 'src/styles.css',
    pattern: 'font-size: calc(11px * var(--k))',
    issue: 'quorb#386',
    reason: 'Small-strip three-letter monogram size is proportional to the orb diameter (--k); no --text-* token scales with it.',
  },
  {
    file: 'src/styles.css',
    pattern: 'font-size: 10px',
    issue: 'egdev6/egdev-design-system#752',
    reason:
      'Fixed 10px monogram in the detail card (the container scales with --k, the text does not); the smallest --text-* token is 12.8px. Remove when the DS ships a smaller text token.',
  },
  {
    file: 'src/styles.css',
    pattern: 'font-size: 10px',
    issue: 'egdev6/egdev-design-system#752',
    reason: 'Fixed 10px monogram in the settings provider tab; the smallest --text-* token is 12.8px. Remove when the DS ships a smaller text token.',
  },
  {
    file: 'src/styles.css',
    pattern: 'font-size: 8px',
    issue: 'egdev6/egdev-design-system#752',
    reason: 'Fixed 8px three-letter monogram in the detail card; the smallest --text-* token is 12.8px. Remove when the DS ships a smaller text token.',
  },
  {
    file: 'src/styles.css',
    pattern: 'font-size: 8px',
    issue: 'egdev6/egdev-design-system#752',
    reason:
      'Fixed 8px three-letter monogram in the settings provider tab; the smallest --text-* token is 12.8px. Remove when the DS ships a smaller text token.',
  },
];
