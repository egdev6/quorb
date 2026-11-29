// biome-ignore-all lint/suspicious/noTemplateCurlyInString: Guard patterns quote exact opening tags, including their template syntax.
import type { GuardAllowlistEntry } from '@egdev/cli';

// Migration debt: keep one entry per occurrence, even when opening tags match.
export const designSystemAllowlist: readonly GuardAllowlistEntry[] = [
  {
    file: 'src/components/CodexInstall.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--primary eg-btn--sm" onClick={() => void controller.requestInstall()}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/components/CodexInstall.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--secondary eg-btn--sm" disabled>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/components/CodexInstall.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--secondary eg-btn--sm" onClick={() => void controller.requestInstall()}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/components/CodexInstall.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--secondary eg-btn--sm" onClick={recheck}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/components/CodexInstall.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={copyCommand}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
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
    file: 'src/LocalePicker.tsx',
    pattern: '<button key={option.locale} type="button" className="eg-btn eg-btn--secondary" disabled={busy} onClick={() => choose(option.locale)}>',
    issue: 'quorb#328',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#328.',
  },
  {
    file: 'src/settings/updates.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--secondary eg-btn--sm" disabled={state.phase === \'installing\'} onClick={install}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/updates.tsx',
    pattern:
      '<button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" disabled={state.phase === \'checking\' || state.phase === \'installing\'} onClick={() => check()} >',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/updates.tsx',
    pattern: '<button type="button" className="q-link" onClick={() => openUrl(LINKS.releases)}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/ui.tsx',
    pattern: '<label className="q-row">',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/ui.tsx',
    pattern: '<input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/ui.tsx',
    pattern: "<label className={`eg-field${value != null ? ' eg-field--range' : ''}`}>",
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/ui.tsx',
    pattern: '<a href={href} onClick={(e) => { e.preventDefault(); openUrl(href).catch(console.error); }} >',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/ui.tsx',
    pattern:
      '<input type="password" autoComplete="off" spellCheck={false} placeholder={configured ? t(locale, \'settings.common.secretConfigured\') : t(locale, \'settings.common.secretPlaceholder\')} value={value} onChange={(e) => setValue(e.target.value)} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/ui.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--primary" disabled={busy || !value.trim()} onClick={() => save(value)}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/ui.tsx',
    pattern:
      '<button type="button" className="eg-btn eg-btn--destructive" disabled={busy} onClick={() => save(\'\')} title={t(locale, \'settings.common.deleteKeyTitle\')} >',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/connections.tsx',
    pattern:
      "<button type=\"button\" className=\"eg-btn eg-btn--destructive eg-btn--sm\" disabled={busy} onClick={() => run(async () => { await api.setSecret(account ? secretKey('nan_session', account) : 'nan_session', ''); onChange(); }) } >",
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/connections.tsx',
    pattern:
      '<input type="email" placeholder={t(locale, \'settings.providers.nanConnect.emailPlaceholder\')} value={email} onChange={(e) => setEmail(e.target.value)} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/connections.tsx',
    pattern:
      "<button type=\"button\" className=\"eg-btn eg-btn--primary\" disabled={busy || !email.includes('@')} onClick={() => run(async () => { await api.nanLoginRequest(email); setStep('link'); setMsg(t(locale, 'settings.providers.nanConnect.linkSent')); }) } >",
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/connections.tsx',
    pattern: '<input type="text" spellCheck={false} placeholder="https://…nan.builders/…" value={link} onChange={(e) => setLink(e.target.value)} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/connections.tsx',
    pattern:
      '<button type="button" className="eg-btn eg-btn--primary" disabled={busy || !link.trim()} onClick={() => run(async () => { const who = await api.nanLoginComplete(link, account); setMsg(t(locale, \'settings.providers.nanConnect.connectedAs\', { who })); setLink(\'\'); onChange(); }) } >',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/connections.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--ghost" disabled={busy} onClick={() => setStep(\'email\')}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/connections.tsx',
    pattern:
      '<button type="button" className="eg-btn eg-btn--ghost" disabled={busy} onClick={async () => { setBusy(true); try { setOut(await api.nanProbe()); } catch (e) { setOut(String(e)); } finally { setBusy(false); } }} >',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/connections.tsx',
    pattern:
      '<input type="password" autoComplete="off" spellCheck={false} placeholder={ connected ? t(locale, \'settings.providers.nineRouterConnect.placeholderConfigured\') : t(locale, \'settings.providers.nineRouterConnect.placeholderPassword\') } value={password} onChange={(e) => setPassword(e.target.value)} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/connections.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--primary" disabled={busy || !password.trim()} onClick={() => save(password)}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/connections.tsx',
    pattern:
      '<button type="button" className="eg-btn eg-btn--destructive" disabled={busy} onClick={() => save(\'\')} title={t(locale, \'settings.providers.nineRouterConnect.removeTitle\')} >',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/alerts.tsx',
    pattern: '<label className="eg-field">',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/alerts.tsx',
    pattern:
      '<button type="button" className="eg-btn eg-btn--ghost" disabled={effect === \'none\' || (effect === \'custom\' && !media)} onClick={() => testEffect(effect, moment, alerts, onPersist).catch((e) => onError(String(e)))} >',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/alerts.tsx',
    pattern: "<input type=\"text\" readOnly value={fileName(media) ?? ''} placeholder={t(locale, 'settings.alerts.noFile')} title={media ?? ''} />",
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/alerts.tsx',
    pattern:
      '<button type="button" className="eg-btn eg-btn--ghost" onClick={async () => { const file = await openDialog({ multiple: false, directory: false, filters: mediaFilters(locale) }); if (typeof file === \'string\') onMedia(file); }} >',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/alerts.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--ghost" onClick={() => onMedia(null)}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/shortcuts.tsx',
    pattern:
      "<button ref={btn} type=\"button\" className=\"q-kbd-btn\" data-recording={rec || undefined} aria-label={t(locale, 'settings.shortcuts.rowAria', { label, value: value ? prettyCombo(value) : t(locale, 'settings.shortcuts.missing') })} onClick={() => setRec(true)} onBlur={() => setRec(false)} onKeyDown={(e) => { if (!rec) return; e.preventDefault(); if (e.key === 'Escape') { setRec(false); return; } const combo = comboFromEvent(e); if (combo) { onChange(combo); setRec(false); } }} >",
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/shortcuts.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={() => { setRec(true); btn.current?.focus(); }} >',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/shortcuts.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={() => onChange(\'\')}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/cli-connect.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={copy}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/cli-connect.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={copy}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/health.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--secondary eg-btn--sm" disabled={busy || saving} onClick={onSave}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/health.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" disabled={state === \'checking\'} onClick={onRun}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/health.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--primary eg-btn--sm" disabled={busy || saving || loginBusy} onClick={onLogin}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/cli-connect.tsx',
    pattern:
      "<button type=\"button\" className={`eg-btn ${connected ? 'eg-btn--secondary' : 'eg-btn--primary'}`} disabled={busy || cliMissing || health.saving} onClick={onConnect} >",
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/accounts.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--secondary eg-btn--sm" disabled={health.saving} onClick={() => void health.onSave()}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/accounts.tsx',
    pattern: '<input type="text" value={a.label} onChange={(e) => onChange({ label: e.target.value })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/accounts.tsx',
    pattern: '<input type="text" spellCheck={false} value={a.username} onChange={(e) => onChange({ username: e.target.value })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/accounts.tsx',
    pattern: '<input type="number" min={1} value={a.customAllowance ?? \'\'} onChange={(e) => onChange({ customAllowance: numOrNull(e.target.value) })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/accounts.tsx',
    pattern:
      '<input type="number" min={0} step="any" value={a.monthlyBudgetUsd ?? \'\'} onChange={(e) => onChange({ monthlyBudgetUsd: numOrNull(e.target.value) })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/accounts.tsx',
    pattern:
      '<input type="text" spellCheck={false} value={a.configDir ?? \'\'} placeholder={defaultSessionDir(a, appName)} onChange={(e) => onChange({ configDir: strOrNull(e.target.value) })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/accounts.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--destructive eg-btn--sm" onClick={onRemove}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/cards.tsx',
    pattern: '<button type="button" className="eg-module-card q-provider" aria-current={open} aria-haspopup="dialog" aria-expanded={open} onClick={onSelect}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/cards.tsx',
    pattern: '<label className="q-section__aside">',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/cards.tsx',
    pattern: '<input type="number" min={1} max={120} value={cfg.refreshMinutes} onChange={(e) => onRefreshMinutes(Number(e.target.value) || 1)} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/cards.tsx',
    pattern: '<label className="q-section__aside">',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/cards.tsx',
    pattern: '<label className="q-section__aside q-section__aside--distro">',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/cards.tsx',
    pattern: '<input type="text" value={cfg.wslDistro} placeholder="Ubuntu-22.04" onChange={(e) => onWslDistro(e.target.value)} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/cards.tsx',
    pattern: '<button ref={closeRef} type="button" className="eg-icon-btn" aria-label={t(locale, \'settings.providers.drawerClose\')} onClick={onClose}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/accounts.tsx',
    pattern: '<button key={a.id} type="button" role="tab" className="eg-tabs__item" aria-selected={selectedId === a.id} onClick={() => onSelect(a.id)}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/accounts.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={onAdd}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/chrome.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={onClose}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/chrome.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={onClose}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/chrome.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--primary eg-btn--sm" onClick={onSave} disabled={!dirty || saving}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/chrome.tsx',
    pattern: '<label className="eg-check eg-check--switch">',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/chrome.tsx',
    pattern: '<input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/chrome.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--secondary eg-btn--sm" disabled={busy} onClick={onRetry}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/look.tsx',
    pattern: '<button type="button" className="q-link" onClick={() => onOrbSize(ORB_SIZE.default)}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/look.tsx',
    pattern:
      '<input type="range" min={ORB_SIZE.min} max={ORB_SIZE.max} step={2} value={cfg.orbSize} style={rangeFill(cfg.orbSize, ORB_SIZE.min, ORB_SIZE.max)} onChange={(e) => onOrbSize(Number(e.target.value))} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/look.tsx',
    pattern:
      '<button key={c} type="button" className="q-swatch" style={{ background: c }} aria-label={t(locale, \'settings.look.useSwatch\', { color: c })} aria-pressed={normalizeHex(cfg.accentColor) === c} onClick={() => onAccent(c)} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/look.tsx',
    pattern: '<label className="q-swatch q-swatch--picker" title={t(locale, \'settings.look.pickAnyColor\')}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/look.tsx',
    pattern: '<input type="color" value={normalizeHex(cfg.accentColor)} onChange={(e) => onAccent(e.target.value)} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/look.tsx',
    pattern: '<button type="button" className="q-link" onClick={() => onAccent(DEFAULT_ACCENT)}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/look.tsx',
    pattern:
      '<input type="range" min={0.3} max={1} step={0.02} value={cfg.opacity} style={rangeFill(cfg.opacity, 0.3, 1)} onChange={(e) => onLiveChange({ opacity: Number(e.target.value) })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/look.tsx',
    pattern:
      '<button key={e.id} type="button" role="radio" aria-checked={cfg.dockEdge === e.id} className={`eg-chip${cfg.dockEdge === e.id ? \' is-active\' : \'\'}`} onClick={() => onLiveChange({ dockEdge: e.id })} >',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/look.tsx',
    pattern:
      '<input type="range" min={0} max={1} step={0.01} value={cfg.dockOffset} style={rangeFill(cfg.dockOffset, 0, 1)} onChange={(e) => onLiveChange({ dockOffset: Number(e.target.value) })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/look.tsx',
    pattern: '<button type="button" className="q-link" onClick={onRetry}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/alerts.tsx',
    pattern: '<input type="email" autoComplete="off" value={email.sender} onChange={(e) => update({ sender: e.target.value.trim() })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/alerts.tsx',
    pattern: '<input type="email" autoComplete="off" value={email.recipient} onChange={(e) => update({ recipient: e.target.value.trim() })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/alerts.tsx',
    pattern:
      '<button type="button" className="eg-btn eg-btn--ghost" disabled={busy || !emailReady(email) || !secrets.resend_api_key} onClick={() => void test()}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/alerts.tsx',
    pattern:
      '<input type="range" min={50} max={100} step={1} value={alerts.threshold} style={rangeFill(alerts.threshold, 50, 100)} onChange={(e) => onAlerts({ threshold: Number(e.target.value) })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/updates.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={() => openUrl(LINKS.repo)}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/updates.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={() => openUrl(LINKS.issues)}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/updates.tsx',
    pattern: '<button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={() => openUrl(LINKS.web)}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/chrome.tsx',
    pattern:
      '<button type="button" className="eg-menu__item" aria-current={section === p.id ? \'page\' : undefined} aria-label={navCollapsed ? t(locale, `settings.nav.${p.id}`) : undefined} title={navCollapsed ? t(locale, `settings.nav.${p.id}`) : undefined} onClick={() => onSelectSection(p.id)} >',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/chrome.tsx',
    pattern:
      "<button type=\"button\" className=\"eg-menu__item q-nav-toggle\" aria-expanded={!navCollapsed} aria-label={navCollapsed ? t(locale, 'settings.nav.expand') : t(locale, 'settings.nav.collapse')} title={navCollapsed ? t(locale, 'settings.nav.expand') : t(locale, 'settings.nav.collapse')} onClick={onToggleNav} >",
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/panels.tsx',
    pattern:
      '<input type="text" spellCheck={false} value={cfg[p].credentialsPath ?? \'\'} onChange={(e) => set(p, { credentialsPath: strOrNull(e.target.value) })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/panels.tsx',
    pattern: '<input type="text" spellCheck={false} value={cfg[p].loginCommand} onChange={(e) => set(p, { loginCommand: e.target.value })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/panels.tsx',
    pattern:
      "<input type=\"text\" spellCheck={false} value={cfg.cursor.credentialsPath ?? ''} onChange={(e) => set('cursor', { credentialsPath: strOrNull(e.target.value) })} />",
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/panels.tsx',
    pattern:
      '<input type="text" spellCheck={false} placeholder="egdev6" value={cfg.copilot.username} onChange={(e) => set(\'copilot\', { username: e.target.value })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/panels.tsx',
    pattern:
      "<input type=\"number\" min={1} value={cfg.copilot.customAllowance ?? ''} onChange={(e) => set('copilot', { customAllowance: numOrNull(e.target.value) })} />",
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/panels.tsx',
    pattern: '<input type="text" spellCheck={false} value={cfg.minimax.baseUrl} onChange={(e) => set(\'minimax\', { baseUrl: e.target.value })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/panels.tsx',
    pattern: '<input type="text" spellCheck={false} value={cfg.nan.baseUrl} onChange={(e) => set(\'nan\', { baseUrl: e.target.value })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/panels.tsx',
    pattern: '<input type="number" min={1} max={28} value={cfg.nan.billingDay} onChange={(e) => set(\'nan\', { billingDay: Number(e.target.value) || 1 })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/panels.tsx',
    pattern: "<input type=\"text\" spellCheck={false} value={cfg.nan.usageUrl ?? ''} onChange={(e) => set('nan', { usageUrl: strOrNull(e.target.value) })} />",
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/panels.tsx',
    pattern:
      "<input type=\"text\" spellCheck={false} value={cfg.nan.usedPointer ?? ''} onChange={(e) => set('nan', { usedPointer: strOrNull(e.target.value) })} />",
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/panels.tsx',
    pattern:
      "<input type=\"text\" spellCheck={false} value={cfg.nan.limitPointer ?? ''} onChange={(e) => set('nan', { limitPointer: strOrNull(e.target.value) })} />",
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/panels.tsx',
    pattern:
      "<input type=\"text\" value={cfg.nan.usageLabel ?? ''} placeholder={t(locale, 'settings.providers.panels.nan.usageLabelPlaceholder')} onChange={(e) => set('nan', { usageLabel: strOrNull(e.target.value) })} />",
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/panels.tsx',
    pattern:
      '<input type="number" min={0} step="0.5" value={cfg.nineRouter.minSpendUsd} onChange={(e) => set(\'nineRouter\', { minSpendUsd: Math.max(0, Number(e.target.value) || 0) })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/panels.tsx',
    pattern:
      '<input type="number" min={0} step="1" value={cfg.nineRouter.monthlyBudgetUsd ?? \'\'} onChange={(e) => set(\'nineRouter\', { monthlyBudgetUsd: strOrNull(e.target.value) == null ? null : Number(e.target.value) })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/panels.tsx',
    pattern: '<input type="text" spellCheck={false} value={cfg.nineRouter.baseUrl} onChange={(e) => set(\'nineRouter\', { baseUrl: e.target.value })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/panels.tsx',
    pattern: '<button key={id} type="button" className="eg-chip" onClick={() => set(\'hiddenProviders\', revealIds(cfg.hiddenProviders, [id]))}>',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/settings/providers/panels.tsx',
    pattern:
      '<input type="number" min={0} step="any" value={cfg[k].monthlyBudgetUsd ?? \'\'} onChange={(e) => set(k, { monthlyBudgetUsd: numOrNull(e.target.value) })} />',
    issue: 'quorb#329',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#329.',
  },
  {
    file: 'src/Widget.tsx',
    pattern:
      "<button ref={peekRef} type=\"button\" className=\"peek\" aria-label={placementFailed ? `${t(locale, 'widget.retryShow')}${placementReasonText ? `: ${placementReasonText}` : ''}` : t(locale, 'widget.show')} title={placementFailed ? (placementReasonText ?? undefined) : undefined} aria-controls=\"quorb-strip\" aria-hidden={(phase === 'open' && !peekFocused) || undefined} tabIndex={phase === 'hidden' || (placementFailed && (usesPeekWindow(phase) || phase === 'preparing')) ? 0 : -1} onTransitionEnd={(e) => { if (phase === 'leaving-handle' && e.target === e.currentTarget && e.propertyName === 'opacity') finishTransition(); }} onFocus={() => setPeekFocused(true)} onBlur={() => setPeekFocused(false)} onClick={() => { setCollapsed(false); setPlacementRetry((n) => n + 1); }} >",
    issue: 'quorb#326',
    reason: 'Remove when this element is replaced by an @egdev/ui component in quorb#326.',
  },
];
