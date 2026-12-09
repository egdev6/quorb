<!-- Generated from EGDEV design system 6f389f6; regenerate: `egdev-system-md --write`. -->

## Composition guide

Start with an existing organism; otherwise use a molecule; otherwise compose molecules and atoms and propose a new organism.
Propose a new atom for anything that could be an atom or repeats across pieces. Follow docs/CATALOGACION.md: reuse → variant → compose → extract → new; record what was inspected and why earlier choices do not suffice. The agent proposes; the owner decides.
Map each template, section, organism and molecule approximation in the artboard with `data-component="Name"` (for example `data-component="WebTemplate"` and `data-component="WebSection"`). These markers do not render React.
Mark missing pieces with `data-proposal="organism:Name"` or `data-proposal="atom:Name"` and add an artboard note describing the need, reused pieces and cataloging rationale. Proposals are not approved components.
Use the catalog descriptions, source-derived Composes lists, parts and documented props/children as slots. These are static source facts, not an exhaustive runtime composition or permission to invent slots.
See Typography roles for source-derived font families and sizes; display headings and body copy have different recipes, and component overrides may differ.
- Session preview: When no existing organism or molecule fits, compose a Surface containing Badge, TerminalCard and Countdown; the walkthrough records this session preview. Surface supplies Material paint; respect each child's own treatment. (compositionRecipes[] · docs/odd/distribution/348-gentle-design-walkthrough.md · docs/MATERIAL.md · packages/ui/src/primitives/surface/types.ts)
- List row: Reuse ListItem with its Body, Leading, Content and Meta parts for an agenda row; its own Surface recipe supplies the frame. Use a surrounding Surface only when a separate group frame is needed, not as a replacement for ListItem's treatment. (compositionRecipes[] · docs/odd/distribution/348-gentle-design-walkthrough.md · packages/ui/src/molecules/list-item/types.ts · packages/ui/src/molecules/list-item/useListItem.ts)
- Media card: For a featured article link, reuse ArticleFeature and ArticleFeatureCover with PhotoFrame ratio=auto; ArticleFeature already uses the Surface raised frame. For a different passive media grouping, compose PhotoFrame and suitable content inside Surface rather than inventing a general card API. (compositionRecipes[] · packages/ui/src/molecules/article-feature/types.ts · docs/MATERIAL.md)
- Hero supplementary content: Place a registration count as sibling content beside or after Hero in the host section, for example a labelled Stat; do not put it in Hero children, which accept zero to two independent named actions, or decorative media. Stat owns its own Material treatment and the consumer formats the value. (compositionRecipes[] · packages/ui/src/organisms/hero/types.ts · packages/ui/src/atoms/stat/types.ts · packages/ui/src/organisms/web-section/types.ts)

## Header

# egdev-design-system
<!-- Generated from design-system.json. Do not edit. -->
Schema: 1.0.0 (schemaVersion)
| Package | Version | Source |
| --- | --- | --- |
| @egdev/tokens | 0.16.0 | packages[] · packages/tokens/package.json |
| @egdev/ui | 0.31.0 | packages[] · packages/ui/package.json |
Re-run: `pnpm exec egdev-system-md --write`

## Typography roles

Representative source recipes, not a computed cascade; unresolved means no token was statically identified.
| Role | Font family | Size | Line height | Weight | Tracking | Source |
| --- | --- | --- | --- | --- | --- | --- |
| Eyebrow | --font-display | --text-label-eyebrow | --text-label-eyebrow--line-height | --text-label-eyebrow--font-weight | --text-label-eyebrow--letter-spacing | typographyRoles[] · packages/ui/src/primitives/text/types.ts · packages/tokens/src/theme.css |
| Heading compact | --font-display | --text-heading-small | --text-heading-small--line-height | --text-heading-small--font-weight | --text-heading-small--letter-spacing | typographyRoles[] · packages/ui/src/primitives/text/types.ts · packages/tokens/src/theme.css |
| Heading display | --font-display | --text-title-display | --text-title-display--line-height | --text-title-display--font-weight | --text-title-display--letter-spacing | typographyRoles[] · packages/ui/src/primitives/text/types.ts · packages/tokens/src/theme.css |
| Heading hero | --font-display | --text-title-hero | --text-title-hero--line-height | --text-title-hero--font-weight | --text-title-hero--letter-spacing | typographyRoles[] · packages/ui/src/primitives/text/types.ts · packages/tokens/src/theme.css |
| Heading section | --font-display | --text-title-section | --text-title-section--line-height | --text-title-section--font-weight | --text-title-section--letter-spacing | typographyRoles[] · packages/ui/src/primitives/text/types.ts · packages/tokens/src/theme.css |
| Heading show | --font-display | --text-title-show | --text-title-show--line-height | --text-title-show--font-weight | --text-title-show--letter-spacing | typographyRoles[] · packages/ui/src/primitives/text/types.ts · packages/tokens/src/theme.css |
| Hero lede | --font-sans | --text-body-large | --text-body-large--line-height | --text-body-large--font-weight | --text-body-large--letter-spacing | typographyRoles[] · packages/ui/src/organisms/hero/types.ts · packages/tokens/src/theme.css |
| ProjectCard code | --font-mono | --text-code | --text-code--line-height | --text-code--font-weight | --text-code--letter-spacing | typographyRoles[] · packages/ui/src/molecules/project-card/types.ts · packages/tokens/src/theme.css |
| SectionHeader lede | --font-sans | --text-body-muted | --text-body-muted--line-height | --text-body-muted--font-weight | --text-body-muted--letter-spacing | typographyRoles[] · packages/ui/src/primitives/text/types.ts · packages/tokens/src/theme.css |

## Colours

| Name | Value | Group | Usage | Source |
| --- | --- | --- | --- | --- |
| --color-action-primary-bg-default | var(--color-alpha-red-12) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-action-primary-bg-hover | var(--color-alpha-red-18) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-action-primary-fg | var(--color-primitive-white) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-action-primary-solid-bg | var(--color-primitive-red-neon) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-action-primary-solid-bg-hover | var(--color-primitive-red-light) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-action-primary-solid-fg | var(--color-primitive-black) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-alpha-black-25 | rgba(0, 0, 0, 0.25) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-alpha-black-42 | rgba(0, 0, 0, 0.42) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-alpha-red-07 | rgba(255, 0, 54, 0.07) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-alpha-red-10 | rgba(255, 0, 54, 0.10) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-alpha-red-12 | rgba(255, 0, 54, 0.12) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-alpha-red-15 | rgba(255, 0, 54, 0.15) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-alpha-red-18 | rgba(255, 0, 54, 0.18) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-alpha-red-22 | rgba(255, 0, 54, 0.22) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-alpha-red-30 | rgba(255, 0, 54, 0.30) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-alpha-red-45 | rgba(255, 0, 54, 0.45) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-alpha-red-65 | rgba(255, 0, 54, 0.65) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-alpha-white-07 | rgba(255, 255, 255, 0.07) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-alpha-white-08 | rgba(255, 255, 255, 0.08) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-ambient-bg | #060103 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-ambient-glow | #b40a1e | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-ambient-line | #950e20 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-ambient-line-glow | #4d000d | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-ambient-square | #e6001a | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-ambient-square-glow | #ff2244 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-app-card | var(--color-surface-1) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-app-card-header | var(--color-surface-2) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-app-inset | var(--color-surface-0) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-app-page | var(--color-surface-0) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-bg-brand-hover | var(--color-alpha-red-18) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-bg-brand-subtle | var(--color-alpha-red-10) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-bg-canvas | var(--color-primitive-graphite-950) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-bg-deep | var(--logo-red-shade) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-bg-flood | var(--color-primitive-red-neon) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-bg-glass | var(--color-alpha-white-08) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-bg-scrim | var(--color-primitive-black) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-bg-surface | var(--color-surface-1) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-border-brand | var(--color-alpha-red-45) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-border-brand-strong | var(--color-primitive-red-dark) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-border-control | var(--color-primitive-graphite-500) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-border-default | var(--color-primitive-graphite-800) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-border-hairline | rgba(255, 255, 255, 0.08) | theme | Elevated surface | tokens[] · packages/tokens/src/theme.css |
| --color-border-hairline-strong | rgba(255, 255, 255, 0.14) | theme | Overlay | tokens[] · packages/tokens/src/theme.css |
| --color-border-subtle | var(--color-alpha-white-07) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-control-boundary | var(--color-border-control) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-control-well | var(--color-surface-0) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-fg-brand-default | var(--color-primitive-red-neon) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-fg-brand-hover | var(--color-primitive-red-light) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-fg-brand-raised | var(--color-primitive-red-neon) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-fg-default | var(--color-primitive-white) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-fg-muted | var(--color-primitive-graphite-400) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-fg-on-flood | var(--color-primitive-black) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-fg-on-status | var(--color-primitive-black) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-fg-secondary | var(--color-primitive-neutral-200) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-focus-ring | var(--color-primitive-red-neon) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-focus-ring-inverse | var(--color-primitive-white) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-link-default | var(--color-fg-brand-raised) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-link-hover | var(--color-primitive-red-200) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-on-selected | var(--color-action-primary-solid-fg) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-black | #000000 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-graphite-400 | #A1A2A8 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-graphite-500 | #7A7B81 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-graphite-750 | #2D2E33 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-graphite-800 | #2A2B30 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-graphite-850 | #232428 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-graphite-900 | #1B1C20 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-graphite-950 | #141518 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-neutral-200 | #CCCCCC | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-neutral-500 | #888888 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-neutral-600 | #6B6B6B | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-neutral-900 | #1A1A1A | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-neutral-950 | #0A0A0A | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-red-200 | #FF8FA6 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-red-250 | #FF7A93 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-red-300 | #FF6680 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-red-950 | #1F0006 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-red-dark | #CC002B | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-red-light | #FF335E | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-red-neon | #FF0036 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-primitive-white | #FFFFFF | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-state-selected | var(--color-action-primary-solid-bg) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-state-selected-surface | var(--color-surface-3) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-status-danger | var(--color-primitive-red-300) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-status-danger-bg | color-mix(in srgb, var(--color-status-danger) 12%, transparent) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-status-info | #8AB4FF | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-status-success | #2DE2C4 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-status-warning | #FFB224 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-surface-0 | var(--color-primitive-graphite-950) | theme | Well | tokens[] · packages/tokens/src/theme.css |
| --color-surface-1 | var(--color-primitive-graphite-900) | theme | Elevated surface | tokens[] · packages/tokens/src/theme.css |
| --color-surface-2 | var(--color-primitive-graphite-850) | theme | Overlay | tokens[] · packages/tokens/src/theme.css |
| --color-surface-3 | var(--color-primitive-graphite-750) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --color-surface-overlay | var(--color-surface-2) | theme | Overlay | tokens[] · packages/tokens/src/theme.css |

## Typography

| Name | Value | Group | Usage | Source |
| --- | --- | --- | --- | --- |
| --font-display | "Barlow Condensed", "Arial Narrow", sans-serif | theme |  | tokens[] · packages/tokens/src/theme.css |
| --font-mono | "JetBrains Mono", ui-monospace, monospace | theme |  | tokens[] · packages/tokens/src/theme.css |
| --font-sans | "Barlow", system-ui, sans-serif | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-body-default | 12.8px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-body-default--font-weight | 500 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-body-default--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-body-default--line-height | 1.6 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-body-large | 16px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-body-large--font-weight | 500 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-body-large--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-body-large--line-height | 1.6 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-body-muted | 16px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-body-muted--font-weight | 400 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-body-muted--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-body-muted--line-height | 1.6 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-code | 11.2px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-code--font-weight | 400 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-code--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-code--line-height | 1.6 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-countdown-md | clamp(41.6px, 4.8vw, 76.8px) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-countdown-md--font-weight | 800 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-countdown-md--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-countdown-md--line-height | 0.85 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-countdown-sm | clamp(28.8px, 3.2vw, 44.8px) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-countdown-sm--font-weight | 800 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-countdown-sm--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-countdown-sm--line-height | 0.85 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-cta-label | 12.8px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-cta-label--font-weight | 700 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-cta-label--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-cta-label--line-height | 1.2 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-hero | 44.8px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-hero--font-weight | 800 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-hero--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-hero--line-height | 1.1 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-pro | 51.2px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-pro--font-weight | 800 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-pro--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-pro--line-height | 0.95 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-show | 76.8px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-show--font-weight | 800 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-show--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-show--line-height | 0.9 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-stat | 28.8px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-stat--font-weight | 800 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-stat--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-stat--line-height | 1 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-stat-sm | 22.4px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-stat-sm--font-weight | 800 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-stat-sm--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-display-stat-sm--line-height | 1 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-heading-section | 32px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-heading-section--font-weight | 800 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-heading-section--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-heading-section--line-height | 1.2 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-heading-small | 19.2px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-heading-small--font-weight | 700 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-heading-small--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-heading-small--line-height | 1.2 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-label-default | 11.2px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-label-default--font-weight | 600 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-label-default--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-label-default--line-height | 1.2 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-label-eyebrow | 11.2px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-label-eyebrow--font-weight | 700 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-label-eyebrow--letter-spacing | 0.12em | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-label-eyebrow--line-height | 1.2 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-meta | 11.2px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-meta--font-weight | 600 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-meta--letter-spacing | 0.08em | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-meta--line-height | 1.3 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-micro | 10px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-micro--font-weight | 600 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-micro--letter-spacing | -0.08em | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-micro--line-height | 1.2 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-nav-count | 11.5px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-nav-group | 14px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-nav-group--letter-spacing | 0.14em | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-nav-group--line-height | 1 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-nav-row | 13.5px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-quote-display | clamp(38.4px, 4.96vw, 80px) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-quote-display--font-weight | 800 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-quote-display--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-quote-display--line-height | 0.86 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-quote-pull | clamp(15.2px, 1.36vw, 18.4px) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-quote-pull--font-weight | 500 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-quote-pull--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-quote-pull--line-height | 1.4 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-row-description | 13px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-row-description--font-weight | 400 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-row-description--line-height | 1.45 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-row-label | 15px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-row-label--font-weight | 500 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-row-label--line-height | 1.35 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-shadow-title-hero | 0 0 40px var(--color-alpha-red-30) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-title-display | clamp(51.2px, 7.68vw, 131.2px) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-title-display--font-weight | 800 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-title-display--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-title-display--line-height | 0.82 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-title-hero | clamp(48px, 7.2vw, 112px) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-title-hero--font-weight | 800 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-title-hero--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-title-hero--line-height | 0.86 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-title-section | clamp(32px, 4.48vw, 51.2px) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-title-section--font-weight | 800 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-title-section--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-title-section--line-height | 0.9 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-title-show | clamp(44.8px, 6.56vw, 105.6px) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-title-show--font-weight | 800 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-title-show--letter-spacing | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --text-title-show--line-height | 0.86 | theme |  | tokens[] · packages/tokens/src/theme.css |

## Spacing

| Name | Value | Group | Usage | Source |
| --- | --- | --- | --- | --- |
| --spacing-0 | var(--space-0) | inline |  | tokens[] · packages/tokens/src/theme.css |
| --spacing-1 | var(--space-1) | inline |  | tokens[] · packages/tokens/src/theme.css |
| --spacing-10 | var(--space-10) | inline |  | tokens[] · packages/tokens/src/theme.css |
| --spacing-12 | var(--space-12) | inline |  | tokens[] · packages/tokens/src/theme.css |
| --spacing-14 | var(--space-14) | inline |  | tokens[] · packages/tokens/src/theme.css |
| --spacing-16 | var(--space-16) | inline |  | tokens[] · packages/tokens/src/theme.css |
| --spacing-2 | var(--space-2) | inline |  | tokens[] · packages/tokens/src/theme.css |
| --spacing-20 | var(--space-20) | inline |  | tokens[] · packages/tokens/src/theme.css |
| --spacing-24 | var(--space-24) | inline |  | tokens[] · packages/tokens/src/theme.css |
| --spacing-3 | var(--space-3) | inline |  | tokens[] · packages/tokens/src/theme.css |
| --spacing-4 | var(--space-4) | inline |  | tokens[] · packages/tokens/src/theme.css |
| --spacing-5 | var(--space-5) | inline |  | tokens[] · packages/tokens/src/theme.css |
| --spacing-6 | var(--space-6) | inline |  | tokens[] · packages/tokens/src/theme.css |
| --spacing-7 | var(--space-7) | inline |  | tokens[] · packages/tokens/src/theme.css |
| --spacing-8 | var(--space-8) | inline |  | tokens[] · packages/tokens/src/theme.css |
| --spacing-countdown-column | clamp(11.2px, 1.76vw, 25.6px) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --spacing-countdown-unit | 1.9ch | theme |  | tokens[] · packages/tokens/src/theme.css |

## Radius

| Name | Value | Group | Usage | Source |
| --- | --- | --- | --- | --- |
| --radius-2xl | 19.2px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --radius-full | 9999px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --radius-lg | 12.8px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --radius-md | 9.6px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --radius-none | 0px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --radius-sm | 3.2px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --radius-xl | 17.6px | theme |  | tokens[] · packages/tokens/src/theme.css |

## Shadows and effects

| Name | Value | Group | Usage | Source |
| --- | --- | --- | --- | --- |
| --shadow-btn-pressed | inset 0 2px 5px rgba(0, 0, 0, 0.4) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --shadow-btn-primary | inset 0 1px 0 rgba(255, 255, 255, 0.38), inset 0 -1px 0 rgba(0, 0, 0, 0.28), 0 1px 2px rgba(0, 0, 0, 0.6), 0 8px 22px -8px rgba(255, 0, 54, 0.7) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --shadow-btn-primary-hover | inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -1px 0 rgba(0, 0, 0, 0.25), 0 1px 2px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 0, 54, 0.35), 0 10px 30px -6px rgba(255, 0, 54, 0.75) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --shadow-card | 0 0 0 1px rgba(255, 0, 54, 0.12), 0 8px 40px 0 rgba(255, 0, 54, 0.12), inset 0 0 16px 0 rgba(255, 0, 54, 0.08) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --shadow-cta-hover | 0 0 16px 4px rgba(255, 0, 54, 0.35), 0 0 45px 10px rgba(255, 0, 54, 0.15), inset 0 0 16px 0 rgba(255, 0, 54, 0.08) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --shadow-edge | inset 0 1px 0 rgba(255, 255, 255, 0.07) | theme | Elevated surface | tokens[] · packages/tokens/src/theme.css |
| --shadow-edge-strong | inset 0 1px 0 rgba(255, 255, 255, 0.13) | theme | Overlay | tokens[] · packages/tokens/src/theme.css |
| --shadow-elev-1 | 0 1px 2px rgba(0, 0, 0, 0.7), 0 4px 14px -2px rgba(0, 0, 0, 0.55) | theme | Elevated surface | tokens[] · packages/tokens/src/theme.css |
| --shadow-elev-2 | 0 2px 4px rgba(0, 0, 0, 0.7), 0 14px 36px -6px rgba(0, 0, 0, 0.75) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --shadow-elev-3 | 0 4px 10px rgba(0, 0, 0, 0.7), 0 28px 70px -10px rgba(0, 0, 0, 0.9) | theme | Overlay | tokens[] · packages/tokens/src/theme.css |
| --shadow-focus | 0 0 0 2px var(--color-bg-canvas), 0 0 0 4px var(--color-focus-ring) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --shadow-glow-active | 0 8px 30px 0 rgba(255, 0, 54, 0.30) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --shadow-glow-base | 0 4px 20px 0 rgba(255, 0, 54, 0.15) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --shadow-glow-hot | 0 0 4px 1px rgba(255, 255, 255, 0.85), 0 0 18px 4px rgba(255, 0, 54, 0.75), 0 0 60px 12px rgba(255, 0, 54, 0.35) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --shadow-glow-intense | 0 0 22px 4px rgba(255, 0, 54, 0.65), 0 0 55px 8px rgba(255, 0, 54, 0.28) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --shadow-hot | inset 0 1px 0 rgba(255, 180, 195, 0.35), inset 0 0 0 1px rgba(255, 0, 54, 0.18), 0 2px 0 0 #7A0A1C, 0 5px 0 0 #3D050E, 0 18px 40px -10px rgba(0, 0, 0, 0.85), 0 0 50px -6px rgba(255, 0, 54, 0.45) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --shadow-ring-brand | 0 0 0 3px rgba(255, 0, 54, 0.22) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --shadow-state-indicator | var(--shadow-glow-base) | root |  | tokens[] · packages/tokens/src/theme.css |
| --shadow-state-selected | var(--shadow-btn-primary) | root |  | tokens[] · packages/tokens/src/theme.css |
| --shadow-well | inset 0 1px 2px rgba(0, 0, 0, 0.55), inset 0 0 0 1px rgba(0, 0, 0, 0.28) | theme | Well | tokens[] · packages/tokens/src/theme.css |
| --gradient-btn-primary | linear-gradient(180deg, #FF2D57 0%, #FF0036 52%, #EE0031 100%) | root |  | tokens[] · packages/tokens/src/theme.css |
| --gradient-btn-primary-hover | linear-gradient(180deg, #FF4A6E 0%, #FF1A49 52%, #F00033 100%) | root |  | tokens[] · packages/tokens/src/theme.css |
| --gradient-btn-secondary | linear-gradient(180deg, rgba(255, 0, 54, 0.20) 0%, rgba(255, 0, 54, 0.08) 100%) | root |  | tokens[] · packages/tokens/src/theme.css |
| --gradient-btn-secondary-hover | linear-gradient(180deg, rgba(255, 0, 54, 0.30) 0%, rgba(255, 0, 54, 0.13) 100%) | root |  | tokens[] · packages/tokens/src/theme.css |
| --gradient-chip-active | linear-gradient(180deg, rgba(255, 0, 54, 0.24), rgba(255, 0, 54, 0.09)) | root |  | tokens[] · packages/tokens/src/theme.css |
| --gradient-glass-card | linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.015) 45%) | root |  | tokens[] · packages/tokens/src/theme.css |
| --gradient-hot | radial-gradient(120% 80% at 85% -10%, rgba(255, 0, 54, 0.26), transparent 55%), linear-gradient(180deg, rgba(255, 255, 255, 0.07), rgba(255, 255, 255, 0) 40%), #22121A | root |  | tokens[] · packages/tokens/src/theme.css |
| --gradient-post-new | linear-gradient(180deg, rgba(255, 0, 54, 0.11), rgba(255, 0, 54, 0.03) 60%) | root |  | tokens[] · packages/tokens/src/theme.css |
| --gradient-progress | linear-gradient(180deg, #FF4A6E, #FF0036 60%, #D9002D) | root |  | tokens[] · packages/tokens/src/theme.css |
| --gradient-section-show | radial-gradient(45% 55% at 22% 50%, var(--color-alpha-red-12), transparent 70%) | root |  | tokens[] · packages/tokens/src/theme.css |
| --gradient-sheen | linear-gradient(180deg, rgba(255, 255, 255, 0.045) 0%, rgba(255, 255, 255, 0) 42%) | root | Elevated surface | tokens[] · packages/tokens/src/theme.css |
| --gradient-spectrum | conic-gradient(#FF0000, #FFFF00, #00FF00, #00FFFF, #0000FF, #FF00FF, #FF0000) | root |  | tokens[] · packages/tokens/src/theme.css |
| --gradient-state-selected | var(--gradient-btn-primary) | root |  | tokens[] · packages/tokens/src/theme.css |
| --gradient-vignette | radial-gradient(ellipse 120% 90% at 50% 45%, transparent 35%, rgba(0, 0, 0, 0.55) 75%, rgba(0, 0, 0, 0.92) 100%) | root |  | tokens[] · packages/tokens/src/theme.css |
| --blur-glass | 16px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --blur-overlay | 20px | theme | Overlay | tokens[] · packages/tokens/src/theme.css |
| --ease-out | cubic-bezier(0.2, 0.8, 0.2, 1) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --ease-overshoot | cubic-bezier(0.34, 1.56, 0.64, 1) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --ease-snappy | cubic-bezier(0.4, 0, 0.2, 1) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --ease-spring | cubic-bezier(0.34, 1.56, 0.64, 1) | theme |  | tokens[] · packages/tokens/src/theme.css |
| --duration-base | 300ms | root |  | tokens[] · packages/tokens/src/theme.css |
| --duration-fast | 200ms | root |  | tokens[] · packages/tokens/src/theme.css |
| --duration-press | 90ms | root |  | tokens[] · packages/tokens/src/theme.css |
| --duration-reveal | 560ms | root |  | tokens[] · packages/tokens/src/theme.css |
| --duration-wipe | 800ms | root |  | tokens[] · packages/tokens/src/theme.css |

## Stacking layers

| Name | Value | Group | Usage | Source |
| --- | --- | --- | --- | --- |
| --z-index-base | 0 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --z-index-fixed | 200 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --z-index-modal | 400 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --z-index-popover | 500 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --z-index-raised | 10 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --z-index-skip-link | 300 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --z-index-sticky | 100 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --z-index-toast | 600 | theme |  | tokens[] · packages/tokens/src/theme.css |
| --z-index-tooltip | 700 | theme |  | tokens[] · packages/tokens/src/theme.css |

## Pulso token scope

Document selector: `:root[data-eg-register="pulso"]`. These authored declarations do not replace the default token tables.
The website host selects Pulso on the document root and paints the black canvas. Missing or unknown values retain Grafito.
Use the tinted Material ladder with light edges and two-layer elevation. Use solid wells and a solid level-2 overlay when mixing, blur or transparency is unavailable.
Keep level 1 as the solid card fallback; use the alpha fill only on approved controlled backdrops. Glow is one decorative signature, never focus or elevation. Use raised ink for small branded text on tint. See docs/MATERIAL.md.
| Scope token | Scoped declaration | Default counterpart | Source |
| --- | --- | --- | --- |
| `--color-bg-canvas` | `var(--color-primitive-black)` | `var(--color-primitive-graphite-950)` | tokenScopes[] · packages/tokens/src/theme.css |
| `--color-bg-pulso-chip` | `rgba(255, 255, 255, .04)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--color-bg-pulso-icon-button` | `rgba(255, 255, 255, .03)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--color-bg-pulso-photo-caption` | `rgba(0, 0, 0, .62)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--color-bg-pulso-search` | `rgba(255, 255, 255, .05)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--color-bg-pulso-topic` | `rgba(255, 255, 255, .03)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--color-fg-brand-raised` | `var(--color-primitive-red-250)` | `var(--color-primitive-red-neon)` | tokenScopes[] · packages/tokens/src/theme.css |
| `--color-focus-ring` | `var(--color-primitive-white)` | `var(--color-primitive-red-neon)` | tokenScopes[] · packages/tokens/src/theme.css |
| `--color-surface-0` | `#13070A` | `var(--color-primitive-graphite-950)` | tokenScopes[] · packages/tokens/src/theme.css |
| `--color-surface-1` | `#200C12` | `var(--color-primitive-graphite-900)` | tokenScopes[] · packages/tokens/src/theme.css |
| `--color-surface-2` | `#2C1119` | `var(--color-primitive-graphite-850)` | tokenScopes[] · packages/tokens/src/theme.css |
| `--color-surface-3` | `#381822` | `var(--color-primitive-graphite-750)` | tokenScopes[] · packages/tokens/src/theme.css |
| `--color-surface-pulso-card` | `color-mix(in srgb, var(--color-surface-1) 92%, transparent)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--color-surface-pulso-dock` | `rgba(10, 10, 10, .86)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--color-surface-pulso-dock-list` | `rgba(10, 10, 10, .92)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--color-surface-pulso-row` | `rgba(10, 10, 10, .6)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--color-surface-pulso-row-hover` | `rgba(26, 26, 26, .7)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--color-surface-pulso-topbar` | `rgba(10, 10, 10, .55)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--container-footer-motto` | `18ch` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--container-pulso-terminal` | `420px` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--content-max` | `1200px` | `1024px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--gap-pulso-closing-grid` | `clamp(24px, 4vw, 64px)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--gutter` | `clamp(16px, 4vw, 40px)` | `clamp(12.8px, 3.2vw, 32px)` | tokenScopes[] · packages/tokens/src/theme.css |
| `--icon-size` | `20px` | `16px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--leading-pulso-community-copy` | `1.55` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--leading-pulso-community-title` | `.9` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--mask-pulso-rail-edge` | `linear-gradient(90deg, transparent, var(--color-primitive-black) 12%, var(--color-primitive-black) 88%, transparent)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--measure-pulso-community-copy` | `44ch` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--nav-height` | `68px` | `54.4px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--number-pulso-rail-dim-strength` | `.35` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--radius-lg` | `16px` | `12.8px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--radius-md` | `12px` | `9.6px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--radius-pulso-dock-list` | `20px` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--radius-sm` | `4px` | `3.2px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--radius-xl` | `22px` | `17.6px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--saturation-pulso-topbar` | `140%` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--scale-pulso-photo-hover` | `1.01` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--shadow-focus` | `0 0 0 var(--focus-offset) var(--color-bg-canvas), 0 0 0 calc(var(--focus-offset) + var(--focus-width)) var(--color-focus-ring)` | `0 0 0 2px var(--color-bg-canvas), 0 0 0 4px var(--color-focus-ring)` | tokenScopes[] · packages/tokens/src/theme.css |
| `--shadow-pulso-dock-elevation` | `0 12px 40px 0 rgba(0, 0, 0, .55)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--shadow-pulso-dock-list` | `0 20px 50px 0 rgba(0, 0, 0, .7)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--shadow-pulso-glow` | `0 0 34px color-mix(in srgb, var(--color-primitive-red-neon) 28%, transparent)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--shadow-pulso-tip-poster` | `0 20px 50px 0 rgba(0, 0, 0, .6)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--size-pulso-dock-list-min` | `230px` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--size-pulso-dock-row-min` | `41px` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--size-pulso-rail-poster` | `clamp(180px, calc((100svh - 400px) / 1.5), 280px)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--size-pulso-rail-poster-compact` | `min(240px, 70vw)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--size-pulso-rail-poster-desktop` | `clamp(150px, calc((100svh - 560px) / 1.5), 280px)` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--space-1` | `4px` | `3.2px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--space-10` | `40px` | `32px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--space-12` | `48px` | `38.4px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--space-14` | `56px` | `44.8px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--space-16` | `64px` | `51.2px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--space-2` | `8px` | `6.4px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--space-20` | `80px` | `64px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--space-24` | `96px` | `76.8px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--space-3` | `12px` | `9.6px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--space-4` | `16px` | `12.8px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--space-5` | `20px` | `16px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--space-6` | `24px` | `19.2px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--space-7` | `28px` | `22.4px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--space-8` | `32px` | `25.6px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-body-default` | `16px` | `12.8px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-body-large` | `20px` | `16px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-body-muted` | `20px` | `16px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-code` | `14px` | `11.2px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-countdown-md` | `clamp(52px, 6vw, 96px)` | `clamp(41.6px, 4.8vw, 76.8px)` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-countdown-sm` | `clamp(36px, 4vw, 56px)` | `clamp(28.8px, 3.2vw, 44.8px)` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-cta-label` | `16px` | `12.8px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-cta-label--line-height` | `1` | `1.2` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-display-hero` | `56px` | `44.8px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-display-pro` | `64px` | `51.2px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-display-show` | `96px` | `76.8px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-display-stat` | `36px` | `28.8px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-display-stat-sm` | `28px` | `22.4px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-heading-section` | `clamp(36px, 3.6vw, 56px)` | `32px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-heading-small` | `24px` | `19.2px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-label-default` | `14px` | `11.2px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-label-eyebrow` | `14px` | `11.2px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-label-eyebrow--line-height` | `1.55` | `1.2` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-meta` | `14px` | `11.2px` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-pulso-dock-name` | `19px` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-pulso-dock-name--line-height` | `22px` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-pulso-dock-number` | `18px` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-pulso-dock-number--letter-spacing` | `.06em` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-pulso-nav-link` | `15px` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-pulso-nav-link--font-weight` | `600` | No default | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-quote-display` | `clamp(48px, 6.2vw, 100px)` | `clamp(38.4px, 4.96vw, 80px)` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-quote-pull` | `clamp(19px, 1.7vw, 23px)` | `clamp(15.2px, 1.36vw, 18.4px)` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-title-display` | `clamp(64px, 9.6vw, 164px)` | `clamp(51.2px, 7.68vw, 131.2px)` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-title-hero` | `clamp(60px, 9vw, 140px)` | `clamp(48px, 7.2vw, 112px)` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-title-section` | `clamp(40px, 5.6vw, 64px)` | `clamp(32px, 4.48vw, 51.2px)` | tokenScopes[] · packages/tokens/src/theme.css |
| `--text-title-show` | `clamp(56px, 8.2vw, 132px)` | `clamp(44.8px, 6.56vw, 105.6px)` | tokenScopes[] · packages/tokens/src/theme.css |

## Material rules

- Elevated surface: Tonal raised surface with sheen, edge light and two-layer elevation. --color-surface-1: var(--color-primitive-graphite-900), --gradient-sheen: linear-gradient(180deg, rgba(255, 255, 255, 0.045) 0%, rgba(255, 255, 255, 0) 42%), --color-border-hairline: rgba(255, 255, 255, 0.08), --shadow-edge: inset 0 1px 0 rgba(255, 255, 255, 0.07), --shadow-elev-1: 0 1px 2px rgba(0, 0, 0, 0.7), 0 4px 14px -2px rgba(0, 0, 0, 0.55) (materialRecipes[] · docs/MATERIAL.md; tokens[] · packages/tokens/src/theme.css)
- Overlay: Translucent floating surface with solid reduced-transparency fallback. --color-surface-overlay: var(--color-surface-2), --blur-overlay: 20px, --color-border-hairline-strong: rgba(255, 255, 255, 0.14), --shadow-edge-strong: inset 0 1px 0 rgba(255, 255, 255, 0.13), --shadow-elev-3: 0 4px 10px rgba(0, 0, 0, 0.7), 0 28px 70px -10px rgba(0, 0, 0, 0.9), --color-surface-2: var(--color-primitive-graphite-850) (materialRecipes[] · docs/MATERIAL.md; tokens[] · packages/tokens/src/theme.css)
- Well: Recessed fill. --color-surface-0: var(--color-primitive-graphite-950), --shadow-well: inset 0 1px 2px rgba(0, 0, 0, 0.55), inset 0 0 0 1px rgba(0, 0, 0, 0.28) (materialRecipes[] · docs/MATERIAL.md; tokens[] · packages/tokens/src/theme.css)

## Components

### AppShell
catalog[] · docs/catalog.json · @egdev/ui · template · —
- AppShell (components[] · packages/ui/src/templates/app-shell/types.ts): Responsive application region layout: it docks the supplied navigation organisms, renders the view's single main landmark and owns the built-in skip link.
  - Catalog composition / slots: Sidebar, TabBar (catalog[] · docs/catalog.json)
  - Composes: Button (packages/ui/src/templates/app-shell/AppShell.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - appShellBodyVariants base: flex →
    - appShellBodyVariants base: flex-1 →
    - appShellBottomVariants base: sticky →
    - appShellBottomVariants base: bottom-0 →
    - appShellMainVariants base: min-w-0 →
    - appShellMainVariants base: flex-1 →
    - appShellRootVariants base: flex →
    - appShellRootVariants base: min-h-dvh →
    - appShellRootVariants base: w-full →
    - appShellRootVariants base: flex-col →
    - appShellRootVariants base: bg-bg-canvas → --color-bg-canvas
    - appShellRootVariants base: font-sans → --font-sans
    - appShellSideVariants base: sticky →
    - appShellSideVariants base: top-0 →
    - appShellSideVariants base: h-dvh →
    - appShellSkipLinkVariants base: m-2 → --spacing-2
    - appShellSkipRowVariants arrangement=switching: hidden →
    - Layout source: `cn(appShellVariants.skipLink())` · packages/ui/src/templates/app-shell/useAppShell.ts
    - Layout packages/ui/src/templates/app-shell/useAppShell.ts: appShellVariants.skipLink() → unresolved
    - Layout source: `cn(appShellVariants.root(), className)` · packages/ui/src/templates/app-shell/useAppShell.ts
    - Layout packages/ui/src/templates/app-shell/useAppShell.ts: appShellVariants.root() → unresolved
    - Layout packages/ui/src/templates/app-shell/useAppShell.ts: className → unresolved
    - Layout source: `cn(appShellVariants.skip({ arrangement }))` · packages/ui/src/templates/app-shell/useAppShell.ts
    - Layout packages/ui/src/templates/app-shell/useAppShell.ts: appShellVariants.skip({ arrangement }) → unresolved
    - Layout source: `cn(appShellVariants.body())` · packages/ui/src/templates/app-shell/useAppShell.ts
    - Layout packages/ui/src/templates/app-shell/useAppShell.ts: appShellVariants.body() → unresolved
    - Layout source: `cn(appShellVariants.side({ arrangement }))` · packages/ui/src/templates/app-shell/useAppShell.ts
    - Layout packages/ui/src/templates/app-shell/useAppShell.ts: appShellVariants.side({ arrangement }) → unresolved
    - Layout source: `cn(appShellVariants.main())` · packages/ui/src/templates/app-shell/useAppShell.ts
    - Layout packages/ui/src/templates/app-shell/useAppShell.ts: appShellVariants.main() → unresolved
    - Layout source: `cn(appShellVariants.bottom({ arrangement }))` · packages/ui/src/templates/app-shell/useAppShell.ts
    - Layout packages/ui/src/templates/app-shell/useAppShell.ts: appShellVariants.bottom({ arrangement }) → unresolved
    - Layout source: `{s.showSkipRow && ( <div className={s.skipRowClass}> <Button variant='secondary' asChild={true} className={s.skipLinkClass}> <a href={s.skipHref} onClick={s.onSkipClick}> {s.skipLabel} </a> </Button> </div> )}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout source: `className={s.skipRowClass}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout packages/ui/src/templates/app-shell/AppShell.tsx: s.skipRowClass → unresolved
    - Layout source: `className={s.skipLinkClass}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout packages/ui/src/templates/app-shell/AppShell.tsx: s.skipLinkClass → unresolved
    - Layout source: `{s.skipLabel}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout source: `className={s.bodyClass}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout packages/ui/src/templates/app-shell/AppShell.tsx: s.bodyClass → unresolved
    - Layout source: `{s.sideNavigation != null && <div className={s.sideClass}>{s.sideNavigation}</div>}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout source: `className={s.sideClass}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout packages/ui/src/templates/app-shell/AppShell.tsx: s.sideClass → unresolved
    - Layout source: `{s.sideNavigation}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout source: `className={s.mainClass}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout packages/ui/src/templates/app-shell/AppShell.tsx: s.mainClass → unresolved
    - Layout source: `{s.children}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout source: `{s.bottomNavigation != null && <div className={s.bottomClass}>{s.bottomNavigation}</div>}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout source: `className={s.bottomClass}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout packages/ui/src/templates/app-shell/AppShell.tsx: s.bottomClass → unresolved
    - Layout source: `{s.bottomNavigation}` · packages/ui/src/templates/app-shell/AppShell.tsx
  - bottomNavigation: ReactNode; Docked bottom navigation region. For narrow windows, compose a TabBar with native link entries to the corresponding destinations; do not make NavList horizontal. Shown below the 56rem viewport threshold when sideNavigation is also supplied, and at every width when it is the only navigation. (components[] · packages/ui/src/templates/app-shell/types.ts)
  - children: ReactNode; Content of the view's single main landmark, without page padding or max-width. It must not contain another main landmark. (components[] · packages/ui/src/templates/app-shell/types.ts)
  - messages: AppShellMessages; Localizable built-in text. Omitted entries fall back to the documented English default. (components[] · packages/ui/src/templates/app-shell/types.ts)
  - sideNavigation: ReactNode; Docked side navigation region, such as a collapsible Sidebar containing a NavList. The region owns width, Material and navigation behavior. The shell owns docking, full-height placement and responsive visibility. (components[] · packages/ui/src/templates/app-shell/types.ts)
### SectionShell
catalog[] · docs/catalog.json · @egdev/ui · template · —
- SectionShell (components[] · packages/ui/src/templates/section-shell/types.ts): Passive named section frame for host-supplied content.
  - Catalog composition / slots: Host-supplied children; host-composed group fades (catalog[] · docs/catalog.json)
  - Composes: No public JSX composition statically extracted.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - sectionShellVariants base: box-border →
    - sectionShellVariants base: relative →
    - sectionShellVariants base: isolate →
    - sectionShellVariants base: flex →
    - sectionShellVariants base: flex-col →
    - sectionShellVariants base: justify-center →
    - sectionShellVariants base: pb-8 → --spacing-8
    - sectionShellVariants base: shadow-none → unresolved
    - sectionShellVariants height=viewport: min-h-[var(--section-min-height)] → --section-min-height
    - sectionShellVariants height=viewport: pt-[calc(var(--nav-height)+var(--space-8))] → --nav-height, --space-8
    - sectionShellVariants height=content: min-h-0 →
    - sectionShellVariants height=content: pt-8 → --spacing-8
    - sectionShellVariants register=pro: bg-transparent →
    - sectionShellVariants register=pro: bg-none →
    - sectionShellVariants register=show: bg-transparent →
    - sectionShellVariants register=show: bg-[image:var(--gradient-section-show)] → --gradient-section-show
    - sectionShellVariants register=flood: bg-bg-flood → --color-bg-flood
    - sectionShellVariants register=flood: bg-none →
    - sectionShellVariants register=deep: bg-bg-deep → --color-bg-deep
    - sectionShellVariants register=deep: bg-none →
    - sectionShellVariants register=grafito: bg-surface-0/50 → --color-surface-0
    - sectionShellVariants register=grafito: bg-none →
    - sectionShellVariants register=grafito: [@media(prefers-reduced-transparency:reduce)]:bg-surface-0 → --color-surface-0
    - sectionShellVariants wrap=false: [&>*]:w-auto →
    - sectionShellWrapVariants base: box-border →
    - sectionShellWrapVariants base: w-full →
    - sectionShellWrapVariants base: max-w-[var(--content-max)] → --content-max
    - sectionShellWrapVariants base: mx-auto →
    - sectionShellWrapVariants base: px-[var(--gutter)] → --gutter
    - Layout source: `cn(sectionShellVariants({ height: sizing, register, wrap }), className)` · packages/ui/src/templates/section-shell/useSectionShell.ts
    - Layout packages/ui/src/templates/section-shell/useSectionShell.ts: sectionShellVariants({ height: sizing, register, wrap }) → unresolved
    - Layout packages/ui/src/templates/section-shell/useSectionShell.ts: className → unresolved
    - Layout source: `cn(sectionShellWrapVariants())` · packages/ui/src/templates/section-shell/useSectionShell.ts
    - Layout packages/ui/src/templates/section-shell/useSectionShell.ts: sectionShellWrapVariants() → unresolved
    - Layout source: `{s.wrap ? <div className={s.wrapClass}>{s.children}</div> : s.children}` · packages/ui/src/templates/section-shell/SectionShell.tsx
    - Layout source: `className={s.wrapClass}` · packages/ui/src/templates/section-shell/SectionShell.tsx
    - Layout packages/ui/src/templates/section-shell/SectionShell.tsx: s.wrapClass → unresolved
    - Layout source: `{s.children}` · packages/ui/src/templates/section-shell/SectionShell.tsx
  - children: ReactNode; Host-supplied content in reading order. (components[] · packages/ui/src/templates/section-shell/types.ts)
  - height: enum (content, viewport); Select the viewport minimum with its nav reserve, or fit the content with ordinary section padding. Unrecognized runtime values use the viewport layout. (components[] · packages/ui/src/templates/section-shell/types.ts)
  - register: enum (deep, flood, grafito, pro, show); Coordinated visual register for this section. (components[] · packages/ui/src/templates/section-shell/types.ts)
  - wrap: boolean; Supply a centered content wrapper with page gutters; disable for self-wrapped content. (components[] · packages/ui/src/templates/section-shell/types.ts)
### WebTemplate
catalog[] · docs/catalog.json · @egdev/ui · template · —
- WebTemplate (components[] · packages/ui/src/templates/web-template/types.ts): Structural page frame with a single main landmark and skip link.
  - Catalog composition / slots: Consumer-supplied TopBar, content and Footer (catalog[] · docs/catalog.json)
  - Composes: Button (packages/ui/src/templates/web-template/WebTemplate.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - webTemplateSkipVariants base: focus-within:relative →
    - webTemplateTopBarVariants base: min-h-[var(--nav-height)] → --nav-height
    - Layout source: `cn(webTemplateVariants(), className)` · packages/ui/src/templates/web-template/useWebTemplate.ts
    - Layout packages/ui/src/templates/web-template/useWebTemplate.ts: webTemplateVariants() → unresolved
    - Layout packages/ui/src/templates/web-template/useWebTemplate.ts: className → unresolved
    - Layout source: `cn(appShellVariants.skip(), webTemplateSkipVariants())` · packages/ui/src/templates/web-template/useWebTemplate.ts
    - Layout packages/ui/src/templates/web-template/useWebTemplate.ts: appShellVariants.skip() → unresolved
    - Layout packages/ui/src/templates/web-template/useWebTemplate.ts: webTemplateSkipVariants() → unresolved
    - Layout source: `cn(appShellVariants.skipLink())` · packages/ui/src/templates/web-template/useWebTemplate.ts
    - Layout packages/ui/src/templates/web-template/useWebTemplate.ts: appShellVariants.skipLink() → unresolved
    - Layout source: `cn(webTemplateTopBarVariants())` · packages/ui/src/templates/web-template/useWebTemplate.ts
    - Layout packages/ui/src/templates/web-template/useWebTemplate.ts: webTemplateTopBarVariants() → unresolved
    - Layout source: `className={page.skipClass}` · packages/ui/src/templates/web-template/WebTemplate.tsx
    - Layout packages/ui/src/templates/web-template/WebTemplate.tsx: page.skipClass → unresolved
    - Layout source: `className={page.skipLinkClass}` · packages/ui/src/templates/web-template/WebTemplate.tsx
    - Layout packages/ui/src/templates/web-template/WebTemplate.tsx: page.skipLinkClass → unresolved
    - Layout source: `{page.skipLabel}` · packages/ui/src/templates/web-template/WebTemplate.tsx
    - Layout source: `{page.topBar != null && <div className={page.topBarClass}>{page.topBar}</div>}` · packages/ui/src/templates/web-template/WebTemplate.tsx
    - Layout source: `className={page.topBarClass}` · packages/ui/src/templates/web-template/WebTemplate.tsx
    - Layout packages/ui/src/templates/web-template/WebTemplate.tsx: page.topBarClass → unresolved
    - Layout source: `{page.topBar}` · packages/ui/src/templates/web-template/WebTemplate.tsx
    - Layout source: `{page.content}` · packages/ui/src/templates/web-template/WebTemplate.tsx
    - Layout source: `{page.footer}` · packages/ui/src/templates/web-template/WebTemplate.tsx
  - content: ReactNode; Content of the owned main landmark, without another main. (components[] · packages/ui/src/templates/web-template/types.ts)
  - footer: ReactNode; Consumer footer rendered without another wrapper. (components[] · packages/ui/src/templates/web-template/types.ts)
  - messages: AppShellMessages; Localized skip link text; omitted entries use Skip to content. (components[] · packages/ui/src/templates/web-template/types.ts)
  - topBar: ReactNode; Consumer page header; nullish values omit the host. Outside Pulso, the host reserves `--nav-height`. With `data-eg-register="pulso"` on the document root, the host reserves no clearance. The first content after a fixed TopBar must provide its own clearance in Pulso, for example with `<SectionShell height="viewport">`. (components[] · packages/ui/src/templates/web-template/types.ts)
### BlogGrid
catalog[] · docs/catalog.json · @egdev/ui · organism · — (native list)
- BlogGrid (components[] · packages/ui/src/organisms/blog-grid/types.ts): Passive feature and editorial list layout; the host owns its section heading.
  - Catalog composition / slots: Consumer ArticleFeature, editorial ListItem and Link (catalog[] · docs/catalog.json)
  - Composes: No public JSX composition statically extracted.
  - BlogGridArchive: Wrap the independent archive link. Children: Archive slot: supply one independent named link. The standalone archive link. (components[].parts · packages/ui/src/organisms/blog-grid/BlogGrid.tsx)
  - BlogGridFeature: Wrap one ArticleFeature whole-card link. Children: Feature slot: supply one whole-card ArticleFeature link. The consumer's featured article element. (components[].parts · packages/ui/src/organisms/blog-grid/BlogGrid.tsx)
  - BlogGridRow: Wrap one editorial anchor in a native list item. Children: Row slot: supply one editorial ListItem slotted onto an anchor. One editorial ListItem rendered as an anchor. (components[].parts · packages/ui/src/organisms/blog-grid/BlogGrid.tsx)
  - BlogGridRows: Render a semantic list only when rows are present. Children: List slot: supply zero or more keyed BlogGridRow parts. Editorial rows in reading order; an empty collection omits the list. (components[].parts · packages/ui/src/organisms/blog-grid/BlogGrid.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - blogGridVariants base: gap-x-5 → --spacing-5
    - blogGridVariants base: gap-y-0 → --spacing-0
    - blogGridVariants base: [@media(width<=1080px)]:gap-y-5 → --spacing-5
  - children: ReactNode; One feature and rows part, followed by an optional archive part. (components[] · packages/ui/src/organisms/blog-grid/types.ts)
### CalendarGrid
catalog[] · docs/catalog.json · @egdev/ui · organism · — (Move menu, no drag dependency)
- CalendarGrid (components[] · packages/ui/src/organisms/calendar-grid/types.ts): Named planning region of ordered days.
  - Catalog composition / slots: ListItem, Menu, IconButton, Icon, VisuallyHidden (catalog[] · docs/catalog.json)
  - Composes: Icon (packages/ui/src/organisms/calendar-grid/CalendarGrid.tsx), IconButton (packages/ui/src/organisms/calendar-grid/CalendarGrid.tsx), ListItem (packages/ui/src/organisms/calendar-grid/CalendarGrid.tsx), ListItemActions (packages/ui/src/organisms/calendar-grid/CalendarGrid.tsx), ListItemBody (packages/ui/src/organisms/calendar-grid/CalendarGrid.tsx), ListItemContent (packages/ui/src/organisms/calendar-grid/CalendarGrid.tsx), ListItemFooter (packages/ui/src/organisms/calendar-grid/CalendarGrid.tsx), ListItemMeta (packages/ui/src/organisms/calendar-grid/CalendarGrid.tsx), Menu (packages/ui/src/organisms/calendar-grid/CalendarGrid.tsx), VisuallyHidden (packages/ui/src/organisms/calendar-grid/CalendarGrid.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - calendarGridAddVariants base: rounded-md → --radius-md
    - calendarGridAddVariants base: focus-visible:shadow-focus → --shadow-focus
    - calendarGridAddVariants base: forced-colors:focus-visible:outline-solid →
    - calendarGridAddVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - calendarGridAddVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - calendarGridAddVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - calendarGridDayNumberVariants base: font-display → --font-display
    - calendarGridDayNumberVariants base: text-heading-small → --text-heading-small
    - calendarGridDayVariants base: gap-2 → --spacing-2
    - calendarGridDayVariants base: p-2 → --spacing-2
    - calendarGridDayVariants base: rounded-lg → --radius-lg
    - calendarGridEntryListVariants base: p-0 → --spacing-0
    - calendarGridEntryListVariants base: gap-2 → --spacing-2
    - calendarGridHeaderRowVariants base: gap-2 → --spacing-2
    - calendarGridHeaderVariants base: gap-2 → --spacing-2
    - calendarGridHeaderVariants base: pt-1 → --spacing-1
    - calendarGridHeaderVariants base: px-0.5 → --spacing
    - calendarGridHeaderVariants base: pb-2 → --spacing-2
    - calendarGridLinkVariants base: rounded-sm → --radius-sm
    - calendarGridLinkVariants base: focus-visible:shadow-focus → --shadow-focus
    - calendarGridLinkVariants base: forced-colors:focus-visible:outline-solid →
    - calendarGridLinkVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - calendarGridLinkVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - calendarGridLinkVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - calendarGridListVariants base: p-0 → --spacing-0
    - calendarGridListVariants base: gap-2 → --spacing-2
    - calendarGridMetaVariants base: text-label-default → --text-label-default
    - calendarGridTodayVariants base: font-display → --font-display
    - calendarGridTodayVariants base: text-meta → --text-meta
    - calendarGridVariants base: font-sans → --font-sans
    - calendarGridWeekdayVariants base: font-display → --font-display
    - calendarGridWeekdayVariants base: text-meta → --text-meta
  - items: CalendarGridDay[]; Ordered days, 1-7, rendered as equal columns or stacked lanes. (components[] · packages/ui/src/organisms/calendar-grid/types.ts)
  - label: string; Accessible name of the planning region, such as Week of October 5. (components[] · packages/ui/src/organisms/calendar-grid/types.ts)
  - level: enum (2, 3, 4, 5, 6); Rank of the day headings. (components[] · packages/ui/src/organisms/calendar-grid/types.ts)
  - messages: CalendarGridMessages; Localizable built-in text and formatters. (components[] · packages/ui/src/organisms/calendar-grid/types.ts)
  - onAdd: ((date: string) => void); Add request for a day's ISO date; supplying it renders the add controls. (components[] · packages/ui/src/organisms/calendar-grid/types.ts)
  - onMove: ((entry: CalendarGridEntry, date: string) => void); Move request for an entry to another date; supplying it renders the move menus. (components[] · packages/ui/src/organisms/calendar-grid/types.ts)
  - onNavigate: ((entry: CalendarGridEntry, event: MouseEvent<HTMLAnchorElement, MouseEvent>) => void); Entry link activation; preventDefault lets a router handle the navigation. (components[] · packages/ui/src/organisms/calendar-grid/types.ts)
### ChapterBreak
catalog[] · docs/catalog.json · @egdev/ui · organism · —
- ChapterBreak (components[] · packages/ui/src/organisms/chapter-break/types.ts): A passive interlude inside a consumer-named section.
  - Catalog composition / slots: Heading, Text; host SectionShell and consumer media (catalog[] · docs/catalog.json)
  - Composes: Heading (packages/ui/src/organisms/chapter-break/ChapterBreak.tsx), Text (packages/ui/src/organisms/chapter-break/ChapterBreak.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - chapterBreakGridVariants base: gap-10 → --spacing-10
    - chapterBreakGridVariants media=true: [@media(width<=860px)]:gap-2 → --spacing-2
    - chapterBreakLedeVariants base: font-sans → --font-sans
    - chapterBreakLedeVariants base: text-body-large → --text-body-large
    - chapterBreakVariants base: font-sans → --font-sans
  - accent: string; Optional trailing highlighted heading text. (components[] · packages/ui/src/organisms/chapter-break/types.ts)
  - eyebrow: string; Optional chapter context. (components[] · packages/ui/src/organisms/chapter-break/types.ts)
  - id: string; Unique heading ID supplied by the host for its section label. (components[] · packages/ui/src/organisms/chapter-break/types.ts)
  - lede: string; Optional introductory paragraph. (components[] · packages/ui/src/organisms/chapter-break/types.ts)
  - level: enum (1, 2, 3, 4, 5, 6); Host-selected heading rank. (components[] · packages/ui/src/organisms/chapter-break/types.ts)
  - media: ReactNode; Decorative, non-focusable media, never the sole source of meaning. (components[] · packages/ui/src/organisms/chapter-break/types.ts)
  - title: string; Main heading text; include trailing whitespace when the accent needs a separator. (components[] · packages/ui/src/organisms/chapter-break/types.ts)
  - titleVariant: enum (hero, show); Display recipe of the scene's own heading: `hero` (default) or the smaller `show` step, so a long title can fit its column. Independent of `level`; the accent glows only with `hero`. (components[] · packages/ui/src/organisms/chapter-break/types.ts)
### Closing
catalog[] · docs/catalog.json · @egdev/ui · organism · —
- Closing (components[] · packages/ui/src/organisms/closing/types.ts): A passive concluding scene inside a consumer-named section.
  - Catalog composition / slots: Heading, Text; consumer Button, Link and SectionShell (catalog[] · docs/catalog.json)
  - Composes: Heading (packages/ui/src/organisms/closing/Closing.tsx), Text (packages/ui/src/organisms/closing/Closing.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - closingActionsVariants base: gap-3 → --spacing-3
    - closingGridVariants base: gap-10 → --spacing-10
    - closingGridVariants media=true: [@media(width<=860px)]:gap-2 → --spacing-2
    - closingGridVariants media=true: [@media(width>860px)]:[:root[data-eg-register=pulso]_&]:gap-(--gap-pulso-closing-grid) → unresolved
    - closingHeadingVariants titleVariant=show: [:root[data-eg-register=pulso]_&>.eg-heading]:[font-size:min(var(--text-title-show),var(--text-display-show))] → --text-title-show, --text-display-show
    - closingLedeVariants base: font-sans → --font-sans
    - closingLedeVariants base: text-body-large → --text-body-large
    - closingVariants base: font-sans → --font-sans
  - accent: string; Optional trailing highlighted heading text. (components[] · packages/ui/src/organisms/closing/types.ts)
  - children: ReactNode; One to three independent, named CTA controls, wrapped in the order supplied. In Pulso, pass iconPosition='start' on supplied Buttons with decorative icons. Consumers own targets and accessibility. (components[] · packages/ui/src/organisms/closing/types.ts)
  - eyebrow: string; Optional context above the heading. (components[] · packages/ui/src/organisms/closing/types.ts)
  - id: string; Native heading ID, supplied uniquely by the host for its section label. (components[] · packages/ui/src/organisms/closing/types.ts)
  - lede: string; Optional introductory paragraph. (components[] · packages/ui/src/organisms/closing/types.ts)
  - level: enum (1, 2, 3, 4, 5, 6); Heading rank chosen by the host. (components[] · packages/ui/src/organisms/closing/types.ts)
  - media: ReactNode; Optional decorative, non-focusable media; never interactive or the sole source of meaning. (components[] · packages/ui/src/organisms/closing/types.ts)
  - title: string; Main heading text. Supply trailing whitespace when the accent needs a separator. (components[] · packages/ui/src/organisms/closing/types.ts)
  - titleVariant: enum (hero, show); Display recipe of the scene's own heading: `hero` (default) or the smaller `show` step, so a long title can fit its column. Under the Pulso document register, Closing caps `show` at the display-show step. Independent of `level`; the accent glows only with `hero`. (components[] · packages/ui/src/organisms/closing/types.ts)
### Footer
catalog[] · docs/catalog.json · @egdev/ui · organism · — (native footer and navigation)
- Footer (components[] · packages/ui/src/organisms/footer/types.ts): Passive site footer; the host owns its placement and, unless the Grafito register is selected, its background.
  - Catalog composition / slots: Link; consumer Logo and SocialLinks (catalog[] · docs/catalog.json)
  - Composes: Link (packages/ui/src/organisms/footer/Footer.tsx)
  - FooterBrand: Consumer-owned brand and optional tagline. Children: Brand identity and optional tagline. Named brand element and optional descriptive copy, without nested anchors. The consumer owns link contrast and target size (44px recommended); Footer sizes its own navigation links to 44px. (components[].parts · packages/ui/src/organisms/footer/Footer.tsx)
  - FooterLegal: Consumer legal and credit row. Children: Consumer legal and credit content in reading order. Legal text and optional links supplied by the host. The consumer owns link contrast and target size (44px recommended); Footer sizes its own navigation links to 44px. (components[].parts · packages/ui/src/organisms/footer/Footer.tsx)
  - FooterMotto: Non-interactive motto stage. Children: Motto stage containing one non-interactive consumer Text element. One non-interactive Text element, including any consumer-owned accent. In a Pulso document, a direct Text child gets a short measure bounded by the stage width. Use variant="section" for the Pulso display step. (components[].parts · packages/ui/src/organisms/footer/Footer.tsx)
  - FooterNavigation: Named section navigation with the Footer-local link target exception. Children: Section navigation with a visible heading and ordered destinations. (components[].parts · packages/ui/src/organisms/footer/Footer.tsx)
  - FooterSocial: Social heading and separately named list supplied by the consumer. Children: Consumer social heading and named SocialLinks list. Consumer heading and configured SocialLinks; use a list label and caption={null}. The consumer owns link contrast and target size (44px recommended); Footer sizes its own navigation links to 44px. (components[].parts · packages/ui/src/organisms/footer/Footer.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - footerGridVariants base: gap-x-10 → --spacing-10
    - footerGridVariants base: gap-y-8 → --spacing-8
    - footerGridVariants base: pt-10 → --spacing-10
    - footerVariants base: p-0 → --spacing-0
    - footerVariants base: pb-8 → --spacing-8
    - footerVariants base: font-sans → --font-sans
    - footerWrapVariants base: px-[var(--gutter)] → --gutter
  - children: ReactNode; Optional named parts, each at most once in the documented order. (components[] · packages/ui/src/organisms/footer/types.ts)
  - register: enum (grafito, none); Material register of the footer root. none paints no background and the host owns it; grafito paints the Grafito reading wash and keeps the footer in normal flow at its natural height. (components[] · packages/ui/src/organisms/footer/types.ts)
  - wrap: boolean; Supply a centered content wrapper with the page gutters and content max-width around the motto, grid and legal parts; the root hairlines and bottom padding stay full width. Leave off when the host already constrains the footer. (components[] · packages/ui/src/organisms/footer/types.ts)
### Hero
catalog[] · docs/catalog.json · @egdev/ui · organism · —
- Hero (components[] · packages/ui/src/organisms/hero/types.ts): Introductory scene; the host supplies section semantics and decorative media.
  - Catalog composition / slots: Heading, Text, Button, SocialLinks; host SectionShell; consumer media (catalog[] · docs/catalog.json)
  - Composes: Heading (packages/ui/src/organisms/hero/Hero.tsx), Text (packages/ui/src/organisms/hero/Hero.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - heroActionsVariants base: gap-3 → --spacing-3
    - heroHeadingVariants titleVariant=show: [:root[data-eg-register=pulso]_&>.eg-heading]:[font-size:min(var(--text-title-show),var(--text-display-show))] → --text-title-show, --text-display-show
    - heroLedeVariants base: font-sans → --font-sans
    - heroLedeVariants base: text-body-large → --text-body-large
    - heroVariants base: px-0 → --spacing-0
    - heroVariants base: gap-8 → --spacing-8
    - heroVariants base: font-sans → --font-sans
    - heroVariants media=true: [@media(width<=860px)]:gap-4 → --spacing-4
  - accent: string; Optional trailing heading accent. (components[] · packages/ui/src/organisms/hero/types.ts)
  - children: ReactNode; Zero to two independent named actions; at most one primary. (components[] · packages/ui/src/organisms/hero/types.ts)
  - eyebrow: string; Optional context above the heading. (components[] · packages/ui/src/organisms/hero/types.ts)
  - id: string; Unique heading ID for the host section's aria-labelledby. (components[] · packages/ui/src/organisms/hero/types.ts)
  - lede: string; Optional introductory paragraph. (components[] · packages/ui/src/organisms/hero/types.ts)
  - level: enum (1, 2, 3, 4, 5, 6); Heading rank selected by the host. (components[] · packages/ui/src/organisms/hero/types.ts)
  - media: ReactNode; Decorative nonfocusable media, never the sole source of meaning. (components[] · packages/ui/src/organisms/hero/types.ts)
  - social: ReactNode; Consumer-named social profile links. (components[] · packages/ui/src/organisms/hero/types.ts)
  - title: string; Main heading text. Supply trailing whitespace before an accent when needed. (components[] · packages/ui/src/organisms/hero/types.ts)
  - titleVariant: enum (hero, show); Display recipe of the scene's own heading: `hero` (default) or the smaller `show` step, so a long title can fit its column. Under the Pulso document register, Hero caps `show` at the display-show step. Independent of `level`; the accent glows only with `hero`. (components[] · packages/ui/src/organisms/hero/types.ts)
### LabStage
catalog[] · docs/catalog.json · @egdev/ui · organism · —
- LabStage (components[] · packages/ui/src/organisms/lab-stage/types.ts): A passive experiment scene inside a consumer-named section.
  - Catalog composition / slots: Heading, Text; host SectionShell; consumer Surface, Badge, Link and media (catalog[] · docs/catalog.json)
  - Composes: Heading (packages/ui/src/organisms/lab-stage/LabStage.tsx), Text (packages/ui/src/organisms/lab-stage/LabStage.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - labStageGridVariants base: gap-10 → --spacing-10
    - labStageGridVariants media=true: [@media(width<=860px)]:gap-2 → --spacing-2
    - labStageLedeVariants base: font-sans → --font-sans
    - labStageLedeVariants base: text-body-large → --text-body-large
    - labStageVariants base: font-sans → --font-sans
  - accent: string; Optional trailing highlighted heading text. (components[] · packages/ui/src/organisms/lab-stage/types.ts)
  - children: ReactNode; Consumer-owned experiment content and semantics. (components[] · packages/ui/src/organisms/lab-stage/types.ts)
  - eyebrow: string; Optional context above the heading. (components[] · packages/ui/src/organisms/lab-stage/types.ts)
  - id: string; Native heading ID, uniquely supplied by the host. (components[] · packages/ui/src/organisms/lab-stage/types.ts)
  - lede: string; Optional introductory paragraph. (components[] · packages/ui/src/organisms/lab-stage/types.ts)
  - level: enum (1, 2, 3, 4, 5, 6); Heading rank selected by the host. (components[] · packages/ui/src/organisms/lab-stage/types.ts)
  - media: ReactNode; Decorative, non-focusable media, never interactive or the sole source of meaning. (components[] · packages/ui/src/organisms/lab-stage/types.ts)
  - title: string; Main heading text; supply trailing whitespace before an accent when needed. (components[] · packages/ui/src/organisms/lab-stage/types.ts)
  - titleVariant: enum (hero, show); Display recipe of the scene's own heading: `hero` (default) or the smaller `show` step, so a long title can fit its column. Independent of `level`; the accent glows only with `hero`. (components[] · packages/ui/src/organisms/lab-stage/types.ts)
### NotesBoard
catalog[] · docs/catalog.json · @egdev/ui · organism · — (native ordered list)
- NotesBoard (components[] · packages/ui/src/organisms/notes-board/types.ts): Passive editorial board; the host supplies the side and ordered list.
  - Catalog composition / slots: Consumer SectionHeader, named static Chip list and editorial ListItem rows (catalog[] · docs/catalog.json)
  - Composes: No public JSX composition statically extracted.
  - NotesBoardList: Consumer-ordered list of linked notes. (components[].parts · packages/ui/src/organisms/notes-board/NotesBoard.tsx)
  - NotesBoardSide: Introduction and optional static topics. (components[].parts · packages/ui/src/organisms/notes-board/NotesBoard.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - notesBoardVariants base: gap-10 → --spacing-10
    - notesBoardVariants base: [@media(width<=1080px)]:gap-8 → --spacing-8
  - children: ReactNode; One NotesBoardSide followed by one NotesBoardList; the consumer owns their contents. (components[] · packages/ui/src/organisms/notes-board/types.ts)
  - sticky: boolean; Stick the side above 1080px, subject to the host scroll container and navigation clearance. (components[] · packages/ui/src/organisms/notes-board/types.ts)
### NowStrip
catalog[] · docs/catalog.json · @egdev/ui · organism · — (native named group)
- NowStrip (components[] · packages/ui/src/organisms/now-strip/types.ts): Passive group of consumer-authored compact current-activity cards.
  - Catalog composition / slots: StatusDot; consumer NowCard sm (catalog[] · docs/catalog.json)
  - Composes: StatusDot (packages/ui/src/organisms/now-strip/NowStrip.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - nowStripGridVariants base: gap-5 → --spacing-5
    - nowStripLabelVariants base: gap-2 → --spacing-2
    - nowStripLabelVariants base: font-display → --font-display
    - nowStripLabelVariants base: text-meta → --text-meta
    - nowStripVariants base: pb-6 → --spacing-6
  - children: ReactNode; Ordered direct NowCard children; consumers supply size="sm" and own their content. (components[] · packages/ui/src/organisms/now-strip/types.ts)
  - label: string; Visible, non-empty localized group name. Blank labels warn in development and render nothing. (components[] · packages/ui/src/organisms/now-strip/types.ts)
### PreviewFrame
catalog[] · docs/catalog.json · @egdev/ui · organism · AspectRatio
- PreviewFrame (components[] · packages/ui/src/organisms/preview-frame/types.ts): Passive, named preview figure with decorative guides and consumer-owned controls.
  - Catalog composition / slots: IconButton, Chip (catalog[] · docs/catalog.json)
  - Composes: AspectRatio (packages/ui/src/organisms/preview-frame/PreviewFrame.tsx), Text (packages/ui/src/organisms/preview-frame/PreviewFrame.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - actionsVariants base: gap-5 → --spacing-5
    - footerVariants base: gap-2 → --spacing-2
    - footerVariants base: font-sans → --font-sans
    - footerVariants base: text-label-default → --text-label-default
    - labelVariants base: px-1 → --spacing-1
    - labelVariants base: font-sans → --font-sans
    - labelVariants base: text-label-default → --text-label-default
    - rootVariants base: gap-3 → --spacing-3
    - safeAreaVariants base: rounded-lg → --radius-lg
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'lg' }) · packages/ui/src/organisms/preview-frame/usePreviewFrame.ts; see Surface anatomy
  - actions: ReactNode; Consumer-owned trailing controls. The action gap clears adjacent md/md targets under default tokens; supply extra clearance for sm/md (gap-6) and sm/sm (gap-7). Nested groups and nearby controls also need clearance; see IconButton size. (components[] · packages/ui/src/organisms/preview-frame/types.ts)
  - children: ReactNode; Decorative, non-interactive canvas content. (components[] · packages/ui/src/organisms/preview-frame/types.ts)
  - figureCaption: string; Visible native figure caption. (components[] · packages/ui/src/organisms/preview-frame/types.ts)
  - footer: ReactNode; Consumer-owned lower bar. (components[] · packages/ui/src/organisms/preview-frame/types.ts)
  - ratio: number; Width divided by height; values the canvas primitive cannot represent (non-positive, non-finite, or a non-finite reciprocal) fall back to 16:9. (components[] · packages/ui/src/organisms/preview-frame/types.ts)
  - safeArea: boolean; Show the decorative five-percent inset guide. (components[] · packages/ui/src/organisms/preview-frame/types.ts)
  - variant: enum (grid, plain); Grid currently uses the plain fallback until a grid token is approved. (components[] · packages/ui/src/organisms/preview-frame/types.ts)
  - zones: PreviewFrameZone[]; Ordered decorative percentage guides. (components[] · packages/ui/src/organisms/preview-frame/types.ts)
### SectionNav
catalog[] · docs/catalog.json · @egdev/ui · organism · Popover
- SectionNav (components[] · packages/ui/src/organisms/section-nav/types.ts): Floating, host-driven section index and next destination.
  - Catalog composition / slots: Native section links, Pixel, ProgressBar, Icon; Surface overlay (catalog[] · docs/catalog.json)
  - Composes: Icon (packages/ui/src/organisms/section-nav/SectionNav.tsx), Pixel (packages/ui/src/organisms/section-nav/SectionNav.tsx), Popover (packages/ui/src/organisms/section-nav/SectionNav.tsx), PopoverContent (packages/ui/src/organisms/section-nav/SectionNav.tsx), PopoverTrigger (packages/ui/src/organisms/section-nav/SectionNav.tsx), ProgressBar (packages/ui/src/organisms/section-nav/SectionNav.tsx), Surface (packages/ui/src/organisms/section-nav/SectionNav.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - sectionNavDockLabelVariants base: [:root[data-eg-register=pulso]_&]:text-[length:var(--text-pulso-dock-name)] → unresolved
    - sectionNavDockNumberVariants base: [:root[data-eg-register=pulso]_&]:text-[length:var(--text-pulso-dock-number)] → unresolved
    - sectionNavFallbackVariants base: hidden →
    - sectionNavLabelVariants base: font-display → --font-display
    - sectionNavLabelVariants base: text-meta → --text-meta
    - sectionNavLinkVariants base: flex →
    - sectionNavLinkVariants base: items-center →
    - sectionNavLinkVariants base: gap-3 → --spacing-3
    - sectionNavLinkVariants base: min-h-14 →
    - sectionNavLinkVariants base: focus-visible:shadow-[var(--shadow-focus)] → --shadow-focus
    - sectionNavLinkVariants base: [:root[data-eg-register=pulso]_&]:rounded-md → --radius-md
    - sectionNavLinkVariants base: [:root[data-eg-register=pulso]_&]:px-3 → --spacing-3
    - sectionNavLinkVariants base: [:root[data-eg-register=pulso]_&]:py-2 → --spacing-2
    - sectionNavLinkVariants base: forced-colors:[:root[data-eg-register=pulso]_&]:text-[color:LinkText] → unresolved
    - sectionNavLinkVariants base: forced-colors:[:root[data-eg-register=pulso]_&]:aria-[current=location]:text-[color:LinkText] → unresolved
    - sectionNavListVariants base: m-0 → --spacing-0
    - sectionNavListVariants base: p-0 → --spacing-0
    - sectionNavNextVariants base: items-center →
    - sectionNavNextVariants base: justify-center →
    - sectionNavNextVariants base: min-w-14 →
    - sectionNavNextVariants base: min-h-14 →
    - sectionNavNextVariants base: [@media(width<=520px)]:min-w-14 →
    - sectionNavNextVariants base: [@media(width<=520px)]:min-h-14 →
    - sectionNavNextVariants base: focus-visible:shadow-[var(--shadow-focus)] → --shadow-focus
    - sectionNavNumberVariants base: font-display → --font-display
    - sectionNavNumberVariants base: text-meta → --text-meta
    - sectionNavPanelVariants base: [:root[data-eg-register=pulso]_&.eg-popover]:rounded-[var(--radius-pulso-dock-list)] → unresolved
    - sectionNavPanelVariants base: [:root[data-eg-register=pulso]_&.eg-popover]:p-2 → --spacing-2
    - sectionNavPanelVariants base: [:root[data-eg-register=pulso]_&.eg-popover]:shadow-[var(--shadow-pulso-dock-list)] → unresolved
    - sectionNavPanelVariants base: forced-colors:[:root[data-eg-register=pulso]_&.eg-popover]:text-[color:CanvasText] → unresolved
    - sectionNavPanelVariants base: forced-colors:[:root[data-eg-register=pulso]_&.eg-popover]:shadow-none → unresolved
    - sectionNavPillVariants base: relative →
    - sectionNavPillVariants base: flex →
    - sectionNavPillVariants base: items-center →
    - sectionNavPillVariants base: h-14 →
    - sectionNavPillVariants base: px-4 → --spacing-4
    - sectionNavPillVariants base: [@media(width<=520px)]:h-14 →
    - sectionNavPillVariants base: [@media(width<=520px)]:px-3 → --spacing-3
    - sectionNavPillVariants base: overflow-hidden →
    - sectionNavPillVariants base: [:root[data-eg-register=pulso]_&]:px-3 → --spacing-3
    - sectionNavPillVariants base: [@media(width<=520px)]:[:root[data-eg-register=pulso]_&]:px-2 → --spacing-2
    - sectionNavPillVariants base: [:root[data-eg-register=pulso]_.eg-section-nav_&]:shadow-[var(--shadow-pulso-dock-elevation)] → unresolved
    - sectionNavPillVariants base: [@supports_((backdrop-filter:blur(0px))_or_(-webkit-backdrop-filter:blur(0px)))]:[:root[data-eg-register=pulso][data-eg-pulso-glass=bounded]_.eg-section-nav_&]:shadow-[var(--shadow-pulso-dock-elevation),var(--shadow-glow-base)] → --shadow-glow-base, unresolved
    - sectionNavPillVariants base: [@media(prefers-reduced-transparency:reduce)]:[@supports_((backdrop-filter:blur(0px))_or_(-webkit-backdrop-filter:blur(0px)))]:[:root[data-eg-register=pulso][data-eg-pulso-glass=bounded]_.eg-section-nav_&]:shadow-[var(--shadow-pulso-dock-elevation)] → unresolved
    - sectionNavPillVariants base: forced-colors:[@supports_((backdrop-filter:blur(0px))_or_(-webkit-backdrop-filter:blur(0px)))]:[:root[data-eg-register=pulso][data-eg-pulso-glass=bounded]_.eg-section-nav_&]:shadow-none → unresolved
    - sectionNavPillVariants base: forced-colors:[@media(prefers-reduced-transparency:reduce)]:[@supports_((backdrop-filter:blur(0px))_or_(-webkit-backdrop-filter:blur(0px)))]:[:root[data-eg-register=pulso][data-eg-pulso-glass=bounded]_.eg-section-nav_&]:shadow-none → unresolved
    - sectionNavPillVariants base: [@supports_((backdrop-filter:blur(0px))_or_(-webkit-backdrop-filter:blur(0px)))]:[:root[data-eg-register=pulso][data-eg-pulso-glass=bounded]_.eg-section-nav_&]:[&:is(:hover,:has(>_[data-state=open]))]:shadow-[var(--shadow-pulso-dock-elevation),var(--shadow-glow-active)] → --shadow-glow-active, unresolved
    - sectionNavPillVariants base: [@media(prefers-reduced-transparency:reduce)]:[@supports_((backdrop-filter:blur(0px))_or_(-webkit-backdrop-filter:blur(0px)))]:[:root[data-eg-register=pulso][data-eg-pulso-glass=bounded]_.eg-section-nav_&]:[&:is(:hover,:has(>_[data-state=open]))]:shadow-[var(--shadow-pulso-dock-elevation)] → unresolved
    - sectionNavPillVariants base: forced-colors:[@supports_((backdrop-filter:blur(0px))_or_(-webkit-backdrop-filter:blur(0px)))]:[:root[data-eg-register=pulso][data-eg-pulso-glass=bounded]_.eg-section-nav_&]:[&:is(:hover,:has(>_[data-state=open]))]:shadow-none → unresolved
    - sectionNavPillVariants base: forced-colors:[@media(prefers-reduced-transparency:reduce)]:[@supports_((backdrop-filter:blur(0px))_or_(-webkit-backdrop-filter:blur(0px)))]:[:root[data-eg-register=pulso][data-eg-pulso-glass=bounded]_.eg-section-nav_&]:[&:is(:hover,:has(>_[data-state=open]))]:shadow-none → unresolved
    - sectionNavPillVariants base: forced-colors:[:root[data-eg-register=pulso]_.eg-section-nav_&]:text-[color:CanvasText] → unresolved
    - sectionNavPillVariants base: forced-colors:[:root[data-eg-register=pulso]_.eg-section-nav_&]:shadow-none → unresolved
    - sectionNavProgressClipVariants base: [:root[data-eg-register=pulso]_&]:rounded-[inherit] → unresolved
    - sectionNavRootVariants base: right-[calc(var(--space-6)+env(safe-area-inset-right,0px))] → --space-6
    - sectionNavRootVariants base: bottom-[calc(var(--space-6)+env(safe-area-inset-bottom,0px))] → --space-6
    - sectionNavRootVariants base: flex →
    - sectionNavRootVariants base: flex-col →
    - sectionNavRootVariants base: items-end →
    - sectionNavRootVariants base: gap-0 → --spacing-0
    - sectionNavRowNameVariants base: [:root[data-eg-register=pulso]_&]:font-sans → --font-sans
    - sectionNavRowNameVariants base: [:root[data-eg-register=pulso]_&]:text-[length:var(--text-row-label)] → --text-row-label
    - sectionNavRowNameVariants base: [:root[data-eg-register=pulso]_&]:[font-weight:var(--text-label-default--font-weight)] → --text-label-default--font-weight
    - sectionNavSeparatorVariants base: hidden →
    - sectionNavSeparatorVariants base: h-6 →
    - sectionNavTriggerVariants base: flex →
    - sectionNavTriggerVariants base: items-center →
    - sectionNavTriggerVariants base: gap-3 → --spacing-3
    - sectionNavTriggerVariants base: bg-transparent →
    - sectionNavTriggerVariants base: p-0 → --spacing-0
    - sectionNavTriggerVariants base: font-sans → --font-sans
    - sectionNavTriggerVariants base: text-body-default → --text-body-default
    - sectionNavTriggerVariants base: min-w-14 →
    - sectionNavTriggerVariants base: min-h-14 →
    - sectionNavTriggerVariants base: [@media(width<=520px)]:min-w-14 →
    - sectionNavTriggerVariants base: [@media(width<=520px)]:min-h-14 →
    - sectionNavTriggerVariants base: [:root[data-eg-register=pulso]_&]:py-2 → --spacing-2
    - sectionNavTriggerVariants base: [@media(width<=520px)]:[:root[data-eg-register=pulso]_&]:gap-2 → --spacing-2
    - Layout source: `cn(sectionNavRootVariants(), className, hidden && 'hidden')` · packages/ui/src/organisms/section-nav/useSectionNav.ts
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: sectionNavRootVariants() → unresolved
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: className → unresolved
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: hidden && 'hidden' → unresolved
    - Layout source: `cn(sectionNavPillVariants())` · packages/ui/src/organisms/section-nav/useSectionNav.ts
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: sectionNavPillVariants() → unresolved
    - Layout source: `cn(sectionNavTriggerVariants())` · packages/ui/src/organisms/section-nav/useSectionNav.ts
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: sectionNavTriggerVariants() → unresolved
    - Layout source: `cn(sectionNavNextVariants())` · packages/ui/src/organisms/section-nav/useSectionNav.ts
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: sectionNavNextVariants() → unresolved
    - Layout source: `cn(sectionNavPanelVariants())` · packages/ui/src/organisms/section-nav/useSectionNav.ts
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: sectionNavPanelVariants() → unresolved
    - Layout source: `cn(sectionNavListVariants())` · packages/ui/src/organisms/section-nav/useSectionNav.ts
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: sectionNavListVariants() → unresolved
    - Layout source: `cn(sectionNavLinkVariants())` · packages/ui/src/organisms/section-nav/useSectionNav.ts
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: sectionNavLinkVariants() → unresolved
    - Layout source: `cn(sectionNavArrowVariants({ wrapsToFirst: nextIndex === 0 }))` · packages/ui/src/organisms/section-nav/useSectionNav.ts
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: sectionNavArrowVariants({ wrapsToFirst: nextIndex === 0 }) → unresolved
    - Layout source: `cn(sectionNavNumberVariants(), sectionNavDockNumberVariants())` · packages/ui/src/organisms/section-nav/useSectionNav.ts
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: sectionNavNumberVariants() → unresolved
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: sectionNavDockNumberVariants() → unresolved
    - Layout source: `cn(sectionNavLabelVariants(), dockLabel, sectionNavDockNameVariants())` · packages/ui/src/organisms/section-nav/useSectionNav.ts
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: sectionNavLabelVariants() → unresolved
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: dockLabel → unresolved
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: sectionNavDockNameVariants() → unresolved
    - Layout source: `cn(sectionNavSeparatorVariants())` · packages/ui/src/organisms/section-nav/useSectionNav.ts
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: sectionNavSeparatorVariants() → unresolved
    - Layout source: `cn(dockLabel, sectionNavFallbackVariants())` · packages/ui/src/organisms/section-nav/useSectionNav.ts
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: dockLabel → unresolved
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: sectionNavFallbackVariants() → unresolved
    - Layout source: `cn(sectionNavGrafitoDetailVariants())` · packages/ui/src/organisms/section-nav/useSectionNav.ts
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: sectionNavGrafitoDetailVariants() → unresolved
    - Layout source: `cn(sectionNavNumberVariants())` · packages/ui/src/organisms/section-nav/useSectionNav.ts
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: sectionNavNumberVariants() → unresolved
    - Layout source: `cn(sectionNavLabelVariants(), sectionNavRowNameVariants())` · packages/ui/src/organisms/section-nav/useSectionNav.ts
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: sectionNavLabelVariants() → unresolved
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: sectionNavRowNameVariants() → unresolved
    - Layout source: `cn(sectionNavProgressClipVariants())` · packages/ui/src/organisms/section-nav/useSectionNav.ts
    - Layout packages/ui/src/organisms/section-nav/useSectionNav.ts: sectionNavProgressClipVariants() → unresolved
    - Layout source: `{nav.items.length > 0 && ( <Popover open={nav.popoverOpen} onOpenChange={nav.requestOpen}> <Surface tone='overlay' padding='none' radius='full' className={nav.pillClass}> <PopoverTrigger aria-label={nav.disclosureLabel} className={nav.triggerClass}> {nav.current ? ( <> <span className={nav.numberClass}>{nav.currentNumber}</span>{' '} <span aria-hidden='true' className={nav.separatorClass} /> <span key={nav.current.id} className={nav.labelClass}> {nav.current.label} </span> </> ) : ( <span className={nav.fallbackClass}>{nav.disclosureLabel}</span> )} <Icon name='chevron-down' className={nav.grafitoDetailClass} /> </PopoverTrigger> {nav.next && ( <a href={nav.next.href} aria-label={nav.nextLabel} className={nav.nextClass} onClick={nav.onNextClick} onAuxClick={nav.onNextAuxClick} > <Icon name='arrow-down' className={nav.arrowClass} /> </a> )} <div className={nav.progressClipClass}> <ProgressBar value={nav.value} size='sm' edge={true} /> </div> </Surface> <PopoverContent label={nav.label} side='top' align='end' className={nav.panelClass} onCloseAutoFocus={nav.onCloseAutoFocus} > <ol className={nav.listClass}> {nav.rows.map((row) => ( <li key={row.item.id}> <a href={row.item.href} className={nav.linkClass} aria-current={row.current} onClick={row.onClick} onAuxClick={row.onAuxClick} > <Pixel state={row.state} /> <span className={nav.rowNumberClass}>{row.number}</span>{' '} <span className={nav.rowNameClass}>{row.item.label}</span> </a> </li> ))} </ol> </PopoverContent> </Popover> )}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout source: `className={nav.pillClass}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout packages/ui/src/organisms/section-nav/SectionNav.tsx: nav.pillClass → unresolved
    - Layout source: `className={nav.triggerClass}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout packages/ui/src/organisms/section-nav/SectionNav.tsx: nav.triggerClass → unresolved
    - Layout source: `{nav.current ? ( <> <span className={nav.numberClass}>{nav.currentNumber}</span>{' '} <span aria-hidden='true' className={nav.separatorClass} /> <span key={nav.current.id} className={nav.labelClass}> {nav.current.label} </span> </> ) : ( <span className={nav.fallbackClass}>{nav.disclosureLabel}</span> )}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout source: `className={nav.numberClass}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout packages/ui/src/organisms/section-nav/SectionNav.tsx: nav.numberClass → unresolved
    - Layout source: `{nav.currentNumber}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout source: `{' '}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout source: `className={nav.separatorClass}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout packages/ui/src/organisms/section-nav/SectionNav.tsx: nav.separatorClass → unresolved
    - Layout source: `className={nav.labelClass}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout packages/ui/src/organisms/section-nav/SectionNav.tsx: nav.labelClass → unresolved
    - Layout source: `{nav.current.label}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout source: `className={nav.fallbackClass}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout packages/ui/src/organisms/section-nav/SectionNav.tsx: nav.fallbackClass → unresolved
    - Layout source: `{nav.disclosureLabel}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout source: `className={nav.grafitoDetailClass}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout packages/ui/src/organisms/section-nav/SectionNav.tsx: nav.grafitoDetailClass → unresolved
    - Layout source: `{nav.next && ( <a href={nav.next.href} aria-label={nav.nextLabel} className={nav.nextClass} onClick={nav.onNextClick} onAuxClick={nav.onNextAuxClick} > <Icon name='arrow-down' className={nav.arrowClass} /> </a> )}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout source: `className={nav.nextClass}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout packages/ui/src/organisms/section-nav/SectionNav.tsx: nav.nextClass → unresolved
    - Layout source: `className={nav.arrowClass}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout packages/ui/src/organisms/section-nav/SectionNav.tsx: nav.arrowClass → unresolved
    - Layout source: `className={nav.progressClipClass}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout packages/ui/src/organisms/section-nav/SectionNav.tsx: nav.progressClipClass → unresolved
    - Layout source: `className={nav.panelClass}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout packages/ui/src/organisms/section-nav/SectionNav.tsx: nav.panelClass → unresolved
    - Layout source: `className={nav.listClass}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout packages/ui/src/organisms/section-nav/SectionNav.tsx: nav.listClass → unresolved
    - Layout source: `{nav.rows.map((row) => ( <li key={row.item.id}> <a href={row.item.href} className={nav.linkClass} aria-current={row.current} onClick={row.onClick} onAuxClick={row.onAuxClick} > <Pixel state={row.state} /> <span className={nav.rowNumberClass}>{row.number}</span>{' '} <span className={nav.rowNameClass}>{row.item.label}</span> </a> </li> ))}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout source: `className={nav.linkClass}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout packages/ui/src/organisms/section-nav/SectionNav.tsx: nav.linkClass → unresolved
    - Layout source: `className={nav.rowNumberClass}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout packages/ui/src/organisms/section-nav/SectionNav.tsx: nav.rowNumberClass → unresolved
    - Layout source: `{row.number}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout source: `{' '}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout source: `className={nav.rowNameClass}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
    - Layout packages/ui/src/organisms/section-nav/SectionNav.tsx: nav.rowNameClass → unresolved
    - Layout source: `{row.item.label}` · packages/ui/src/organisms/section-nav/SectionNav.tsx
  - activeId: string; Host-designated current section identity. (components[] · packages/ui/src/organisms/section-nav/types.ts)
  - defaultOpen: boolean; Initial uncontrolled visibility. (components[] · packages/ui/src/organisms/section-nav/types.ts)
  - disclosureLabel: string; Localized disclosure name. In Pulso, include the visible padded number and current section name. When unmatched, Pulso displays this name as the fallback instead. (components[] · packages/ui/src/organisms/section-nav/types.ts)
  - items: SectionNavItem[]; Ordered section destinations. The number shown for each section is its 1-based position in this array, zero-padded to at least two digits. (components[] · packages/ui/src/organisms/section-nav/types.ts)
  - label: string; Localized navigation and dialog name. (components[] · packages/ui/src/organisms/section-nav/types.ts)
  - nextLabel: string; Localized name of the actual next destination. Update it when the destination changes or wraps to the first item. (components[] · packages/ui/src/organisms/section-nav/types.ts)
  - onNavigate: ((item: SectionNavItem, event: MouseEvent<HTMLAnchorElement, MouseEvent>) => void); Notify the host of link activation without intercepting navigation. (components[] · packages/ui/src/organisms/section-nav/types.ts)
  - onOpenChange: ((open: boolean) => void); Notify the host when visibility is requested. (components[] · packages/ui/src/organisms/section-nav/types.ts)
  - open: boolean; Controlled visibility; the host acknowledges requested changes. (components[] · packages/ui/src/organisms/section-nav/types.ts)
  - value: number; Scroll progress in percent; host supplies equivalent text. (components[] · packages/ui/src/organisms/section-nav/types.ts)
### Sidebar
catalog[] · docs/catalog.json · @egdev/ui · organism · ScrollArea
- Sidebar (components[] · packages/ui/src/organisms/sidebar/types.ts): Host-sized navigation panel with a built-in width control; the host owns routing and responsive visibility.
  - Catalog composition / slots: Surface recipe, IconButton, Icon, Tooltip, VisuallyHidden; consumer identity, NavList and footer (catalog[] · docs/catalog.json)
  - Composes: Icon (packages/ui/src/organisms/sidebar/Sidebar.tsx), IconButton (packages/ui/src/organisms/sidebar/Sidebar.tsx), Tooltip (packages/ui/src/organisms/sidebar/Sidebar.tsx), VisuallyHidden (packages/ui/src/organisms/sidebar/Sidebar.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - sidebarContentVariants base: px-3 → --spacing-3
    - sidebarContentVariants base: pb-4 → --spacing-4
    - sidebarContentVariants header=false: pt-4 → --spacing-4
    - sidebarFooterVariants base: gap-5 → --spacing-5
    - sidebarFooterVariants base: px-[calc(var(--space-3)_-_var(--border-width))] → --space-3, --border-width
    - sidebarFooterVariants base: py-3 → --spacing-3
    - sidebarFooterVariants base: font-sans → --font-sans
    - sidebarFooterVariants base: text-label-default → --text-label-default
    - sidebarHeaderVariants base: gap-3 → --spacing-3
    - sidebarHeaderVariants base: px-3 → --spacing-3
    - sidebarHeaderVariants base: pt-5 → --spacing-5
    - sidebarHeaderVariants base: pb-4 → --spacing-4
    - sidebarNameVariants base: font-display → --font-display
    - sidebarNameVariants base: text-heading-small → --text-heading-small
    - sidebarScrollbarVariants base: p-0.5 → --spacing
    - sidebarThumbVariants base: rounded-full → --radius-full
    - sidebarToggleRowVariants base: px-2 → --spacing-2
    - sidebarToggleRowVariants base: pt-2 → --spacing-2
    - sidebarToggleRowVariants base: pb-4 → --spacing-4
    - surfaceVariants({ tone: 'surface-0', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/sidebar/useSidebar.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/sidebar/useSidebar.ts; see Surface anatomy
  - children: ReactNode; In-flow content, including independently labelled NavLists. They present icons, dots and group dividers in the collapsed panel; other children do not change automatically. (components[] · packages/ui/src/organisms/sidebar/types.ts)
  - collapsed: boolean; Controlled icon-rail state. When supplied, it wins over defaultCollapsed. Do not switch control mode while mounted. (components[] · packages/ui/src/organisms/sidebar/types.ts)
  - defaultCollapsed: boolean; Initial uncontrolled icon-rail state, read only on mount. (components[] · packages/ui/src/organisms/sidebar/types.ts)
  - footer: ReactNode; Optional pinned utility and metadata content, not navigation. It sits below the built-in toggle row. The footer gap clears adjacent md/md targets under default tokens; supply extra clearance for sm/md (gap-6) and sm/sm (gap-7). The footer does not wrap; direct items stack at the inline start in the rail, on the navigation icon column, where consumers must supply content that fits (an md control is centered). Reserve clearance from other controls and clipping. (components[] · packages/ui/src/organisms/sidebar/types.ts)
  - messages: SidebarMessages; Localized toggle labels. Missing or blank entries fall back independently to the English labels. (components[] · packages/ui/src/organisms/sidebar/types.ts)
  - onCollapsedChange: ((collapsed: boolean) => void); Requests the next collapsed state on toggle activation. Incoming prop updates do not emit it. (components[] · packages/ui/src/organisms/sidebar/types.ts)
  - product: ProductIdentity; Optional product name and consumer artwork, optionally linked to its home. Blank names omit the header. The artwork starts at the same inline edge in both widths; a 10-step (32px) mark is centered in the rail. (components[] · packages/ui/src/organisms/sidebar/types.ts)
### TabBar
catalog[] · docs/catalog.json · @egdev/ui · organism · — (native navigation)
- TabBar (components[] · packages/ui/src/organisms/tab-bar/types.ts): Named native destination links; the consumer owns routing and placement.
  - Catalog composition / slots: Icon, Badge, VisuallyHidden, Surface recipe (catalog[] · docs/catalog.json)
  - Composes: Badge (packages/ui/src/organisms/tab-bar/TabBar.tsx), Icon (packages/ui/src/organisms/tab-bar/TabBar.tsx), VisuallyHidden (packages/ui/src/organisms/tab-bar/TabBar.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - tabBarLinkVariants base: gap-1 → --spacing-1
    - tabBarLinkVariants base: py-2 → --spacing-2
    - tabBarLinkVariants base: px-1 → --spacing-1
    - tabBarLinkVariants base: rounded-md → --radius-md
    - tabBarLinkVariants base: text-label-default → --text-label-default
    - tabBarLinkVariants base: aria-[current=page]:before:rounded-full → --radius-full
    - tabBarLinkVariants base: focus-visible:shadow-focus → --shadow-focus
    - tabBarLinkVariants base: forced-colors:focus-visible:outline-solid →
    - tabBarLinkVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - tabBarLinkVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - tabBarLinkVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - tabBarListVariants base: p-0 → --spacing-0
    - tabBarVariants base: pt-1.5 → --spacing
    - tabBarVariants base: px-2 → --spacing-2
    - tabBarVariants base: pb-[max(var(--space-5),env(safe-area-inset-bottom))] → --space-5
    - tabBarVariants base: font-sans → --font-sans
    - surfaceVariants({ tone: 'surface-1', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/tab-bar/useTabBar.ts; see Surface anatomy
  - items: TabBarItem[]; Ordered destinations. (components[] · packages/ui/src/organisms/tab-bar/types.ts)
  - label: string; Required navigation landmark name. (components[] · packages/ui/src/organisms/tab-bar/types.ts)
  - messages: TabBarMessages; Optional count localization. (components[] · packages/ui/src/organisms/tab-bar/types.ts)
  - onNavigate: ((item: TabBarItem, event: MouseEvent<HTMLAnchorElement, MouseEvent>) => void); Native click notification; prevent default only for unmodified primary routing. (components[] · packages/ui/src/organisms/tab-bar/types.ts)
### TopBar
catalog[] · docs/catalog.json · @egdev/ui · organism · Dialog (opt-in sheet); native navigation links
- TopBar (components[] · packages/ui/src/organisms/top-bar/types.ts): Fixed site navigation; the host owns routing, clearance and supplied controls.
  - Catalog composition / slots: Dialog, DialogContent, DialogTrigger, IconButton, Icon; consumer-supplied parts; Surface recipe (catalog[] · docs/catalog.json)
  - Composes: Dialog (packages/ui/src/organisms/top-bar/TopBar.tsx), DialogContent (packages/ui/src/organisms/top-bar/TopBar.tsx), DialogTrigger (packages/ui/src/organisms/top-bar/TopBar.tsx), Icon (packages/ui/src/organisms/top-bar/TopBar.tsx), IconButton (packages/ui/src/organisms/top-bar/TopBar.tsx)
  - TopBarBrand: Consumer-supplied leading identity; a home link is customary but not required. Children: Consumer-owned part content; End accepts arbitrary nodes, while controls retain their own semantics. Adjacent md IconButtons need consumer-provided spacing of at least gap-5 under default tokens, including between parts: leave one spacing token beyond their combined target outsets. See IconButton size in packages/ui/src/atoms/icon-button/types.ts. Consumer-supplied content. (components[].parts · packages/ui/src/organisms/top-bar/TopBar.tsx)
  - TopBarEnd: Consumer-supplied trailing content, visible in both layouts by default or moved into the compact sheet. Children: Consumer-owned part content; End accepts arbitrary nodes, while controls retain their own semantics. Adjacent md IconButtons need consumer-provided spacing of at least gap-5 under default tokens, including between parts: leave one spacing token beyond their combined target outsets. See IconButton size in packages/ui/src/atoms/icon-button/types.ts. Consumer-supplied content. (components[].parts · packages/ui/src/organisms/top-bar/TopBar.tsx)
  - TopBarMobileTrigger: Consumer-supplied mobile dialog trigger. Children: Consumer-owned part content; End accepts arbitrary nodes, while controls retain their own semantics. Adjacent md IconButtons need consumer-provided spacing of at least gap-5 under default tokens, including between parts: leave one spacing token beyond their combined target outsets. See IconButton size in packages/ui/src/atoms/icon-button/types.ts. Consumer-supplied content. (components[].parts · packages/ui/src/organisms/top-bar/TopBar.tsx)
  - TopBarSearchCompact: Compact search launcher. Children: Consumer-owned part content; End accepts arbitrary nodes, while controls retain their own semantics. Adjacent md IconButtons need consumer-provided spacing of at least gap-5 under default tokens, including between parts: leave one spacing token beyond their combined target outsets. See IconButton size in packages/ui/src/atoms/icon-button/types.ts. Consumer-supplied content. (components[].parts · packages/ui/src/organisms/top-bar/TopBar.tsx)
  - TopBarSearchFull: Full-width search launcher. Children: Consumer-owned part content; End accepts arbitrary nodes, while controls retain their own semantics. Adjacent md IconButtons need consumer-provided spacing of at least gap-5 under default tokens, including between parts: leave one spacing token beyond their combined target outsets. See IconButton size in packages/ui/src/atoms/icon-button/types.ts. Consumer-supplied content. (components[].parts · packages/ui/src/organisms/top-bar/TopBar.tsx)
  - TopBarUserMenu: Consumer-supplied account control. Children: Consumer-owned part content; End accepts arbitrary nodes, while controls retain their own semantics. Adjacent md IconButtons need consumer-provided spacing of at least gap-5 under default tokens, including between parts: leave one spacing token beyond their combined target outsets. See IconButton size in packages/ui/src/atoms/icon-button/types.ts. Consumer-supplied content. (components[].parts · packages/ui/src/organisms/top-bar/TopBar.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - topBarLinkVariants base: font-sans → --font-sans
    - topBarLinkVariants base: text-body-large → --text-body-large
    - topBarLinkVariants base: aria-[current=page]:font-[var(--text-label-default--font-weight)] → --text-label-default--font-weight
    - topBarLinkVariants base: [:root[data-eg-register=pulso]_&]:text-[length:var(--text-pulso-nav-link)] → unresolved
    - topBarLinkVariants base: [:root[data-eg-register=pulso]_&]:[font-weight:var(--text-pulso-nav-link--font-weight)] → unresolved
    - topBarLinkVariants base: forced-colors:[:root[data-eg-register=pulso]_&]:text-[color:LinkText] → unresolved
    - topBarListVariants base: gap-8 → --spacing-8
    - topBarListVariants base: p-0 → --spacing-0
    - topBarRowVariants base: gap-4 → --spacing-4
    - topBarRowVariants base: px-[var(--gutter)] → --gutter
    - topBarSheetLinkVariants base: px-3 → --spacing-3
    - topBarSheetLinkVariants base: py-2 → --spacing-2
    - topBarSheetLinkVariants base: font-sans → --font-sans
    - topBarSheetLinkVariants base: text-body-large → --text-body-large
    - topBarSheetListVariants base: gap-2 → --spacing-2
    - topBarSheetListVariants base: p-0 → --spacing-0
    - topBarVariants base: data-[state=transparent]:shadow-none → unresolved
    - topBarVariants base: data-[state=glass]:shadow-[var(--shadow-edge-strong),var(--shadow-elev-3)] → --shadow-edge-strong, --shadow-elev-3
    - topBarVariants base: [:root[data-eg-register=pulso]_&]:data-[state=glass]:shadow-none → unresolved
    - topBarVariants base: forced-colors:[:root[data-eg-register=pulso]_&]:data-[state=glass]:text-[color:CanvasText] → unresolved
    - topBarVariants initialBackground=transparent: shadow-none → unresolved
    - surfaceVariants({ tone: 'surface-1', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/top-bar/useTopBar.ts; see Surface anatomy
  - children: ReactNode; Direct TopBar parts, optionally wrapped in fragments; one brand is required. (components[] · packages/ui/src/organisms/top-bar/types.ts)
  - contentWidth: enum (content, full); Width of the inner row; the background remains full width in both modes. In Pulso, content caps the usable width inside the gutters; full stays uncapped. (components[] · packages/ui/src/organisms/top-bar/types.ts)
  - data-state: enum (glass, transparent); Host-selected presentation; when absent, scroll selects glass over the initial background. (components[] · packages/ui/src/organisms/top-bar/types.ts)
  - initialBackground: enum (solid, transparent); Unscrolled backing; glass or an explicit data-state takes precedence. (components[] · packages/ui/src/organisms/top-bar/types.ts)
  - items: TopBarItem[]; Ordered destinations, including an empty list when appropriate. (components[] · packages/ui/src/organisms/top-bar/types.ts)
  - label: string; Non-empty localized page navigation landmark name. (components[] · packages/ui/src/organisms/top-bar/types.ts)
  - mobileNavigation: TopBarMobileNavigation; Opt-in compact navigation at container widths of 900px or less. Requires non-empty items and all three localized names. A supplied TopBarMobileTrigger takes precedence. (components[] · packages/ui/src/organisms/top-bar/types.ts)
  - onNavigate: ((item: TopBarItem, event: MouseEvent<HTMLAnchorElement, MouseEvent>) => void); Notifies a native link click; the host may prevent default. (components[] · packages/ui/src/organisms/top-bar/types.ts)
### WebSection
catalog[] · docs/catalog.json · @egdev/ui · organism · —
- WebSection (components[] · packages/ui/src/organisms/web-section/types.ts): Neutral, passive section slots; compose inside a host section.
  - Catalog composition / slots: Consumer-supplied header, media, body, actions and social slots (catalog[] · docs/catalog.json)
  - Composes: No public JSX composition statically extracted.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - Layout source: `slots: [header, media, body, actions, social]` · packages/ui/src/organisms/web-section/useWebSection.ts
    - Layout source: `cn(webSectionVariants(), className)` · packages/ui/src/organisms/web-section/useWebSection.ts
    - Layout packages/ui/src/organisms/web-section/useWebSection.ts: webSectionVariants() → unresolved
    - Layout packages/ui/src/organisms/web-section/useWebSection.ts: className → unresolved
    - Layout source: `{section.slots.map((slot, index) => (slot == null ? null : <div key={index}>{slot}</div>))}` · packages/ui/src/organisms/web-section/WebSection.tsx
    - Layout source: `{slot}` · packages/ui/src/organisms/web-section/WebSection.tsx
  - actions: ReactNode; Consumer actions. (components[] · packages/ui/src/organisms/web-section/types.ts)
  - body: ReactNode; Consumer section content. (components[] · packages/ui/src/organisms/web-section/types.ts)
  - header: ReactNode; Consumer introduction and heading. (components[] · packages/ui/src/organisms/web-section/types.ts)
  - media: ReactNode; Consumer media, including interactive media. (components[] · packages/ui/src/organisms/web-section/types.ts)
  - social: ReactNode; Consumer social content. (components[] · packages/ui/src/organisms/web-section/types.ts)
### AlertDialog
catalog[] · docs/catalog.json · @egdev/ui · molecule · AlertDialog
- AlertDialog (components[] · packages/ui/src/molecules/alert-dialog/types.ts): Decision-required modal root.
  - AlertDialogAction: Decision action. (components[].parts · packages/ui/src/molecules/alert-dialog/AlertDialog.tsx)
  - AlertDialogCancel: Least-destructive decision; receives initial focus. (components[].parts · packages/ui/src/molecules/alert-dialog/AlertDialog.tsx)
  - AlertDialogContent: Labelled modal with required consequence and actions. A connected, positioned, non-scrolling host bounds container-scoped paint, not document-wide Radix modality. Render after the host is ready and close before removing or replacing it. Viewport scope beneath a host can still be constrained by clipping or containing blocks. (components[].parts · packages/ui/src/molecules/alert-dialog/AlertDialog.tsx)
  - AlertDialogTrigger: Optional disclosure control. (components[].parts · packages/ui/src/molecules/alert-dialog/AlertDialog.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
  - children: ReactNode; Trigger and Content. (components[] · packages/ui/src/molecules/alert-dialog/types.ts)
  - defaultOpen: boolean; Initial uncontrolled visibility. (components[] · packages/ui/src/molecules/alert-dialog/types.ts)
  - onOpenChange: ((open: boolean) => void); Requested visibility changes. (components[] · packages/ui/src/molecules/alert-dialog/types.ts)
  - open: boolean; Controlled visibility. (components[] · packages/ui/src/molecules/alert-dialog/types.ts)
  - pending: boolean; Locks this alert's owned dismissal controls and marks its content busy while an action is in flight. Consumers synchronously prevent the initiating action's close and provide progress and error messages; aria-busy does not guarantee an announcement. An outside-host pointer press can move focus to body without closing; Tab re-enters through Radix's active trap. Controlled close and unmount remain possible. (components[] · packages/ui/src/molecules/alert-dialog/types.ts)
### ArticleFeature
catalog[] · docs/catalog.json · @egdev/ui · molecule · —
- ArticleFeature (components[] · packages/ui/src/molecules/article-feature/types.ts): Whole-card featured-article link: one anchor (native or the consumer's through asChild) around the reserved cover, the context row, the generated heading and the paint-only action label.
  - ArticleFeatureCover: Reserved 16:8 cover region: the recessed plate with the aria-hidden word and optional mark, or the supplied `PhotoFrame ratio="auto"` filling the reservation. The overlay badge is independent. Children: Cover region props: one generative plate or exactly one `PhotoFrame ratio="auto"`. Exactly one PhotoFrame composed with ratio="auto": the cover region reserves the 16:8 proportion and the auto media fills the reserved height. A child with its own ratio breaks the reservation; that composition error is documented and warned about in development, not rejected by the type. (components[].parts · packages/ui/src/molecules/article-feature/ArticleFeature.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - articleFeatureActionVariants base: gap-1.5 → --spacing
    - articleFeatureActionVariants base: text-label-default → --text-label-default
    - articleFeatureDescriptionVariants base: text-body-default → --text-body-default
    - articleFeatureMetaVariants base: gap-2 → --spacing-2
    - articleFeatureMetaVariants base: font-display → --font-display
    - articleFeatureMetaVariants base: text-meta → --text-meta
    - articleFeatureTitleVariants base: text-heading-small → --text-heading-small
    - articleFeatureVariants base: gap-4 → --spacing-4
    - articleFeatureVariants base: focus-visible:shadow-focus → --shadow-focus
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'md', radius: 'xl' }) · packages/ui/src/molecules/article-feature/useArticleFeature.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'none' }) · packages/ui/src/molecules/article-feature/useArticleFeature.ts; see Surface anatomy
  - actionLabel: string; Visible text of the card's action affordance. Paint and text only: it never becomes a nested link. Whitespace-only renders nothing. (components[] · packages/ui/src/molecules/article-feature/types.ts)
  - asChild: boolean; Merge the card onto one consumer anchor through Radix Slot; the child keeps anchor semantics. Render the native anchor that wraps the whole card. (components[] · packages/ui/src/molecules/article-feature/types.ts)
  - children: ReactNode; At most one ArticleFeatureCover, rendered before the context row. (components[] · packages/ui/src/molecules/article-feature/types.ts)
  - className: string; Outer layout only (grid placement, margin, width); appearance stays with the recipes. (components[] · packages/ui/src/molecules/article-feature/types.ts)
  - description: string; Optional descriptive paragraph; whitespace-only is omitted. Included in the link's name. (components[] · packages/ui/src/molecules/article-feature/types.ts)
  - detail: string; Reading time, date or other short fact of the context row, rendered in the secondary ink. Formatting is the consumer's. Whitespace-only renders nothing. (components[] · packages/ui/src/molecules/article-feature/types.ts)
  - eyebrow: string; Category line of the context row, rendered in the brand raised ink. Whitespace-only renders nothing. (components[] · packages/ui/src/molecules/article-feature/types.ts)
  - href: string; The consumer anchor owns the destination; the slotted branch accepts no href of its own. Destination of the card's single whole-card link. (components[] · packages/ui/src/molecules/article-feature/types.ts)
  - level: enum (2, 3, 4, 5, 6); Native heading rank only; the title typography never follows the rank. (components[] · packages/ui/src/molecules/article-feature/types.ts)
  - title: string; Visible article title and the card link's name. Blank or whitespace-only warns in development and renders nothing, because an unnamed link is never promised. (components[] · packages/ui/src/molecules/article-feature/types.ts)
### AttachmentField
catalog[] · docs/catalog.json · @egdev/ui · molecule · None (composes Dropzone, PhotoFrame, IconButton, FieldMessage, Cluster, VisuallyHidden)
- AttachmentField (components[] · packages/ui/src/molecules/attachment-field/types.ts): Collects images by paste, drop or pick with visible validation; the consumer owns the Textarea and storage.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - attachmentFieldItemVariants base: p-0 → --spacing-0
    - attachmentFieldStripVariants base: p-0 → --spacing-0
  - acceptedTypes: readonly `image/${string}`[]; Allowed MIME types, exact (`image/png`) or subtype wildcard (`image/*`), case-insensitive. A file with an empty type is rejected. Also drives the Dropzone picker filter. Omitted or empty means any `image/*`. (components[] · packages/ui/src/molecules/attachment-field/types.ts)
  - children: ReactNode; The consumer's control or controls, usually a Field wrapping a Textarea; paste from any descendant is handled. (components[] · packages/ui/src/molecules/attachment-field/types.ts)
  - defaultValue: File[]; Never combined with `value`. Initial attachments when uncontrolled, read once. Never combined with `value`. (components[] · packages/ui/src/molecules/attachment-field/types.ts)
  - disabled: boolean; Disables the Dropzone and the Remove buttons and ignores paste. The list stays visible. (components[] · packages/ui/src/molecules/attachment-field/types.ts)
  - label: string; Accessible name of the attachment list (for example "Attachments"). The list is rendered only when there is at least one item. (components[] · packages/ui/src/molecules/attachment-field/types.ts)
  - maxFileBytes: number; Largest allowed file size in bytes; a file of exactly this size is accepted. A non-finite or non-positive value is ignored. Omitted means no limit. (components[] · packages/ui/src/molecules/attachment-field/types.ts)
  - maxFiles: number; Largest number of attachments, counting the current list. A non-integer, non-finite or value below 1 is ignored. Omitted means no limit. (components[] · packages/ui/src/molecules/attachment-field/types.ts)
  - messages: Partial<AttachmentFieldMessages>; Localizable built-in text and formatters; omitted entries use the English defaults. (components[] · packages/ui/src/molecules/attachment-field/types.ts)
  - onFilesRejected: ((rejections: AttachmentRejection[]) => void); Called once per intake that rejects at least one file, after `onValueChange`. (components[] · packages/ui/src/molecules/attachment-field/types.ts)
  - onValueChange: ((files: File[]) => void) \| ((files: File[]) => void); Called with the next full list after a user add or remove; in controlled mode it is a request. Called with the next full list after a user add or remove. (components[] · packages/ui/src/molecules/attachment-field/types.ts)
  - resetKey: string \| number; Reset token for transient feedback. Its value at mount does nothing; each later change (compared with `Object.is`) silently clears the rejection messages and empties the hidden status region, without remounting, moving focus or changing the list. Bump it after a save, even without a form. (components[] · packages/ui/src/molecules/attachment-field/types.ts)
  - value: File[]; Controlled attachments; requires `onValueChange`. The list changes only when the parent passes a new value. Omit to leave the list uncontrolled. (components[] · packages/ui/src/molecules/attachment-field/types.ts)
### Breadcrumb
catalog[] · docs/catalog.json · @egdev/ui · molecule · — (native nav, ordered list and links)
- Breadcrumb (components[] · packages/ui/src/molecules/breadcrumb/types.ts): A named trail from the root to the current page: ancestor links, the current page as text, decorative separators.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - breadcrumbCurrentVariants base: font-sans → --font-sans
    - breadcrumbCurrentVariants base: text-label-default → --text-label-default
    - breadcrumbListVariants base: p-0 → --spacing-0
    - breadcrumbListVariants base: gap-x-2 → --spacing-2
    - breadcrumbListVariants base: gap-y-1 → --spacing-1
    - breadcrumbStepVariants base: gap-2 → --spacing-2
  - items: BreadcrumbItem[]; The trail, ordered from the root to the current page: the last supplied entry is the current page, rendered as text that is never a link, and every earlier entry is an ancestor link. Entries with a blank label, and ancestors without a non-empty href, are omitted with a development warning and nobody is promoted to current. A value that is not an array, an empty array or an array without a valid entry renders nothing. (components[] · packages/ui/src/molecules/breadcrumb/types.ts)
  - label: string; Accessible name of the navigation landmark, never rendered visibly. Consumer-owned and localized: the component has no built-in text. A short noun such as "Breadcrumb" is enough because the navigation role is announced by itself, and the name must differ from every other landmark on the page. A blank, whitespace-only or non-string label warns in development and renders nothing, so a landmark is never left unnamed. (components[] · packages/ui/src/molecules/breadcrumb/types.ts)
  - onNavigate: ((item: BreadcrumbItem, event: MouseEvent<HTMLAnchorElement, MouseEvent>) => void); Click notification of an ancestor link, with the original entry object and the React event; never called for the current page. For client routing, call preventDefault only on unmodified primary activations; modified clicks stay native. Absent means native navigation only. (components[] · packages/ui/src/molecules/breadcrumb/types.ts)
### ButtonGroup
catalog[] · docs/catalog.json · @egdev/ui · molecule · —
- ButtonGroup (components[] · packages/ui/src/molecules/button-group/types.ts): Groups related actions without taking ownership of their interaction or Material.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - buttonGroupVariants variant=spaced: gap-3 → --spacing-3
    - buttonGroupVariants variant=attached: gap-0.5 → --spacing
    - buttonGroupVariants variant=attached: *:not-first:rounded-s-sm → --radius-sm
    - buttonGroupVariants variant=attached: *:not-last:rounded-e-sm → --radius-sm
  - children: ReactNode; Direct Button and IconButton elements in visual order; two or three recommended. A consumer-owned popup trigger must keep its button as a direct DOM child. (components[] · packages/ui/src/molecules/button-group/types.ts)
  - label: string; Accessible group name, recommended for split actions. Absent or empty means unnamed; aria-labelledby is also supported through native attributes. (components[] · packages/ui/src/molecules/button-group/types.ts)
  - variant: enum (attached, spaced); Spaced wrapping actions or attached non-wrapping items with logical inner corners. (components[] · packages/ui/src/molecules/button-group/types.ts)
### Carousel
catalog[] · docs/catalog.json · @egdev/ui · molecule · — (native scroll and bounded roving focus)
- Carousel (components[] · packages/ui/src/molecules/carousel/types.ts): Manually navigated read-only slides; no autoplay, selection-widget semantics or hidden slides.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - carouselControlsVariants base: gap-3 → --spacing-3
    - carouselCounterVariants base: font-display → --font-display
    - carouselCounterVariants base: text-meta → --text-meta
    - carouselHeaderVariants base: gap-4 → --spacing-4
    - carouselLabelVariants base: font-display → --font-display
    - carouselLabelVariants base: text-label-eyebrow → --text-label-eyebrow
    - carouselSlideVariants base: rounded-lg → --radius-lg
    - carouselSlideVariants trackLayout=default: focus-visible:shadow-[var(--shadow-focus)] → --shadow-focus
    - carouselSlideVariants trackLayout=rail: focus-visible:shadow-[var(--shadow-focus)] → --shadow-focus
    - carouselSlideVariants {"trackLayout":"['default', 'rail']","variant":"current-emphasis"}: rounded-xl → --radius-xl
    - carouselSlideVariants {"trackLayout":"['default', 'rail']","variant":"current-emphasis"}: aria-[current=true]:shadow-[var(--shadow-glow-base)] → --shadow-glow-base
    - carouselSlideVariants {"trackLayout":"['default', 'rail']","variant":"current-emphasis"}: aria-[current=true]:focus-visible:shadow-[var(--shadow-focus),var(--shadow-glow-base)] → --shadow-focus, --shadow-glow-base
    - carouselSlideVariants {"trackLayout":"rail","variant":"current-emphasis","coverflow":"false"}: [:root[data-eg-register=pulso]_&>article.eg-tip-card]:before:rounded-[inherit] → unresolved
    - carouselTrackVariants trackLayout=default: gap-7 → --spacing-7
    - carouselTrackVariants trackLayout=full-width: gap-0 → --spacing-0
    - carouselTrackVariants trackLayout=full-width: p-0 → --spacing-0
    - carouselTrackVariants {"trackLayout":"default","variant":"default"}: p-2 → --spacing-2
    - carouselTrackVariants {"trackLayout":"default","variant":"current-emphasis"}: px-6 → --spacing-6
    - carouselTrackVariants {"trackLayout":"default","variant":"current-emphasis"}: pt-5 → --spacing-5
    - carouselTrackVariants {"trackLayout":"default","variant":"current-emphasis"}: pb-7 → --spacing-7
    - carouselTrackVariants {"trackLayout":"rail","variant":"default"}: py-4 → --spacing-4
    - carouselTrackVariants {"trackLayout":"rail","variant":"current-emphasis"}: pt-6 → --spacing-6
    - carouselTrackVariants {"trackLayout":"rail","variant":"current-emphasis"}: pb-8 → --spacing-8
    - carouselVariants base: gap-4 → --spacing-4
    - carouselVariants base: font-sans → --font-sans
  - actions: false \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| null; One named Link or Button after the controls, available with any layout even when empty. Omit it or pass `null` or `false` for no slot. The consumer owns activation and focus if it disappears or becomes disabled. (components[] · packages/ui/src/molecules/carousel/types.ts)
  - coverflow: boolean; Recede and turn non-current, unfocused posters in a 3D rail. Flat in reduced motion and forced colors. Replaces the Pulso backing dimming, not the current-emphasis frame. Ignored on other layouts. (components[] · packages/ui/src/molecules/carousel/types.ts)
  - defaultValue: string; Initial uncontrolled identity; absence or an unknown identity resolves to the first item. Later changes do not reset the current item. (components[] · packages/ui/src/molecules/carousel/types.ts)
  - fadeEdges: boolean; Fade both horizontal edges of the rail. The fade clears when the viewport contains focus, in forced colors or when reduced transparency is requested. Ignored on other layouts. (components[] · packages/ui/src/molecules/carousel/types.ts)
  - hideScrollbar: boolean; Hide the rail's native scrollbar without disabling scrolling or navigation. Ignored on other layouts. (components[] · packages/ui/src/molecules/carousel/types.ts)
  - items: CarouselItem[]; Ordered slides with non-empty unique values and names. Invalid collections render safely empty. (components[] · packages/ui/src/molecules/carousel/types.ts)
  - label: string; Non-empty visible and accessible collection name, without repeating its role description. (components[] · packages/ui/src/molecules/carousel/types.ts)
  - messages: Partial<CarouselMessages>; Partial localizable dictionary. Each omitted or blank text falls back independently to English. (components[] · packages/ui/src/molecules/carousel/types.ts)
  - onValueChange: ((value: string) => void); One request for a changed identity per user navigation or settled scroll; never for prop updates. (components[] · packages/ui/src/molecules/carousel/types.ts)
  - trackLayout: enum (default, full-width, rail); Track spacing and scrollbar presentation. `rail` centers the current item, can reveal neighbors and keeps the platform scrollbar unless `hideScrollbar` is enabled. In Pulso, give the rail the available section width; only its header and progress use the inset content row. `full-width` always hides the scrollbar with native scrolling and inset focus. Only accepted rail navigation from previous/next or Arrow/Home/End keys scrolls smoothly; it stays instant under reduced motion. Initial positioning and resize corrections stay instant. (components[] · packages/ui/src/molecules/carousel/types.ts)
  - value: string; Controlled accepted identity. Missing or unknown identities resolve to the first available item. (components[] · packages/ui/src/molecules/carousel/types.ts)
  - variant: enum (current-emphasis, default); Visual treatment of the slides. `current-emphasis` reserves a border and frames the current slide with a brand border and glow. Without coverflow, the Pulso rail also dims neighboring TipCards' decorative backing, not their artwork, labels or focus. `full-width` resolves to `default`. (components[] · packages/ui/src/molecules/carousel/types.ts)
### ChipGroup
catalog[] · docs/catalog.json · @egdev/ui · molecule · ToggleGroup
- ChipGroup (components[] · packages/ui/src/molecules/chip-group/types.ts): Named single- or multiple-selection filters, not mandatory form radios.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - chipGroupVariants base: gap-2 → --spacing-2
  - defaultValue: string \| string[]; Initial uncontrolled selection; omission starts empty. Later changes do not reset it. Initial uncontrolled selections; omission starts empty. Later changes do not reset them. (components[] · packages/ui/src/molecules/chip-group/types.ts)
  - dir: enum (ltr, rtl); Text direction and logical horizontal arrow direction. (components[] · packages/ui/src/molecules/chip-group/types.ts)
  - disabled: boolean; Disables every item, preserving selection and dimming each item once, never the root. (components[] · packages/ui/src/molecules/chip-group/types.ts)
  - label: string; Required non-empty accessible group name; no visible heading is added. (components[] · packages/ui/src/molecules/chip-group/types.ts)
  - onValueChange: ((value: string) => void) \| ((value: string[]) => void); Next selection after activation, including an empty string when cleared; not prop updates. Next selections in activation order after user interaction only, including an empty array. (components[] · packages/ui/src/molecules/chip-group/types.ts)
  - options: ChipGroupOption[]; Choices in DOM and keyboard order. Empty arrays render an empty named group. Consumers own valid labels, unique values and selection validity; no repair is performed. (components[] · packages/ui/src/molecules/chip-group/types.ts)
  - type: enum (multiple, single); At most one selected filter; selecting it again clears the group. Independent filters; no selection is required. (components[] · packages/ui/src/molecules/chip-group/types.ts)
  - value: string \| string[]; Controlled selection; an empty string clears it. Omission leaves Radix uncontrolled. Controlled selections; an empty array clears them. Omission leaves Radix uncontrolled. (components[] · packages/ui/src/molecules/chip-group/types.ts)
### Collapsible
catalog[] · docs/catalog.json · @egdev/ui · molecule · Collapsible
- Collapsible (components[] · packages/ui/src/molecules/collapsible/types.ts): One independent in-flow disclosure, composed on the fixed Material Surface frame.
  - CollapsibleContent: Native presence boundary with an optional retained, closed-hidden subtree. Children: In-flow body; by default its native hidden shell/id remains while children unmount. Retained closed controls still participate in forms. Move focus before externally closing. className supports outer margin/self-alignment only, merged last; no id, hidden, ref, forceMount or asChild API. Opt-in regions need a name. Meaningful flow content; unmounted children remount on reopening and local state may reset. (components[].parts · packages/ui/src/molecules/collapsible/Collapsible.tsx)
  - CollapsibleHeader: Optional row placing independently owned actions outside the Trigger. Children: Optional unpainted row. className supports outer margin, width and parent placement only, merged last; no ref, role, tabIndex, inline appearance or asChild API. One Trigger or a native heading containing one Trigger. (components[].parts · packages/ui/src/molecules/collapsible/Collapsible.tsx)
  - CollapsibleTrigger: Native button; the React 18-compatible bridge connects only this public part's ref. (components[].parts · packages/ui/src/molecules/collapsible/Collapsible.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
  - children: ReactNode; One named Trigger/Content pair; nested Roots are independent. (components[] · packages/ui/src/molecules/collapsible/types.ts)
  - defaultOpen: boolean; Initial visibility only; unavailable in controlled mode, where open is authoritative. Initial visibility only; later changes do not reset the native state. (components[] · packages/ui/src/molecules/collapsible/types.ts)
  - disabled: boolean; Disable only Trigger activation, retaining visibility and enabled body controls. (components[] · packages/ui/src/molecules/collapsible/types.ts)
  - onOpenChange: ((open: boolean) => void) \| ((open: boolean) => void); Requests the next visibility without echoing mount or incoming prop updates. (components[] · packages/ui/src/molecules/collapsible/types.ts)
  - open: boolean; Owner-supplied visibility; do not switch control mode while mounted. Owner-supplied visibility; omit in uncontrolled mode and do not switch mode while mounted. (components[] · packages/ui/src/molecules/collapsible/types.ts)
### ColorSwatchGroup
catalog[] · docs/catalog.json · @egdev/ui · molecule · RadioGroup
- ColorSwatchGroup (components[] · packages/ui/src/molecules/color-swatch-group/types.ts): Named circular preset colors and an optional native picker coordinated by one consumer-owned value.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - badge base: rounded-full → --radius-full
    - customFrame base: rounded-full → --radius-full
    - customInput base: rounded-full → --radius-full
    - group size=md: gap-3 → --spacing-3
    - group size=sm: gap-2 → --spacing-2
    - item base: rounded-full → --radius-full
    - item base: p-0 → --spacing-0
    - legend base: text-label-default → --text-label-default
    - output hideValue=false: text-label-default → --text-label-default
    - patch base: rounded-full → --radius-full
    - ring base: rounded-full → --radius-full
    - root base: p-0 → --spacing-0
    - root base: font-sans → --font-sans
    - row size=md: gap-3 → --spacing-3
    - row size=sm: gap-2 → --spacing-2
    - spectrum base: rounded-full → --radius-full
  - customLabel: string; Localized accessible name for the separate native picker, visually hidden in the spectrum control; absent or blank omits it. (components[] · packages/ui/src/molecules/color-swatch-group/types.ts)
  - hideValue: boolean; Visually hides the group-level current-value output while retaining its polite announcement. (components[] · packages/ui/src/molecules/color-swatch-group/types.ts)
  - label: string; Nonblank localized visible legend, radio-group name and current-value prefix. (components[] · packages/ui/src/molecules/color-swatch-group/types.ts)
  - onValueChange: (value: string) => void; Requests a user-driven color change without normalizing or persisting it. (components[] · packages/ui/src/molecules/color-swatch-group/types.ts)
  - options: ColorSwatchGroupOption[]; Ordered named presets. Invalid colors, blank labels and later case-insensitive duplicates are skipped. (components[] · packages/ui/src/molecules/color-swatch-group/types.ts)
  - size: enum (md, sm); Circle and target size. sm uses the 32px patch step on the default spacing scale. (components[] · packages/ui/src/molecules/color-swatch-group/types.ts)
  - value: string; Authoritative #RRGGBB color, including colors not present among the presets. (components[] · packages/ui/src/molecules/color-swatch-group/types.ts)
### CommandPalette
catalog[] · docs/catalog.json · @egdev/ui · molecule · Dialog (native D4 combobox)
- CommandPalette (components[] · packages/ui/src/molecules/command-palette/types.ts): Modal command search; the consumer owns any global shortcut.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - paletteCategory base: font-display → --font-display
    - paletteCategory base: text-label-eyebrow → --text-label-eyebrow
    - paletteField base: gap-2.5 → --spacing
    - paletteField base: px-3 → --spacing-3
    - paletteField base: py-1.5 → --spacing
    - paletteInput base: font-sans → --font-sans
    - paletteInput base: text-body-default → --text-body-default
    - paletteInput base: forced-colors:focus-visible:outline-solid →
    - paletteInput base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - paletteInput base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - paletteInput base: forced-colors:focus-visible:outline-[color:Highlight] →
    - paletteList base: py-1.5 → --spacing
    - paletteMessage base: p-3 → --spacing-3
    - paletteMessage base: text-body-default → --text-body-default
    - paletteOverlay base: px-(--gutter) → --gutter
    - paletteOverlay base: pt-[12vh] → unresolved
    - palettePanel base: p-2 → --spacing-2
    - paletteRow base: gap-3 → --spacing-3
    - paletteRow base: p-3 → --spacing-3
    - paletteRow base: rounded-md → --radius-md
    - paletteRow base: font-sans → --font-sans
    - paletteRow base: text-body-default → --text-body-default
  - busy: boolean; Results are loading. (components[] · packages/ui/src/molecules/command-palette/types.ts)
  - children: ReactElement<unknown, string \| JSXElementConstructor<any>>; Optional focusable launcher. (components[] · packages/ui/src/molecules/command-palette/types.ts)
  - className: string; Panel width and max-width only; appearance overrides are unsupported. (components[] · packages/ui/src/molecules/command-palette/types.ts)
  - defaultOpen: boolean; Initial visibility. (components[] · packages/ui/src/molecules/command-palette/types.ts)
  - dismissLabel: string; Close button name. (components[] · packages/ui/src/molecules/command-palette/types.ts)
  - filtering: enum (builtin, none); Filtering mode. (components[] · packages/ui/src/molecules/command-palette/types.ts)
  - items: CommandPaletteItem[]; Ordered commands. (components[] · packages/ui/src/molecules/command-palette/types.ts)
  - label: string; Input and dialog name. (components[] · packages/ui/src/molecules/command-palette/types.ts)
  - messages: Partial<CommandPaletteMessages>; Localized messages. (components[] · packages/ui/src/molecules/command-palette/types.ts)
  - onOpenChange: ((open: boolean) => void); Requested visibility changes. (components[] · packages/ui/src/molecules/command-palette/types.ts)
  - onQueryChange: ((query: string) => void); User query changes. (components[] · packages/ui/src/molecules/command-palette/types.ts)
  - open: boolean; Controlled visibility. (components[] · packages/ui/src/molecules/command-palette/types.ts)
### CommunityCard
catalog[] · docs/catalog.json · @egdev/ui · molecule · —
- CommunityCard (components[] · packages/ui/src/molecules/community-card/types.ts): Passive named community card: a Material header band with the role line and the consumer mark, then the generated heading, free copy and the pinned action.
  - CommunityCardAction: Bottom-edge zone for the card's single supplied action; the card itself stays passive. Children: Bottom-edge zone for the card's single supplied action; the card itself stays passive. Exactly one consumer `Button` (optionally `asChild` with an anchor) or `Link`. Two competing actions are outside the contract; the action keeps its own events, focus ring and target. (components[].parts · packages/ui/src/molecules/community-card/CommunityCard.tsx)
  - CommunityCardMark: Decorative consumer mark slot on the trailing edge of the header band's top row. Children: Decorative consumer mark slot on the trailing edge of the header band's top row. Exactly one consumer-supplied, non-interactive mark element: a `CommunityCardMarkImage`, native image or custom wordmark, never an anchor, button or tab stop. Either named — `role="img"` with `aria-label`, or `img` with `alt` — so it joins the card content, or decorative — `img` with `alt=""` or `aria-hidden` — when the mark repeats the visible name, so the card is not announced twice. Non-image marks must fit within 153.6 × 51.2 CSS pixels without distortion; consumers own this constraint and the slot does not clip. Not type-enforced; rendered untouched. (components[].parts · packages/ui/src/molecules/community-card/CommunityCard.tsx)
  - CommunityCardMarkImage: Fits a native image inside `CommunityCardMark` using `object-contain`, the existing token-backed height and width caps, and the space available in the row. Supply a non-blank `src`, an explicit `alt` (empty for decoration), and positive safe integer intrinsic `width` and `height`. Invalid input renders no image. The part adds no paint of its own. Children: The sole, passive image inside CommunityCardMark. No children, native passthrough, ref or style overrides. (components[].parts · packages/ui/src/molecules/community-card/CommunityCard.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - communityCardBandVariants base: rounded-t-xl → --radius-xl
    - communityCardBandVariants base: [:root[data-eg-register=pulso]_&]:shadow-none → unresolved
    - communityCardBodyVariants base: gap-4 → --spacing-4
    - communityCardBodyVariants base: p-6 → --spacing-6
    - communityCardBodyVariants base: text-body-default → --text-body-default
    - communityCardBodyVariants base: min-[48rem]:p-8 → --spacing-8
    - communityCardBodyVariants base: [:root[data-eg-register=pulso]_&]:p-0 → --spacing-0
    - communityCardBodyVariants base: [:root[data-eg-register=pulso]_&>p]:font-sans → --font-sans
    - communityCardBodyVariants base: [:root[data-eg-register=pulso]_&>p]:font-(weight:--text-body-muted--font-weight) → --text-body-muted--font-weight
    - communityCardEyebrowVariants base: gap-2.5 → --spacing
    - communityCardEyebrowVariants base: font-display → --font-display
    - communityCardEyebrowVariants base: text-body-default → --text-body-default
    - communityCardEyebrowVariants base: font-(weight:--text-label-eyebrow--font-weight) → --text-label-eyebrow--font-weight
    - communityCardTitleVariants base: font-display → --font-display
    - communityCardTitleVariants base: text-title-section → --text-title-section
    - communityCardTitleVariants base: [:root[data-eg-register=pulso]_&]:text-heading-section → --text-heading-section
    - communityCardTopRowVariants base: gap-3 → --spacing-3
    - communityCardTopRowVariants base: px-6 → --spacing-6
    - communityCardTopRowVariants base: py-4 → --spacing-4
    - communityCardTopRowVariants base: min-[48rem]:px-8 → --spacing-8
    - communityCardTopRowVariants base: min-[48rem]:py-5 → --spacing-5
    - communityCardTopRowVariants base: [:root[data-eg-register=pulso]_&]:gap-4 → --spacing-4
    - communityCardTopRowVariants base: [:root[data-eg-register=pulso]_&]:p-0 → --spacing-0
    - communityCardVariants base: gap-0 → --spacing-0
    - communityCardVariants base: [:root[data-eg-register=pulso]_&]:gap-4 → --spacing-4
    - communityCardVariants base: [:root[data-eg-register=pulso]_&]:p-6 → --spacing-6
    - communityCardVariants base: [@media(width>760px)]:[:root[data-eg-register=pulso]_&]:p-8 → --spacing-8
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/community-card/useCommunityCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/community-card/useCommunityCard.ts; see Surface anatomy
  - children: ReactNode; Free descriptive copy in reading order: paragraphs and phrasing content, never headings or interactive content. Direct CommunityCardMark children are hoisted into the header band's top row; a CommunityCardAction child stays in the body flow where it is placed. (components[] · packages/ui/src/molecules/community-card/types.ts)
  - className: string; Outer layout only (grid placement, margin, width); appearance stays with the recipes. (components[] · packages/ui/src/molecules/community-card/types.ts)
  - eyebrow: string; Optional relationship line above the name. Visually limited to two lines; the full text remains in the DOM. Whitespace-only renders nothing and the top row collapses to the mark when supplied. (components[] · packages/ui/src/molecules/community-card/types.ts)
  - level: enum (2, 3, 4, 5, 6); Native heading rank only; the display typography never follows the rank. (components[] · packages/ui/src/molecules/community-card/types.ts)
  - title: string; Visible community name and the complete article name. Blank or whitespace-only titles warn in development and render nothing, because an unnamed article is never promised. (components[] · packages/ui/src/molecules/community-card/types.ts)
### DetailHeader
catalog[] · docs/catalog.json · @egdev/ui · molecule · —
- DetailHeader (components[] · packages/ui/src/molecules/detail-header/types.ts): Opening block of a detail page: the heading block, then its facts, tags and external links.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - detailHeaderLinksVariants base: gap-x-6 → --spacing-6
    - detailHeaderLinksVariants base: gap-y-3 → --spacing-3
    - detailHeaderLinksVariants base: p-0 → --spacing-0
    - detailHeaderMetaEntryVariants base: gap-1 → --spacing-1
    - detailHeaderMetaVariants base: gap-x-8 → --spacing-8
    - detailHeaderMetaVariants base: gap-y-4 → --spacing-4
    - detailHeaderTagsVariants base: gap-1.5 → --spacing
    - detailHeaderTagsVariants base: p-0 → --spacing-0
    - detailHeaderTermVariants base: font-display → --font-display
    - detailHeaderTermVariants base: text-label-eyebrow → --text-label-eyebrow
    - detailHeaderValueVariants base: font-sans → --font-sans
    - detailHeaderValueVariants base: text-body-default → --text-body-default
    - detailHeaderVariants base: gap-6 → --spacing-6
  - eyebrow: SectionHeaderText; Optional context line before the title, typically the kind of content such as post, article or event. A blank or decorative-only value is omitted. (components[] · packages/ui/src/molecules/detail-header/types.ts)
  - lede: SectionHeaderText; Optional introductory paragraph after the title. A blank or decorative-only value is omitted, never a placeholder. (components[] · packages/ui/src/molecules/detail-header/types.ts)
  - level: enum (1, 2, 3, 4, 5, 6); Native heading rank of the page title, never a typography selector: the title keeps its section-scale look at every rank. A runtime value outside 1 to 6 resolves to 1. (components[] · packages/ui/src/molecules/detail-header/types.ts)
  - links: DetailHeaderLink[]; Ordered external destinations, rendered as a named list of links that open in a new tab. Entries with a blank label or an unsafe destination are omitted with a development warning; absent, empty and all-invalid input renders no list. (components[] · packages/ui/src/molecules/detail-header/types.ts)
  - messages: Partial<DetailHeaderMessages>; Localized accessible names of the two lists: tags falls back to Tags and links to Links. A missing key keeps its default, and a blank key warns in development and uses its default. (components[] · packages/ui/src/molecules/detail-header/types.ts)
  - metadata: DetailHeaderMetadataItem[]; Ordered facts about the content, rendered as a description list after the heading block. Entries with a blank label or value are omitted with a development warning; absent, empty and all-invalid input renders no list. (components[] · packages/ui/src/molecules/detail-header/types.ts)
  - newTabText: string; Localized notice appended, after one space, to the accessible name of every link, for example "Repository (opens in a new tab)". Blank input warns in development and uses the default. (components[] · packages/ui/src/molecules/detail-header/types.ts)
  - tags: string[]; Ordered short labels, rendered as a named list of non-interactive pills. Blank entries are omitted with a development warning and duplicates both render; absent, empty and all-invalid input renders no list. (components[] · packages/ui/src/molecules/detail-header/types.ts)
  - title: SectionHeaderText; Required page title, rendered by SectionHeader as the page heading. Plain text or ordered language-tagged runs that keep their own lang and decorative separators. A blank or decorative-only title warns in development and renders nothing: no heading, facts, tags or links. (components[] · packages/ui/src/molecules/detail-header/types.ts)
### Dialog
catalog[] · docs/catalog.json · @egdev/ui · molecule · Dialog
- Dialog (components[] · packages/ui/src/molecules/dialog/types.ts): Modal root; Radix owns visibility and focus.
  - DialogClose: Explicit close action. (components[].parts · packages/ui/src/molecules/dialog/Dialog.tsx)
  - DialogContent: Modal panel with an owned title and optional description. A connected, positioned, non-scrolling host bounds container-scoped paint; without one the portal uses body. A custom host does not localize Radix modality, which remains document-wide. Render after the host ref is ready and close before replacing or removing it. Viewport scope under a host is subject to ancestor clipping and fixed-position containing blocks. Sheets may fill that boundary, clamp the title and move actions to the header independently. For a clamped title, supply a visible, keyboard-, pointer- and touch-accessible route to its full text. A sufficiently sized host keeps the header fixed while the body scrolls; otherwise an opted-in clamp or header actions may make the overlay scroll. Supply manageable actions and enough space for the complete targets and focus rings, including between wrapped controls. (components[].parts · packages/ui/src/molecules/dialog/Dialog.tsx)
  - DialogTrigger: Optional native or slotted disclosure button. (components[].parts · packages/ui/src/molecules/dialog/Dialog.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
  - children: ReactNode; Composed Trigger and Content. (components[] · packages/ui/src/molecules/dialog/types.ts)
  - defaultOpen: boolean; Initial uncontrolled visibility. (components[] · packages/ui/src/molecules/dialog/types.ts)
  - onOpenChange: ((open: boolean) => void); Requested visibility changes. (components[] · packages/ui/src/molecules/dialog/types.ts)
  - open: boolean; Controlled visibility. (components[] · packages/ui/src/molecules/dialog/types.ts)
  - pending: boolean; Locks this dialog's owned dismissal controls and marks its content busy while an action is in flight. Consumers synchronously prevent the initiating close, guard duplicate starts, and provide visible progress, recovery and any needed announcement outside the busy subtree; aria-busy is not an announcement. An outside-host pointer press can move focus to body without closing; Tab re-enters through Radix's active trap. Controlled close and unmount remain possible. (components[] · packages/ui/src/molecules/dialog/types.ts)
### EmptyState
catalog[] · docs/catalog.json · @egdev/ui · molecule · —
- EmptyState (components[] · packages/ui/src/molecules/empty-state/types.ts): A passive empty state: a native heading, an optional explanation and pictogram, and one supplied action.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - emptyStateActionsVariants base: gap-2 → --spacing-2
    - emptyStateDescriptionVariants base: font-sans → --font-sans
    - emptyStateDescriptionVariants base: text-body-default → --text-body-default
    - emptyStateTitleVariants base: font-sans → --font-sans
    - emptyStateTitleVariants base: text-heading-small → --text-heading-small
    - emptyStateVariants base: gap-3 → --spacing-3
    - emptyStateVariants base: px-4 → --spacing-4
    - emptyStateVariants base: py-8 → --spacing-8
    - emptyStateVariants base: text-center → unresolved
    - emptyStateVariants base: font-sans → --font-sans
  - actions: boolean \| EmptyStateActions \| null; One recovery action: a single Button (including asChild) or Link, rendered unchanged and never cloned. Undefined, null and booleans omit the actions area. Arrays, fragments, wrappers, groups and a second action are unsupported, and JSX type erasure cannot enforce component identity. Prefer a Button, or a Button asChild around an anchor, where a 44px touch target matters: a bare Link's hit area is only its text line. (components[] · packages/ui/src/molecules/empty-state/types.ts)
  - description: string; Short plain-text explanation after the title, never rich or interactive content. Omitted when absent, empty, whitespace-only or not a string. (components[] · packages/ui/src/molecules/empty-state/types.ts)
  - icon: enum (alert, arrow-down, arrow-left, arrow-right, arrow-up-right, bell, bookmark, bot, calendar, check, chevron-down, circle-alert, circle-check, close, compass, copy, discord, download, external-link, flask, github, grip, hammer, inbox, info, instagram, keyboard, layout-grid, lightbulb, linkedin, log-out, menu, minus, palette, panel-left-close, panel-left-open, pause, pencil, play, plug, plus, radio, refresh-cw, search, send, settings, shuffle, terminal, tiktok, trash, twitch, upload, user, users, x, youtube); Decorative pictogram from the closed system icon set, rendered by the component before the title at the lg preset and hidden from assistive technology. No wrapper renders when absent. It never carries meaning alone: the title does. (components[] · packages/ui/src/molecules/empty-state/types.ts)
  - level: enum (2, 3, 4, 5, 6); Native heading rank only, from 2 to 6 and never h1, which belongs to the page header; the heading typography never follows the rank. Any other value falls back to 3 without a warning. (components[] · packages/ui/src/molecules/empty-state/types.ts)
  - title: string; Visible plain-text heading naming the state, never a native tooltip. Consumer-owned copy and language: there is no built-in text. A blank, whitespace-only or non-string title warns in development and renders nothing, so a state is never left unnamed. (components[] · packages/ui/src/molecules/empty-state/types.ts)
### Field
catalog[] · docs/catalog.json · @egdev/ui · molecule · Label + Slot
- Field (components[] · packages/ui/src/molecules/field/types.ts): Label and descriptions for one consumer-owned control, independent of any form library.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - fieldCounterVariants base: text-label-default → --text-label-default
    - fieldFooterRowVariants base: gap-2 → --spacing-2
    - fieldLabelRowVariants base: gap-2 → --spacing-2
    - fieldReadoutVariants base: text-label-default → --text-label-default
    - fieldVariants base: font-sans → --font-sans
    - fieldVariants layout=stacked: gap-1.5 → --spacing
    - fieldVariants layout=choice: gap-x-2 → --spacing-2
    - fieldVariants layout=choice: gap-y-1 → --spacing-1
    - fieldVariants layout=choice-trailing: gap-x-4 → --spacing-4
    - fieldVariants layout=choice-trailing: gap-y-1 → --spacing-1
  - aside: ReactNode; Secondary description content, visible even with an error. Interactive content stays separately focusable after the control; never put the only route to an action here. (components[] · packages/ui/src/molecules/field/types.ts)
  - children: ReactElement<unknown, string \| JSXElementConstructor<any>>; Exactly one compatible control element; no Fragment. Stacked supports Input, Textarea, Select, Slider, Checkbox, Switch and ShortcutRecorder. Choice layouts are for Checkbox or Switch. Slot preserves child-first description ids and explicit child aria-invalid precedence. With an error, omit aria-invalid entirely or supply true/'true'; explicit undefined, null, false and other conflicting values are unsupported. Slider also needs its own label. (components[] · packages/ui/src/molecules/field/types.ts)
  - counter: FieldCounter; Consumer-derived length and limit, shown alone on the stacked bottom row; never invents an error. (components[] · packages/ui/src/molecules/field/types.ts)
  - error: string; Consumer validation message; a non-empty string marks the compatible control invalid. No live announcement or validation logic; an empty string is treated as absent. (components[] · packages/ui/src/molecules/field/types.ts)
  - hideLabel: boolean; Keep the required label accessible while removing it from visual layout. (components[] · packages/ui/src/molecules/field/types.ts)
  - hint: string; Help text; replaced by a non-empty error. Omitted when absent or empty. (components[] · packages/ui/src/molecules/field/types.ts)
  - hintTone: enum (description, info, success, warning); Presentation of the hint only; a non-empty error always takes precedence. No tone changes control validity or creates a live region. (components[] · packages/ui/src/molecules/field/types.ts)
  - label: string; Required control name, even when visually hidden. (components[] · packages/ui/src/molecules/field/types.ts)
  - layout: enum (choice, choice-trailing, stacked); Label above the control, or beside a Checkbox/Switch. Choice omits readout and counter. Choice-trailing places the label and message before the control. (components[] · packages/ui/src/molecules/field/types.ts)
  - readout: string; Visible current value in a linked output; omitted in either choice layout or when absent. (components[] · packages/ui/src/molecules/field/types.ts)
### GaugeGroup
catalog[] · docs/catalog.json · @egdev/ui · molecule · — (native group and meters)
- GaugeGroup (components[] · packages/ui/src/molecules/gauge-group/types.ts): Independent passive measurements with a decorative concentric diagram.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - groupCenterVariants base: text-label-default → --text-label-default
    - groupCenterVariants base: font-sans → --font-sans
    - groupFrameVariants base: p-0 → --spacing-0
    - groupFrameVariants base: rounded-[var(--radius-full)] → --radius-full
    - groupFrameVariants base: [box-shadow:none] → unresolved
    - groupListVariants base: p-0 → --spacing-0
    - groupListVariants base: gap-2 → --spacing-2
    - groupPositionVariants base: text-label-default → --text-label-default
    - groupRootVariants base: gap-3 → --spacing-3
    - groupRootVariants base: font-sans → --font-sans
    - groupRowVariants base: gap-2 → --spacing-2
    - groupRowVariants base: text-body-default → --text-body-default
    - groupValueVariants base: text-body-default → --text-body-default
  - center: ReactNode; Decorative, non-interactive content already represented in the readings. (components[] · packages/ui/src/molecules/gauge-group/types.ts)
  - decorative: boolean; Renders only the diagram as phrasing content hidden from assistive technology, without the list, meters or group name, so it is valid inside an action such as Pressable. The label is still validated but not exposed: the action's accessible name must summarize the readings that matter. (components[] · packages/ui/src/molecules/gauge-group/types.ts)
  - density: enum (compact, default); Controls the radial gap between rings. Compact uses half the stroke without changing the diameter. (components[] · packages/ui/src/molecules/gauge-group/types.ts)
  - hideList: boolean; Visually hides the readings list without removing it or its cues from the accessibility tree. (components[] · packages/ui/src/molecules/gauge-group/types.ts)
  - items: GaugeGroupItems; One to three independent ordered readings. (components[] · packages/ui/src/molecules/gauge-group/types.ts)
  - label: string; Required non-empty collection name. (components[] · packages/ui/src/molecules/gauge-group/types.ts)
  - size: number \| GaugeGroupSize; Preset or finite positive CSS-pixel diameter, including fractions and without a cap. Invalid numeric diameters fall back to the md preset. (components[] · packages/ui/src/molecules/gauge-group/types.ts)
### LanguageSwitcher
catalog[] · docs/catalog.json · @egdev/ui · molecule · None (native anchors; Cluster uses Slot)
- LanguageSwitcher (components[] · packages/ui/src/molecules/language-switcher/types.ts): A named pair of localized native destinations; the host owns the active locale and the URLs.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - languageSwitcherLabelVariants base: gap-1 → --spacing-1
    - languageSwitcherLinkVariants base: [:root[data-eg-register=pulso]_.eg-language-switcher_&]:shadow-none → unresolved
    - languageSwitcherLinkVariants base: [@media_(not_(forced-colors:active))]:[:root[data-eg-register=pulso]_.eg-language-switcher_&:focus-visible]:shadow-[var(--shadow-focus)] → --shadow-focus
    - languageSwitcherLinkVariants base: forced-colors:[:root[data-eg-register=pulso]_.eg-language-switcher_&]:text-[color:LinkText] → unresolved
    - languageSwitcherListVariants base: p-1 → --spacing-1
    - languageSwitcherVariants base: [:root[data-eg-register=pulso]_&]:shadow-none → unresolved
    - languageSwitcherVariants base: forced-colors:[:root[data-eg-register=pulso]_&]:text-[color:CanvasText] → unresolved
  - hideLabel: boolean; Visually hides both locale names without changing the links' accessible names, and omits the current check. Supply decorative artwork for both destinations in this mode. (components[] · packages/ui/src/molecules/language-switcher/types.ts)
  - items: readonly [LanguageSwitcherItem, LanguageSwitcherItem]; Ordered pair of distinct destinations. Invalid or ambiguous destination data renders no group. (components[] · packages/ui/src/molecules/language-switcher/types.ts)
  - label: string; Localized, nonblank accessible name of the group. (components[] · packages/ui/src/molecules/language-switcher/types.ts)
### ListItem
catalog[] · docs/catalog.json · @egdev/ui · molecule · Slot
- ListItem (components[] · packages/ui/src/molecules/list-item/types.ts): Generic content item; the host supplies visible status text and independent actions.
  - ListItemActions: Independent trailing controls; no item-wide activation or primary navigation region. At default tokens, adjacent sm/md IconButtons need gap-6 and sm/sm need gap-7 from the consumer. Children: Compound div attributes. className supports local alignment, placement and width constraints, not appearance, hidden content or reordering. No ref, own role or tab stop is exposed. (components[].parts · packages/ui/src/molecules/list-item/ListItem.tsx)
  - ListItemBody: Leading content, optional host handle and passive media grouping. Children: Compound div attributes. className supports local alignment, placement and width constraints, not appearance, hidden content or reordering. No ref, own role or tab stop is exposed. (components[].parts · packages/ui/src/molecules/list-item/ListItem.tsx)
  - ListItemContent: Flexible readable content; never automatically clamped or hidden. Children: Compound div attributes. className supports local alignment, placement and width constraints, not appearance, hidden content or reordering. No ref, own role or tab stop is exposed. (components[].parts · packages/ui/src/molecules/list-item/ListItem.tsx)
  - ListItemFooter: Wrapping metadata/action band for card and compact compositions. Children: Compound div attributes. className supports local alignment, placement and width constraints, not appearance, hidden content or reordering. No ref, own role or tab stop is exposed. (components[].parts · packages/ui/src/molecules/list-item/ListItem.tsx)
  - ListItemLeading: Optional editorial leading zone: a dated time stamp, index or short label; no controls. Children: Compound div attributes. className supports local alignment, placement and width constraints, not appearance, hidden content or reordering. No ref, own role or tab stop is exposed. (components[].parts · packages/ui/src/molecules/list-item/ListItem.tsx)
  - ListItemMedia: Passive square thumbnail well; consumers own image alt and poster content. Children: Compound div attributes. className supports local alignment, placement and width constraints, not appearance, hidden content or reordering. No ref, own role or tab stop is exposed. (components[].parts · packages/ui/src/molecules/list-item/ListItem.tsx)
  - ListItemMeta: Non-interactive context and visible status text. Children: Compound div attributes. className supports local alignment, placement and width constraints, not appearance, hidden content or reordering. No ref, own role or tab stop is exposed. (components[].parts · packages/ui/src/molecules/list-item/ListItem.tsx)
  - ListItemTitle: Editorial row title; level picks the native heading rank h2–h6 independently of typography. Children: Editorial title zone: renders a real h2–h6 chosen by level, forwards native heading attributes for that element and merges className last for local placement. No ref, own role or tab stop. One heading text node; the consumer supplies a rank that fits the surrounding outline. (components[].parts · packages/ui/src/molecules/list-item/ListItem.tsx)
  - ListItemTrailing: Optional editorial trailing zone: a decorative icon or readable text such as a duration. Children: Compound div attributes. className supports local alignment, placement and width constraints, not appearance, hidden content or reordering. No ref, own role or tab stop is exposed. (components[].parts · packages/ui/src/molecules/list-item/ListItem.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - listItemVariants base: gap-3 → --spacing-3
    - listItemVariants base: p-4 → --spacing-4
    - listItemVariants base: rounded-lg → --radius-lg
    - listItemVariants base: font-sans → --font-sans
    - listItemVariants base: data-[variant=compact]:p-3 → --spacing-3
    - listItemVariants base: data-[variant=compact]:gap-2 → --spacing-2
    - listItemVariants base: data-[variant=compact]:rounded-md → --radius-md
    - listItemVariants base: data-[variant=row]:p-3 → --spacing-3
    - listItemVariants base: data-[variant=row]:rounded-md → --radius-md
    - listItemVariants base: data-[variant=editorial-divided]:data-[state=default]:shadow-none → unresolved
    - listItemVariants base: data-[variant=editorial-divided]:data-[state=default]:rounded-none → --radius-none
    - listItemVariants base: data-[state=default]:data-[variant=editorial-divided]:[&:is(a)]:hover:ps-[calc(var(--space-4)+var(--space-2))] → --space-4, --space-2
    - listItemVariants base: data-[state=default]:data-[variant=editorial-divided]:[&:is(a)]:hover:pe-[calc(var(--space-4)-var(--space-2))] → --space-4, --space-2
    - listItemVariants base: data-[variant=editorial]:[&:is(a)]:focus-visible:shadow-focus → --shadow-focus
    - listItemVariants base: data-[variant=editorial-divided]:[&:is(a)]:focus-visible:shadow-focus → --shadow-focus
    - listItemVariants base: data-[state=new]:shadow-[var(--shadow-edge-strong),var(--shadow-elev-2)] → --shadow-edge-strong, --shadow-elev-2
    - listItemVariants base: data-[state=done]:shadow-none → unresolved
    - listItemVariants base: data-[state=off]:shadow-none → unresolved
    - listItemVariants base: data-[state=empty]:shadow-none → unresolved
    - listItemVariants base: data-[state=empty]:text-label-default → --text-label-default
    - listItemVariants base: data-[state=empty]:focus-visible:shadow-focus → --shadow-focus
    - listItemVariants editorialRow=true: [:root[data-eg-register=pulso]_&.eg-list-item[data-variant=editorial][data-state=default]]:shadow-none → unresolved
    - listItemVariants editorialRow=true: [@media_(not_(forced-colors:active))]:[:root[data-eg-register=pulso]_&.eg-list-item[data-variant=editorial][data-state=default]:is(a):focus-visible]:shadow-[var(--shadow-focus)] → --shadow-focus
    - listItemVariants editorialRow=true: forced-colors:[:root[data-eg-register=pulso]_&.eg-list-item[data-variant=editorial][data-state=default]]:text-[color:CanvasText] → unresolved
    - listItemVariants editorialRow=true: forced-colors:[:root[data-eg-register=pulso]_&.eg-list-item[data-variant=editorial][data-state=default]:is(a)]:text-[color:LinkText] → unresolved
    - listItemVariants editorialRow=true: forced-colors:[:root[data-eg-register=pulso]_&.eg-list-item[data-variant=editorial][data-state=default]:is(a):focus-visible]:shadow-none → unresolved
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
  - asChild: boolean; Merge onto one child through Radix Slot. Populated children remain non-focusable containers; editorial values additionally accept one anchor child for a whole-row link. Merge onto one child through Radix Slot. Editorial values accept one anchor child so the whole row is a single link; keep ListItemActions out of that anchor. Merge onto one native button or anchor; its child owns type, disabled, href and activation. (components[] · packages/ui/src/molecules/list-item/types.ts)
  - children: ReactNode \| ReactElement<unknown, string \| JSXElementConstructor<any>>; Populated item composition; use compound parts for readable content and independent controls. One non-focusable li, article or div containing the entire populated composition. One native action with phrasing content only; no compound div parts or nested controls. (components[] · packages/ui/src/molecules/list-item/types.ts)
  - size: enum (md, sm); Editorial row density only; card, compact, row and empty ignore it. Inert for the empty presentation, which normalizes to card. (components[] · packages/ui/src/molecules/list-item/types.ts)
  - status: enum (default, done, dragging, empty, failed, new, off); Host-selected condition, never selection or disabled semantics. Empty presentation requires a single native action and visible creation text. (components[] · packages/ui/src/molecules/list-item/types.ts)
  - variant: enum (card, compact, editorial, editorial-divided, row); Arrangement and density; content preserves DOM order and wraps. Empty actions support card only; invalid runtime combinations normalize to card. (components[] · packages/ui/src/molecules/list-item/types.ts)
### Menu
catalog[] · docs/catalog.json · @egdev/ui · molecule · DropdownMenu
- Menu (components[] · packages/ui/src/molecules/menu/types.ts): Data-driven dropdown action menu with Radix-owned state, keyboard, focus, ARIA and portals.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - menuHeaderVariants base: gap-3 → --spacing-3
    - menuHeaderVariants base: p-2.5 → --spacing
    - menuHeaderVariants base: pb-3 → --spacing-3
    - menuItemVariants base: gap-3 → --spacing-3
    - menuItemVariants base: px-3 → --spacing-3
    - menuItemVariants base: py-2.25 → --spacing
    - menuItemVariants base: rounded-md → --radius-md
    - menuItemVariants base: text-label-default → --text-label-default
    - menuItemVariants base: forced-colors:focus-visible:outline-solid →
    - menuItemVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - menuItemVariants base: forced-colors:focus-visible:-outline-offset-(--focus-width) → --focus-width
    - menuItemVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - menuLabelVariants base: px-3 → --spacing-3
    - menuLabelVariants base: pt-2 → --spacing-2
    - menuLabelVariants base: pb-1 → --spacing-1
    - menuLabelVariants base: font-display → --font-display
    - menuLabelVariants base: text-meta → --text-meta
    - menuShortcutVariants base: pl-3 → --spacing-3
    - menuVariants base: p-2 → --spacing-2
    - menuVariants base: font-sans → --font-sans
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'full' }) · packages/ui/src/molecules/menu/types.ts; see Surface anatomy
    - surfaceVariants({ tone: 'overlay', padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/menu/useMenu.ts; see Surface anatomy
  - align: enum (center, end, start); Alignment along the preferred side. (components[] · packages/ui/src/molecules/menu/types.ts)
  - children: ReactElement<unknown, string \| JSXElementConstructor<any>>; One named focusable element that spreads props and forwards its ref. (components[] · packages/ui/src/molecules/menu/types.ts)
  - className: string; Layout-safe Content additions, such as a larger min-width; appearance overrides are unsupported. (components[] · packages/ui/src/molecules/menu/types.ts)
  - defaultOpen: boolean; Initial uncontrolled visibility; subsequent updates do not control it. (components[] · packages/ui/src/molecules/menu/types.ts)
  - header: ReactNode; Non-interactive context before the entries; absent means no header. (components[] · packages/ui/src/molecules/menu/types.ts)
  - items: MenuEntry[]; Ordered entries with unique ids and non-empty labels where applicable. (components[] · packages/ui/src/molecules/menu/types.ts)
  - onNavigate: ((item: MenuLinkItem, event: MouseEvent<HTMLAnchorElement, MouseEvent>) => void); Link activation before native navigation; preventDefault supports client-side routing. (components[] · packages/ui/src/molecules/menu/types.ts)
  - onOpenChange: ((open: boolean) => void); Visibility request caused by user interaction, not mounting or incoming props. (components[] · packages/ui/src/molecules/menu/types.ts)
  - open: boolean; Controlled visibility; omission leaves Radix in control. (components[] · packages/ui/src/molecules/menu/types.ts)
  - side: enum (bottom, left, right, top); Preferred side, adjusted by Radix collision handling. (components[] · packages/ui/src/molecules/menu/types.ts)
### MeterRow
catalog[] · docs/catalog.json · @egdev/ui · molecule · Progress (via ProgressBar)
- MeterRow (components[] · packages/ui/src/molecules/meter-row/types.ts): Passive labelled task-progress composition with one semantic indicator.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - meterRowHeaderVariants base: gap-x-3 → --spacing-3
    - meterRowHeaderVariants base: gap-y-1 → --spacing-1
    - meterRowHelpVariants base: text-label-default → --text-label-default
    - meterRowHelpVariants base: font-[var(--text-body-muted--font-weight)] → --text-body-muted--font-weight
    - meterRowKeyVariants base: rounded-full → --radius-full
    - meterRowLabelGroupVariants base: gap-2 → --spacing-2
    - meterRowLabelVariants base: text-label-default → --text-label-default
    - meterRowValueVariants base: text-label-default → --text-label-default
    - meterRowVariants base: gap-2 → --spacing-2
    - meterRowVariants base: font-sans → --font-sans
  - help: string; Persistent plain-text explanation linked to the indicator. Absent or whitespace-only help is omitted; this is not form guidance, a tooltip, an error or the numeric readout. (components[] · packages/ui/src/molecules/meter-row/types.ts)
  - label: string; Required non-empty visible task/goal name and sole progressbar accessible name. (components[] · packages/ui/src/molecules/meter-row/types.ts)
  - messages: Partial<MeterRowMessages>; Localizable built-in text. Omitted indeterminate entries resolve to In progress. Supplied phrases must be non-empty; no locale-aware number formatting is built in. (components[] · packages/ui/src/molecules/meter-row/types.ts)
  - value: number; Required task percent. Finite values clamp to 0–100 with decimals preserved; NaN and infinities mean indeterminate progress, not unavailable data or zero. (components[] · packages/ui/src/molecules/meter-row/types.ts)
  - valueText: string; Non-empty coherent completion equivalent, visible and accessible. Finite values otherwise derive normalized decimal percent text; ignored during indeterminate progress. (components[] · packages/ui/src/molecules/meter-row/types.ts)
  - variant: enum (default, muted); Brand or muted comparison-task family for the bar and decorative key, never disabled state. (components[] · packages/ui/src/molecules/meter-row/types.ts)
### ModuleCard
catalog[] · docs/catalog.json · @egdev/ui · molecule · —
- ModuleCard (components[] · packages/ui/src/molecules/module-card/types.ts): Passive named module summary with independent consumer-owned controls.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - bandBodyVariants base: gap-4 → --spacing-4
    - bandBodyVariants base: pt-5 → --spacing-5
    - bandBodyVariants base: px-6 → --spacing-6
    - bandBodyVariants base: pb-6 → --spacing-6
    - bandHeadVariants base: rounded-t-xl → --radius-xl
    - bandHeadVariants base: py-3.5 → --spacing
    - bandHeadVariants base: px-6 → --spacing-6
    - moduleCardActionsVariants base: gap-2 → --spacing-2
    - moduleCardActionsVariants base: last:rounded-b-xl → --radius-xl
    - moduleCardActionsVariants banded=true: px-6 → --spacing-6
    - moduleCardActionsVariants banded=true: pb-5 → --spacing-5
    - moduleCardActionsVariants banded=true: group-data-[tone=overlay]/module-card:px-5 → --spacing-5
    - moduleCardBandOverlayVariants base: group-data-[tone=overlay]/module-card:px-5 → --spacing-5
    - moduleCardBodyVariants base: gap-3 → --spacing-3
    - moduleCardBodyVariants base: font-sans → --font-sans
    - moduleCardBodyVariants base: text-body-default → --text-body-default
    - moduleCardBodyVariants base: last:rounded-b-xl → --radius-xl
    - moduleCardFootVariants base: gap-2 → --spacing-2
    - moduleCardFootVariants base: font-sans → --font-sans
    - moduleCardFootVariants base: text-label-default → --text-label-default
    - moduleCardFootVariants banded=true: shadow-none → unresolved
    - moduleCardFootVariants banded=true: rounded-b-xl → --radius-xl
    - moduleCardFootVariants banded=true: py-2.5 → --spacing
    - moduleCardFootVariants banded=true: ps-6 → --spacing-6
    - moduleCardFootVariants banded=true: pe-3 → --spacing-3
    - moduleCardFootVariants banded=true: group-data-[tone=overlay]/module-card:px-5 → --spacing-5
    - moduleCardHeadVariants base: gap-2.5 → --spacing
    - moduleCardNameVariants banded=true: font-display → --font-display
    - moduleCardNameVariants banded=true: text-heading-small → --text-heading-small
    - moduleCardNameVariants banded=false: font-sans → --font-sans
    - moduleCardNameVariants banded=false: text-cta-label → --text-cta-label
    - moduleCardVariants base: gap-4 → --spacing-4
    - moduleCardVariants base: p-5 → --spacing-5
    - moduleCardVariants base: font-sans → --font-sans
    - moduleCardVariants base: data-[variant=banded]:gap-0 → --spacing-0
    - moduleCardVariants base: data-[variant=banded]:p-0 → --spacing-0
    - moduleCardVariants base: data-[state=stopped]:shadow-none → unresolved
    - surfaceVariants({             tone: effectiveTone === 'overlay' ? 'surface-1' : 'surface-0',             elevation: 0,             padding: 'none',             radius: 'none'           }) · packages/ui/src/molecules/module-card/useModuleCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'overlay', padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/module-card/useModuleCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/module-card/useModuleCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/module-card/useModuleCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-3', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/module-card/useModuleCard.ts; see Surface anatomy
  - actions: ReactNode; One or two supplied Button/Link controls. Absent/null/boolean omits the wrapper. One or two meaningful recovery Button/Link elements; null/boolean/empty fragments are unsupported. One or two meaningful Start/enable/details controls; null/boolean/empty fragments are unsupported. (components[] · packages/ui/src/molecules/module-card/types.ts)
  - children: ReactNode; Meaningful free body; error content explains the problem. Consumers own figures and related controls. (components[] · packages/ui/src/molecules/module-card/types.ts)
  - footer: ReactNode; Supplementary metadata and at most one utility control; never the primary actions. Omitted when absent/null/boolean. (components[] · packages/ui/src/molecules/module-card/types.ts)
  - icon: ReactNode; Optional decorative pictogram; no controls or sole identity text. Absent/null/boolean omits the wrapper. (components[] · packages/ui/src/molecules/module-card/types.ts)
  - level: enum (1, 2, 3, 4, 5, 6); Native heading rank only; typography follows variant. (components[] · packages/ui/src/molecules/module-card/types.ts)
  - messages: Partial<ModuleCardMessages>; Partial status dictionary; omitted or blank keys fall back to Ready / Needs attention / Stopped. (components[] · packages/ui/src/molecules/module-card/types.ts)
  - status: enum (default, error, stopped); Consumer-selected presentation; no automatic transitions or announcements. Error presentation keeps the selected Material and requires meaningful recovery actions. Unpainted dashed stopped presentation; does not disable descendants. (components[] · packages/ui/src/molecules/module-card/types.ts)
  - title: string; Visible non-empty heading and complete article name. Blank titles warn in development and render nothing. (components[] · packages/ui/src/molecules/module-card/types.ts)
  - tone: enum (overlay, surface-1); Surface material; overlay requires a genuinely floating host. Stopped cards support only surface-1 input, then reset its paint. (components[] · packages/ui/src/molecules/module-card/types.ts)
  - variant: enum (banded, default); Regular card or tonal bands, independent of status. Stopped cards support only the regular variant; untyped conflicts normalize to default. (components[] · packages/ui/src/molecules/module-card/types.ts)
### NavList
catalog[] · docs/catalog.json · @egdev/ui · molecule · Collapsible
- NavList (components[] · packages/ui/src/molecules/nav-list/types.ts): In-flow native links and actions, with an icon-only presentation inside a collapsed Sidebar.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - navListActionVariants base: text-start → unresolved
    - navListActionVariants base: font-[family-name:inherit] → unresolved
    - navListCaptionVariants base: gap-2 → --spacing-2
    - navListCaptionVariants base: px-[calc(var(--space-1)*2.5)] → --space-1
    - navListCaptionVariants base: font-display → --font-display
    - navListCaptionVariants base: text-nav-group → --text-nav-group
    - navListCaptionVariants base: font-[var(--text-label-eyebrow--font-weight)] → --text-label-eyebrow--font-weight
    - navListCompactDotVariants base: rounded-full → --radius-full
    - navListCompactRowVariants base: gap-0 → --spacing-0
    - navListCountVariants base: font-mono → --font-mono
    - navListCountVariants base: text-nav-count → --text-nav-count
    - navListCountVariants base: font-[var(--text-label-default--font-weight)] → --text-label-default--font-weight
    - navListDividerVariants kind=group: py-[calc((var(--text-nav-group)*var(--text-nav-group--line-height)_-_var(--border-width))_/_2)] → --text-nav-group, --text-nav-group--line-height, --border-width
    - navListDividerVariants kind=collapsible-group: py-[calc((var(--text-nav-group)*var(--text-nav-group--line-height)_+_var(--space-1)*3.125_-_var(--border-width))_/_2)] → --text-nav-group, --text-nav-group--line-height, --space-1, --border-width
    - navListLinkVariants base: rounded-md → --radius-md
    - navListLinkVariants base: gap-[calc(var(--space-1)*3.125)] → --space-1
    - navListLinkVariants base: px-[calc(var(--space-1)*2.5)] → --space-1
    - navListLinkVariants base: py-[calc(var(--space-1)*2.1875)] → --space-1
    - navListLinkVariants base: font-sans → --font-sans
    - navListLinkVariants base: text-nav-row → --text-nav-row
    - navListLinkVariants base: font-[var(--text-body-muted--font-weight)] → --text-body-muted--font-weight
    - navListListVariants base: p-0 → --spacing-0
    - navListListVariants base: gap-1 → --spacing-1
    - navListMarkerVariants base: rounded-md → --radius-md
    - navListMetadataVariants base: gap-2 → --spacing-2
    - navListTriggerVariants base: gap-2 → --spacing-2
    - navListTriggerVariants base: px-[calc(var(--space-1)*2.5)] → --space-1
    - navListTriggerVariants base: py-[calc(var(--space-1)*1.5625)] → --space-1
    - navListTriggerVariants base: rounded-md → --radius-md
    - navListTriggerVariants base: text-left → unresolved
    - navListTriggerVariants base: font-display → --font-display
    - navListTriggerVariants base: text-nav-group → --text-nav-group
    - navListTriggerVariants base: font-[var(--text-label-eyebrow--font-weight)] → --text-label-eyebrow--font-weight
    - navListTriggerVariants base: focus-visible:shadow-focus → --shadow-focus
    - navListVariants base: font-sans → --font-sans
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'md' }) · packages/ui/src/molecules/nav-list/useNavList.ts; see Surface anatomy
  - items: NavListEntry[]; Ordered destination links, in-view action buttons and one-level groups that can contain both. Empty data renders an empty list. Mark at most one entry current: page for links, true for actions. Link entries accept independent optional native lang and hrefLang with no defaults. A collapsed Sidebar supplies compact presentation: icon rows with a tooltip and readable metadata, and named groups separated by decorative rules. (components[] · packages/ui/src/molecules/nav-list/types.ts)
  - label: string; Required non-empty accessible name of the navigation landmark. (components[] · packages/ui/src/molecules/nav-list/types.ts)
  - onNavigate: ((item: NavListLink, event: MouseEvent<HTMLAnchorElement, MouseEvent>) => void); Native click notification with the original entry and React event. For client routing, preventDefault only on unmodified primary activations; modifiers and auxclick remain native. (components[] · packages/ui/src/molecules/nav-list/types.ts)
### Notice
catalog[] · docs/catalog.json · @egdev/ui · molecule · —
- Notice (components[] · packages/ui/src/molecules/notice/types.ts): Persistent view-level message whose root is its sole live-region owner.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - noticeActionsVariants base: gap-2 → --spacing-2
    - noticeAppearanceVariants base: gap-3 → --spacing-3
    - noticeAppearanceVariants base: px-4 → --spacing-4
    - noticeAppearanceVariants base: py-3 → --spacing-3
    - noticeAppearanceVariants base: font-sans → --font-sans
    - noticeAppearanceVariants size=md: text-body-default → --text-body-default
    - noticeAppearanceVariants size=sm: gap-2 → --spacing-2
    - noticeAppearanceVariants size=sm: px-3 → --spacing-3
    - noticeAppearanceVariants size=sm: py-2 → --spacing-2
    - noticeAppearanceVariants size=sm: rounded-md → --radius-md
    - noticeAppearanceVariants size=sm: text-label-default → --text-label-default
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/notice/types.ts; see Surface anatomy
  - actions: ReactNode; Optional trailing one or two system Button (sm, secondary/neutral) or Link elements. Their handlers, routing and keyboard behavior stay consumer-owned. No dismissal API. (components[] · packages/ui/src/molecules/notice/types.ts)
  - children: ReactNode; Optional detail following the summary. Do not supply nested live regions. (components[] · packages/ui/src/molecules/notice/types.ts)
  - icon: ReactNode; Decorative leading glyph replacing bell, alert or check derived from tone. Null is unsupported: every notice needs its non-color icon cue. (components[] · packages/ui/src/molecules/notice/types.ts)
  - role: enum (alert, status); Native live-region role override. Derived from tone when omitted; do not add a second announcement owner or contradict its implicit live behavior with native ARIA overrides. (components[] · packages/ui/src/molecules/notice/types.ts)
  - size: enum (md, sm); Compact preset for narrow panels or the standard inline message. (components[] · packages/ui/src/molecules/notice/types.ts)
  - summary: string; Required non-empty lead sentence, rendered first in strong; carries meaning without color. Blank input warns in development and omits the strong element, not the whole notice. (components[] · packages/ui/src/molecules/notice/types.ts)
  - tone: enum (danger, info, neutral, success, warning); Status tint and default icon; danger derives alert, all other tones derive status. (components[] · packages/ui/src/molecules/notice/types.ts)
### NowCard
catalog[] · docs/catalog.json · @egdev/ui · molecule · —
- NowCard (components[] · packages/ui/src/molecules/now-card/types.ts): Passive current-status article named by its generated heading.
  - NowCardBody: Padded growing zone for the consumer-supplied copy. Children: Padded growing zone for the consumer-supplied copy; no interactive content, no badge slot. One or two short paragraphs. No controls, no links, no status badge: the card renders the consumer's statusBadge slot itself, before the heading. (components[].parts · packages/ui/src/molecules/now-card/NowCard.tsx)
  - NowCardDetail: Supporting date or context line with the consumer-marked emphasized value. Children: Supporting date or context line with an emphasized value; no controls. One short visible sentence; mark the value with <b> (for example a real <time dateTime> inside it). (components[].parts · packages/ui/src/molecules/now-card/NowCard.tsx)
  - NowCardFooter: Lower band for one supporting detail and/or one action. Children: Lower band for one supporting detail and/or one action (a Link or a labelled IconButton), never two competing actions, and optionally one StepMeter. With a StepMeter the footer holds it plus at most one other child; that rule is the consumer's, as the card never inspects, reorders or limits its children. One NowCardDetail and/or one Link/IconButton, and optionally one StepMeter (an informative named image with its own label); with a StepMeter, at most one other child. Omit the part entirely when the card has no footer. (components[].parts · packages/ui/src/molecules/now-card/NowCard.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - nowCardBadgeVariants presentation=badge: px-6 → --spacing-6
    - nowCardBadgeVariants presentation=badge: pt-6 → --spacing-6
    - nowCardBadgeVariants presentation=badge: pb-3 → --spacing-3
    - nowCardBadgeVariants presentation=band: gap-2 → --spacing-2
    - nowCardBadgeVariants presentation=band: rounded-sm → --radius-sm
    - nowCardBadgeVariants presentation=band: px-2.5 → --spacing
    - nowCardBadgeVariants presentation=band: py-1.5 → --spacing
    - nowCardBadgeVariants presentation=band: font-display → --font-display
    - nowCardBadgeVariants presentation=band: text-label-eyebrow → --text-label-eyebrow
    - nowCardBadgeVariants presentation=band: shadow-edge → --shadow-edge
    - nowCardHeadingVariants base: px-6 → --spacing-6
    - nowCardHeadingVariants base: text-heading-small → --text-heading-small
    - nowCardHeadingVariants size=sm: px-4 → --spacing-4
    - nowCardHeadingVariants size=sm: text-body-large → --text-body-large
    - nowCardHeadingVariants badge=true: pt-0 → --spacing-0
    - nowCardHeadingVariants badge=false: pt-6 → --spacing-6
    - nowCardVariants base: gap-0 → --spacing-0
    - surfaceVariants({ tone: 'surface-0', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/now-card/useNowCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/now-card/useNowCard.ts; see Surface anatomy
  - children: ReactNode; Body and footer parts in reading order (NowCardBody, then NowCardFooter). (components[] · packages/ui/src/molecules/now-card/types.ts)
  - level: enum (2, 3, 4, 5, 6); Native heading rank only; the visual step follows size. (components[] · packages/ui/src/molecules/now-card/types.ts)
  - size: enum (md, sm); Density preset: md is the standard card, sm the three-up NowStrip density. Density never clamps, truncates or hides supplied content. (components[] · packages/ui/src/molecules/now-card/types.ts)
  - statusBadge: ReactNode; Optional consumer-supplied non-interactive status node rendered before the heading as the card's first content. With the default `badge` presentation it is typically a Badge composition and keeps its own paint. With `statusPresentation='band'` the card paints the band, so supply the label words and, optionally, a decorative Icon instead of a Badge, which would paint a second pill inside the band. Absent/null/boolean renders nothing. No interactive descendants, no baked-in status word. (components[] · packages/ui/src/molecules/now-card/types.ts)
  - statusPresentation: enum (badge, band); Presentation of the leading status slot. `badge` renders the supplied node at its content width. `band` paints a full-width, uppercase, brand-tinted band across the top of the card and frames the supplied label in it. It has no effect without `statusBadge`. (components[] · packages/ui/src/molecules/now-card/types.ts)
  - title: string; Visible non-empty heading and complete article name. Blank titles warn in development and render nothing. (components[] · packages/ui/src/molecules/now-card/types.ts)
### PageHeader
catalog[] · docs/catalog.json · @egdev/ui · molecule · —
- PageHeader (components[] · packages/ui/src/molecules/page-header/types.ts): A compact native heading with optional context and consumer-owned independent actions.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - pageHeaderEyebrowVariants base: font-display → --font-display
    - pageHeaderEyebrowVariants base: text-label-eyebrow → --text-label-eyebrow
    - pageHeaderHeadingVariants base: font-sans → --font-sans
    - pageHeaderHeadingVariants base: text-heading-small → --text-heading-small
    - pageHeaderLedeVariants base: font-sans → --font-sans
    - pageHeaderLedeVariants base: text-body-default → --text-body-default
    - pageHeaderStartVariants base: gap-3 → --spacing-3
    - pageHeaderVariants base: gap-x-6 → --spacing-6
    - pageHeaderVariants base: gap-y-4 → --spacing-4
  - actions: boolean \| PageHeaderActions \| null; One direct Button (including asChild links), or one supplied ButtonGroup variant="spaced" with at least two direct supported children. Rendered unchanged, never cloned or parsed. Null, undefined and booleans omit the action area. Arrays, fragments, arbitrary wrappers and nested groups are unsupported; JSX type erasure cannot enforce target identity. (components[] · packages/ui/src/molecules/page-header/types.ts)
  - eyebrow: string; Context before the heading. Absent or whitespace-only text is omitted; nonblank supplied text is preserved without a decorative diamond. (components[] · packages/ui/src/molecules/page-header/types.ts)
  - leadingAction: boolean \| PageHeaderLeadingAction \| null; One direct IconButton, including its asChild link, rendered unchanged before the text. Null, undefined and booleans omit the area. Arrays, fragments and wrappers are unsupported; JSX type erasure cannot enforce component identity. The child owns its name and behavior. (components[] · packages/ui/src/molecules/page-header/types.ts)
  - lede: string; Optional plain page-purpose text after the heading. Blank text is omitted; nonblank text is preserved verbatim and is not added to the heading's accessible name. (components[] · packages/ui/src/molecules/page-header/types.ts)
  - level: enum (1, 2, 3, 4, 5, 6); Native h1–h6 rank; never changes the compact heading-small recipe. (components[] · packages/ui/src/molecules/page-header/types.ts)
  - title: string; Visible plain-string heading, not a native tooltip. Must contain non-whitespace text; otherwise the entire header is omitted, with a development warning. (components[] · packages/ui/src/molecules/page-header/types.ts)
### Pagination
catalog[] · docs/catalog.json · @egdev/ui · molecule · — (native nav, list and anchors)
- Pagination (components[] · packages/ui/src/molecules/pagination/types.ts): A named navigation landmark of crawlable links to the pages of a long listing.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - paginationItemVariants base: gap-2 → --spacing-2
    - paginationItemVariants base: rounded-md → --radius-md
    - paginationItemVariants base: px-2 → --spacing-2
    - paginationItemVariants base: font-display → --font-display
    - paginationItemVariants base: text-meta → --text-meta
    - paginationLinkVariants base: aria-[current=page]:shadow-[var(--shadow-edge-strong)] → --shadow-edge-strong
    - paginationLinkVariants base: focus-visible:shadow-focus → --shadow-focus
    - paginationLinkVariants base: aria-[current=page]:focus-visible:shadow-focus → --shadow-focus
    - paginationListVariants base: p-0 → --spacing-0
    - paginationListVariants base: gap-1 → --spacing-1
  - getHref: (page: number) => string; Native destination of one page, so every control is a crawlable link and the consumer encodes the route and the active filters in the URL. Called synchronously during render with an integer from 1 to pageCount for each rendered control. It must be pure, may run more than once per render and must return a non-empty string: a non-function, or a blank or non-string return for any rendered control, warns in development and renders nothing. (components[] · packages/ui/src/molecules/pagination/types.ts)
  - label: string; Accessible name of the navigation landmark, never rendered visibly. Consumer-owned copy and language, so the component has no default: a short noun such as "Editorial pages" is enough because the navigation role is announced by itself, and the name must differ from every other landmark and every other Pagination on the page. A blank, whitespace-only or non-string label warns in development and renders nothing, so a landmark is never left unnamed. (components[] · packages/ui/src/molecules/pagination/types.ts)
  - messages: Partial<PaginationMessages>; Partial localizable dictionary of the built-in text. Previous and next are the visible and accessible link texts (English fallbacks Previous and Next) and page names a numbered link from its page number (English fallback such as Page 3). Each omitted, blank or non-string entry falls back independently, and a page formatter that throws or returns blank text falls back for that link. The visible digits are never replaced or locale-formatted. (components[] · packages/ui/src/molecules/pagination/types.ts)
  - onNavigate: ((page: number, event: MouseEvent<HTMLAnchorElement, MouseEvent>) => void); Native click notification of a rendered link, with its target page and the React event, called once before the default action. For client routing, call preventDefault only on unmodified primary activations: modified clicks stay native, and a middle click raises auxclick, which is not reported. The component never prevents the default itself. Unavailable placeholders, ellipses and prop updates never call it. Absent means native navigation only. (components[] · packages/ui/src/molecules/pagination/types.ts)
  - pageCount: number; Total number of pages of the listing, supplied by the consumer. A finite number is floored; a result below 2 renders nothing and warns nothing, because there is nothing to paginate. NaN, an infinite value or a non-number warns in development and renders nothing. (components[] · packages/ui/src/molecules/pagination/types.ts)
  - value: number; The current page, 1-based and equal to the page the route shows. A finite number is floored and then clamped to 1..pageCount, so an unvalidated page parameter never throws (the consumer still owns the 404 or redirect). NaN, an infinite value or a non-number warns in development and renders nothing. There is no uncontrolled value: a navigation changes the route and the consumer rerenders with the new value. (components[] · packages/ui/src/molecules/pagination/types.ts)
### Panel
catalog[] · docs/catalog.json · @egdev/ui · molecule · —
- Panel (components[] · packages/ui/src/molecules/panel/types.ts): Passive compound content with explicit frame ownership, never a landmark or control.
  - PanelBody: Transparent main-content zone; controls retain their native or Radix behavior. Children: Required transparent main-content zone; child controls own their behavior. Free flow content and independently labelled consumer controls. (components[].parts · packages/ui/src/molecules/panel/Panel.tsx)
  - PanelFooter: Supplied supplementary metadata/utility zone, not a footer landmark. Children: Supplementary metadata/utility zone, not a page-footer landmark. Adjacent md IconButtons need consumer-provided spacing of at least gap-5 under default tokens, in both axes: leave one spacing token beyond their combined target outsets. See IconButton size in packages/ui/src/atoms/icon-button/types.ts. Supplied metadata and related utility controls. Omit the part when absent. (components[].parts · packages/ui/src/molecules/panel/Panel.tsx)
  - PanelHeader: Supplied identity/context, without generated heading semantics. Children: Supplied identity/context zone; no generated heading or landmark. Adjacent md IconButtons need consumer-provided spacing of at least gap-5 under default tokens, in both axes: leave one spacing token beyond their combined target outsets. See IconButton size in packages/ui/src/atoms/icon-button/types.ts. Meaningful supplied header content. Omit the part itself when it is not needed. (components[].parts · packages/ui/src/molecules/panel/Panel.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - panelVariants base: gap-0 → --spacing-0
    - panelVariants base: p-0 → --spacing-0
    - panelVariants base: font-sans → --font-sans
    - panelVariants base: text-body-default → --text-body-default
    - panelVariants tone=inherit: shadow-none → unresolved
    - panelVariants {"tone":"['surface-1', 'overlay']","accentEdge":"start"}: before:rounded-ss-[calc(var(--radius-xl)-var(--border-width))] → --radius-xl, --border-width
    - panelVariants {"tone":"['surface-1', 'overlay']","accentEdge":"start"}: before:rounded-es-[calc(var(--radius-xl)-var(--border-width))] → --radius-xl, --border-width
    - panelVariants {"tone":"inherit","accentEdge":"start"}: before:rounded-ss-xl → --radius-xl
    - panelVariants {"tone":"inherit","accentEdge":"start"}: before:rounded-es-xl → --radius-xl
    - surfaceVariants({ tone: bandTone, elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/panel/usePanel.ts; see Surface anatomy
  - accentEdge: enum (start); Opt in to a passive inherited-color edge at logical inline-start. Omission draws no edge. (components[] · packages/ui/src/molecules/panel/types.ts)
  - children: ReactNode; Optional Header, exactly one Body and optional Footer, in direct DOM sibling order. Fragments without wrappers are supported; Panel never parses or repairs the child tree. (components[] · packages/ui/src/molecules/panel/types.ts)
  - fill: boolean; Opt in to filling the host's block size: Header and Footer stay fixed and only Body scrolls natively. The host owns a definite height; without one Panel stays content-sized. Absence keeps content-sized height. (components[] · packages/ui/src/molecules/panel/types.ts)
  - tone: enum (inherit, overlay, surface-1); Explicit Material ownership. Inherit exposes an existing raised host, never infers one. (components[] · packages/ui/src/molecules/panel/types.ts)
  - variant: enum (banded, default); Shared presentation of the supplied zones, without changing their behavior. (components[] · packages/ui/src/molecules/panel/types.ts)
### Popover
catalog[] · docs/catalog.json · @egdev/ui · molecule · Popover
- Popover (components[] · packages/ui/src/molecules/popover/types.ts): State root with no DOM; Radix owns controlled and uncontrolled visibility.
  - PopoverClose: Explicit named dismissal action; optionally compose a button-compatible child. (components[].parts · packages/ui/src/molecules/popover/Popover.tsx)
  - PopoverContent: Internally portalled named dialog on the existing Surface overlay treatment. Children: Named dialog. className supports outer dimensions, margins and alignment only, not Material paint. Consumer-owned body, field labels and visible Close action; no generated heading or form. (components[].parts · packages/ui/src/molecules/popover/Popover.tsx)
  - PopoverTrigger: Named button that toggles the associated dialog; optionally compose an existing Button. (components[].parts · packages/ui/src/molecules/popover/Popover.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
  - children: ReactNode; One Trigger and one Content; use Close for explicit dismissal. (components[] · packages/ui/src/molecules/popover/types.ts)
  - defaultOpen: boolean; Initial uncontrolled visibility, read once. (components[] · packages/ui/src/molecules/popover/types.ts)
  - modal: boolean; Contain focus, pointer interaction and assistive-technology access while open. Do not change modality while open. Non-modal Tab still cycles within Content. (components[] · packages/ui/src/molecules/popover/types.ts)
  - onOpenChange: ((open: boolean) => void); Requested next visibility; incoming prop updates never echo this notification. (components[] · packages/ui/src/molecules/popover/types.ts)
  - open: boolean; Controlled visibility; the owner must acknowledge close requests. (components[] · packages/ui/src/molecules/popover/types.ts)
### ProjectCard
catalog[] · docs/catalog.json · @egdev/ui · molecule · —
- ProjectCard (components[] · packages/ui/src/molecules/project-card/types.ts): Passive named project card: decorative index, eyebrow, generated heading and free body flow.
  - ProjectCardBackdrop: Decorative backdrop; supply a single image with empty alt. Children: Decorative backdrop: supply one non-interactive image with empty alt. Layout classes only. Consumers own legibility: the single 42% scrim guarantees contrast only for dark or low-contrast images, so choose a backdrop that keeps the heading and eyebrow readable. (components[].parts · packages/ui/src/molecules/project-card/ProjectCard.tsx)
  - ProjectCardCode: Sample command block in a labelled mono well; passive text, never executable or focusable. Children: Sample command block in a labelled mono well; passive text, never executable or focusable. (components[].parts · packages/ui/src/molecules/project-card/ProjectCard.tsx)
  - ProjectCardFooter: Footer zone for one to three supplied Button or Link actions; the card itself stays passive. Children: Footer zone for one to three supplied Button or Link actions; the card itself stays passive. The consumer owns the cap of three and keeps each action's accessible name unique within the card; neither is enforced at runtime. No whole-card link, no nested interactive controls, not a list. One to three supplied Button or Link actions in importance order; the row wraps onto further lines in a narrow card. The card adds no tab stop, role or semantics of its own. (components[].parts · packages/ui/src/molecules/project-card/ProjectCard.tsx)
  - ProjectCardMark: Trailing non-interactive mark. Children: Trailing non-interactive mark: supply a named image or a decorative repeated mark. Layout classes only. (components[].parts · packages/ui/src/molecules/project-card/ProjectCard.tsx)
  - ProjectCardTags: Ordered technology labels rendered as one static Chip per list item. Children: Ordered technology labels rendered as one static Chip per list item. (components[].parts · packages/ui/src/molecules/project-card/ProjectCard.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - projectCardBodyVariants base: text-body-large → --text-body-large
    - projectCardEyebrowVariants base: text-label-eyebrow → --text-label-eyebrow
    - projectCardHeaderVariants base: gap-3 → --spacing-3
    - projectCardHeadingVariants size=md: text-heading-small → --text-heading-small
    - projectCardHeadingVariants size=sm: text-body-large → --text-body-large
    - projectCardIndexVariants base: text-transparent → unresolved
    - projectCardIndexVariants size=md: text-title-display → --text-title-display
    - projectCardIndexVariants size=sm: text-title-section → --text-title-section
    - projectCardLeadVariants density=md: gap-4 → --spacing-4
    - projectCardLeadVariants density=sm: gap-3 → --spacing-3
    - projectCardUpperContentVariants base: gap-4 → --spacing-4
    - projectCardUpperVariants base: rounded-xl → --radius-xl
    - projectCardUpperVariants base: gap-4 → --spacing-4
    - projectCardVariants base: gap-4 → --spacing-4
    - projectCardVariants variant=featured: shadow-[var(--shadow-hot)] → --shadow-hot
    - projectCardVariants size=sm: gap-3 → --spacing-3
    - projectCardVariants size=sm: p-3 → --spacing-3
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'md', radius: 'xl' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'sm', radius: 'md' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
  - children: ReactNode; Free body flow in reading order: paragraphs, then ProjectCardTags, ProjectCardCode and ProjectCardFooter. (components[] · packages/ui/src/molecules/project-card/types.ts)
  - className: string; Outer layout only (grid placement, margin, width); appearance stays with the recipes. (components[] · packages/ui/src/molecules/project-card/types.ts)
  - eyebrow: string; Optional uppercase context line above the heading; whitespace-only renders nothing. (components[] · packages/ui/src/molecules/project-card/types.ts)
  - index: string; Optional decorative outline number such as 01; aria-hidden and never part of the accessible name. Whitespace-only renders nothing. (components[] · packages/ui/src/molecules/project-card/types.ts)
  - level: enum (2, 3, 4, 5, 6); Native heading rank only; the visual step follows the size, never the rank. (components[] · packages/ui/src/molecules/project-card/types.ts)
  - size: enum (md, sm); Density preset; every supplied part still renders, including the code block. (components[] · packages/ui/src/molecules/project-card/types.ts)
  - statusBadge: ReactNode; Optional consumer-supplied non-interactive status node, typically a Badge composition, rendered in the card's header row at the inline end, after the index and eyebrow and before the heading. Absent, null or boolean renders nothing and creates no row. No interactive descendants, no baked-in status word, no tone ownership. (components[] · packages/ui/src/molecules/project-card/types.ts)
  - title: string; Visible heading text and the complete article name. Blank titles warn in development and render nothing. (components[] · packages/ui/src/molecules/project-card/types.ts)
  - variant: enum (default, featured); Visual treatment: Grafito uses a raised default frame or a featured brand edge, halo and index ink. In Pulso both variants share the same outer glass paint; the featured index ink is retained. (components[] · packages/ui/src/molecules/project-card/types.ts)
### SectionHeader
catalog[] · docs/catalog.json · @egdev/ui · molecule · —
- SectionHeader (components[] · packages/ui/src/molecules/section-header/types.ts): Passive editorial section introduction; the enclosing section owns its region name and Material.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - sectionHeaderVariants variant=stack: gap-5 → --spacing-5
    - sectionHeaderVariants variant=split: gap-y-6 → --spacing-6
    - sectionHeaderVariants variant=split: gap-x-12 → --spacing-12
    - sectionHeaderVariants variant=inline: gap-6 → --spacing-6
  - accent: string; Optional trailing highlighted run in the same heading; blank text is omitted. No separator is inserted. (components[] · packages/ui/src/molecules/section-header/types.ts)
  - accentBreak: boolean; Start the accent on a separate visual line. No effect without an accent. (components[] · packages/ui/src/molecules/section-header/types.ts)
  - eyebrow: SectionHeaderText; Optional context before the heading, rendered by Text's decorative diamond eyebrow recipe. Blank or decorative-only text is omitted. (components[] · packages/ui/src/molecules/section-header/types.ts)
  - lede: SectionHeaderText; Optional introductory paragraph; blank or decorative-only text is omitted, never a placeholder. (components[] · packages/ui/src/molecules/section-header/types.ts)
  - level: enum (1, 2, 3, 4, 5, 6); Native heading rank only, not a font-size selector. (components[] · packages/ui/src/molecules/section-header/types.ts)
  - title: SectionHeaderText; Required readable heading copy, preserved verbatim. Include any separating space before accent. Blank or decorative-only titles warn in development and render no header. (components[] · packages/ui/src/molecules/section-header/types.ts)
  - titleId: string; Consumer-supplied document-unique heading ID for external relationships, distinct from root id. Blank IDs are omitted; no ID is generated. (components[] · packages/ui/src/molecules/section-header/types.ts)
  - tone: enum (canvas, raised); Accent context: canvas neon or raised brand on surface-1 through surface-3 and overlays. (components[] · packages/ui/src/molecules/section-header/types.ts)
  - variant: enum (inline, split, stack); Editorial arrangement. Split without a lede and inline without an eyebrow resolve to stack. (components[] · packages/ui/src/molecules/section-header/types.ts)
### SectionPanel
catalog[] · docs/catalog.json · @egdev/ui · molecule · —
- SectionPanel (components[] · packages/ui/src/molecules/section-panel/types.ts): Passive named section with a compact heading and a consumer-owned body.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - sectionPanelBodyVariants variant=banded: bandBodyVariants() → unresolved
    - sectionPanelHeadVariants variant=banded: bandHeadVariants() → unresolved
    - sectionPanelVariants variant=default: gap-4 → --spacing-4
    - sectionPanelVariants variant=default: p-5 → --spacing-5
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/section-panel/useSectionPanel.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/section-panel/useSectionPanel.ts; see Surface anatomy
  - children: ReactNode; Free body content. Consumers own the controls inside. (components[] · packages/ui/src/molecules/section-panel/types.ts)
  - eyebrow: string; Optional context above the title, outside the accessible name. Blank or non-string input is omitted. (components[] · packages/ui/src/molecules/section-panel/types.ts)
  - level: enum (1, 2, 3, 4, 5, 6); Native heading rank only. Invalid ranks fall back to 2; typography never changes with rank. (components[] · packages/ui/src/molecules/section-panel/types.ts)
  - title: string; Visible heading and complete region name. A blank title warns in development and renders nothing. (components[] · packages/ui/src/molecules/section-panel/types.ts)
  - variant: enum (banded, default); Regular inset panel or separate tonal head. Invalid values use the regular treatment. (components[] · packages/ui/src/molecules/section-panel/types.ts)
### SelectTile
catalog[] · docs/catalog.json · @egdev/ui · molecule · RadioGroup.Item / ToggleGroup.Item
- SelectTile (components[] · packages/ui/src/molecules/select-tile/types.ts): Media or text-only choices with Radix-owned semantics and passive sibling captions.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - badge variant=text-only: px-1 → --spacing-1
    - card base: text-start → unresolved
    - card base: font-sans → --font-sans
    - card base: hover:shadow-[var(--shadow-edge-strong),var(--shadow-elev-2)] → --shadow-edge-strong, --shadow-elev-2
    - card base: has-[[data-state=checked]]:shadow-[var(--shadow-edge-strong),var(--shadow-elev-1)] → --shadow-edge-strong, --shadow-elev-1
    - card base: has-[[data-state=on]]:shadow-[var(--shadow-edge-strong),var(--shadow-elev-1)] → --shadow-edge-strong, --shadow-elev-1
    - card base: data-[state=live]:shadow-[var(--shadow-edge-strong),var(--shadow-glow-base)] → --shadow-edge-strong, --shadow-glow-base
    - card base: data-[state=live]:has-[[data-state=checked]]:shadow-[var(--shadow-edge-strong),var(--shadow-glow-base)] → --shadow-edge-strong, --shadow-glow-base
    - card base: data-[state=live]:has-[[data-state=on]]:shadow-[var(--shadow-edge-strong),var(--shadow-glow-base)] → --shadow-edge-strong, --shadow-glow-base
    - card variant=default: gap-2 → --spacing-2
    - card variant=default: p-2 → --spacing-2
    - card variant=text-only: gap-1 → --spacing-1
    - card variant=text-only: p-3 → --spacing-3
    - card variant=text-only: pe-7 → --spacing-7
    - control base: rounded-lg → --radius-lg
    - control base: p-0 → --spacing-0
    - control base: focus-visible:shadow-focus → --shadow-focus
    - control base: forced-colors:focus-visible:outline-solid →
    - control base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - control base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - control base: forced-colors:focus-visible:outline-[color:Highlight] →
    - fallback base: text-cta-label → --text-cta-label
    - fallback base: font-sans → --font-sans
    - label base: text-cta-label → --text-cta-label
    - label base: px-1 → --spacing-1
    - meta base: text-label-default → --text-label-default
    - meta base: font-[var(--text-body-default--font-weight)] → --text-body-default--font-weight
    - meta base: px-1 → --spacing-1
    - meta variant=default: pb-1 → --spacing-1
    - root base: gap-3 → --spacing-3
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/select-tile/useSelectTile.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/molecules/select-tile/useSelectTile.ts; see Surface anatomy
  - defaultValue: string \| string[]; Initial uncontrolled selection only; absent means no selection. (components[] · packages/ui/src/molecules/select-tile/types.ts)
  - dir: enum (ltr, rtl); Logical text and horizontal keyboard direction. (components[] · packages/ui/src/molecules/select-tile/types.ts)
  - disabled: boolean; Disable every card, dimming each entire card once. (components[] · packages/ui/src/molecules/select-tile/types.ts)
  - label: string; Non-empty accessible collection name. (components[] · packages/ui/src/molecules/select-tile/types.ts)
  - name: string; Native-equivalent single-mode form field name; omitted unless supplied. Form field names are unavailable in multiple mode; consumers serialize values themselves. (components[] · packages/ui/src/molecules/select-tile/types.ts)
  - onValueChange: ((value: string) => void) \| ((value: string[]) => void); User-driven next selection. Absent unless the consumer subscribes. User-driven next selection in activation order, including an empty array. (components[] · packages/ui/src/molecules/select-tile/types.ts)
  - options: SelectTileOption[]; Standard cards in data order; an empty collection is allowed. Consumers own valid values. (components[] · packages/ui/src/molecules/select-tile/types.ts)
  - ratio: enum (banner, landscape, portrait, square, story, wide); Collection-wide thumbnail proportions; ignored in text-only. (components[] · packages/ui/src/molecules/select-tile/types.ts)
  - required: boolean; Native-equivalent single-mode form requirement. Native required validation is unavailable in multiple mode. (components[] · packages/ui/src/molecules/select-tile/types.ts)
  - type: enum (multiple, single); Single radio choice or independent multiple toggles. (components[] · packages/ui/src/molecules/select-tile/types.ts)
  - value: string \| string[]; Authoritative selection; an empty string clears without an event on prop updates. Authoritative selection in Radix activation order; an empty array clears. (components[] · packages/ui/src/molecules/select-tile/types.ts)
  - variant: enum (default, text-only); Use text-only for media-less radio cards, or default for media cards. Multiple choices default to the media presentation and support no other variant. (components[] · packages/ui/src/molecules/select-tile/types.ts)
### ShortcutRecorder
catalog[] · docs/catalog.json · @egdev/ui · molecule · — (native buttons)
- ShortcutRecorder (components[] · packages/ui/src/molecules/shortcut-recorder/types.ts): A settings control for recording or clearing one application-managed keyboard shortcut.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - shortcutRecorderActionsVariants size=sm: gap-4 → --spacing-4
    - shortcutRecorderActionsVariants size=md: gap-3 → --spacing-3
    - shortcutRecorderKeysVariants base: gap-1 → --spacing-1
    - shortcutRecorderStatusVariants base: gap-2 → --spacing-2
    - shortcutRecorderVariants base: gap-4 → --spacing-4
  - defaultValue: ShortcutRecorderValue \| null; Initial normalized value when uncontrolled, read once. Ignored in controlled mode. (components[] · packages/ui/src/molecules/shortcut-recorder/types.ts)
  - error: string; Consumer validation text for the record button; empty or omitted means no local error. (components[] · packages/ui/src/molecules/shortcut-recorder/types.ts)
  - messages: Partial<ShortcutRecorderMessages>; Optional text and keycap formatter overrides; omitted entries use the English defaults. (components[] · packages/ui/src/molecules/shortcut-recorder/types.ts)
  - onValueChange: ((value: ShortcutRecorderValue \| null) => void); Receives each successful capture or null on clear, never a prop update or canceled attempt. (components[] · packages/ui/src/molecules/shortcut-recorder/types.ts)
  - size: enum (md, sm); Use sm for compact record and clear controls and tighter keycaps. md keeps the original appearance. (components[] · packages/ui/src/molecules/shortcut-recorder/types.ts)
  - value: ShortcutRecorderValue \| null; Controlled normalized shortcut; null means none. Omit for an uncontrolled recorder. (components[] · packages/ui/src/molecules/shortcut-recorder/types.ts)
### SocialLinks
catalog[] · docs/catalog.json · @egdev/ui · molecule · — (native anchors; atom-owned Slot + AccessibleIcon)
- SocialLinks (components[] · packages/ui/src/molecules/social-links/types.ts): Ordered social profile destinations with optional visible contextual copy.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - socialLinksCaptionVariants base: font-display → --font-display
    - socialLinksCaptionVariants base: text-label-eyebrow → --text-label-eyebrow
    - socialLinksListVariants base: p-0 → --spacing-0
  - caption: string \| null; Visible contextual copy; null or whitespace-only omits the caption without losing the list name. (components[] · packages/ui/src/molecules/social-links/types.ts)
  - gap: enum (1, 2); Requested token-key minimum list spacing, including wrapped rows. Effective spacing is at least gap-5 (16px) for md and gap-3 (9.6px) for lg under default tokens; 1 and 2 keep those minima. (components[] · packages/ui/src/molecules/social-links/types.ts)
  - inline: boolean; Arrange caption and list in a wrapping row rather than a stack; DOM order stays unchanged. (components[] · packages/ui/src/molecules/social-links/types.ts)
  - items: SocialLinkItem[]; Ordered profile entries. Empty or all-invalid entries render nothing; invalid entries warn in development. (components[] · packages/ui/src/molecules/social-links/types.ts)
  - label: string; Accessible list name, separate from the caption. Blank input warns and uses Social profiles. (components[] · packages/ui/src/molecules/social-links/types.ts)
  - newTabText: string; Localized notice appended once to external link names. Blank input warns and uses the default notice. (components[] · packages/ui/src/molecules/social-links/types.ts)
  - size: enum (lg, md); Delegated visible IconButton size: lg is 38.4px and md is 32px under default tokens. (components[] · packages/ui/src/molecules/social-links/types.ts)
  - variant: enum (ghost, outline); Delegated IconButton treatment; the collection paints no surface of its own. (components[] · packages/ui/src/molecules/social-links/types.ts)
### Table
catalog[] · docs/catalog.json · @egdev/ui · molecule · ScrollArea
- Table (components[] · packages/ui/src/molecules/table/types.ts): Generic native table with optional local sorting and multiple selection.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - captionVariants hideLabel=false: text-label-default → --text-label-default
    - captionVariants hideLabel=false: text-start → unresolved
    - captionVariants hideLabel=false: px-4 → --spacing-4
    - captionVariants hideLabel=false: py-3 → --spacing-3
    - cellVariants base: text-label-default → --text-label-default
    - cellVariants base: [font-weight:var(--text-body-default--font-weight)] → --text-body-default--font-weight
    - cellVariants size=md: py-3 → --spacing-3
    - cellVariants size=md: px-4 → --spacing-4
    - cellVariants size=sm: py-2 → --spacing-2
    - cellVariants size=sm: px-3 → --spacing-3
    - cellVariants format=number: text-end → unresolved
    - cellVariants format=actions: text-end → unresolved
    - codeVariants base: font-mono → --font-mono
    - codeVariants base: text-code → --text-code
    - emptyVariants base: py-6 → --spacing-6
    - emptyVariants base: px-4 → --spacing-4
    - emptyVariants base: text-center → unresolved
    - headerVariants base: font-display → --font-display
    - headerVariants base: text-label-eyebrow → --text-label-eyebrow
    - headerVariants base: text-start → unresolved
    - headerVariants size=md: py-2.5 → --spacing
    - headerVariants size=md: px-4 → --spacing-4
    - headerVariants size=sm: py-2 → --spacing-2
    - headerVariants size=sm: px-3 → --spacing-3
    - sortVariants base: gap-1 → --spacing-1
    - sortVariants base: p-0 → --spacing-0
    - sortVariants base: font-inherit → unresolved
    - sortVariants base: text-inherit → unresolved
    - sortVariants base: focus-visible:shadow-focus → --shadow-focus
    - thumbVariants base: rounded-full → --radius-full
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/table/useTable.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'none' }) · packages/ui/src/molecules/table/useTable.ts; see Surface anatomy
  - activeRowId: string; Current row, independent of selection. (components[] · packages/ui/src/molecules/table/types.ts)
  - className: string; Outer layout only. Native style is forwarded, but appearance overrides are unsupported. (components[] · packages/ui/src/molecules/table/types.ts)
  - columns: TableColumn<TableRow>[]; Ordered column definitions. (components[] · packages/ui/src/molecules/table/types.ts)
  - defaultSort: TableSort \| null; Initial sort. (components[] · packages/ui/src/molecules/table/types.ts)
  - defaultValue: string[]; Initial selected IDs. (components[] · packages/ui/src/molecules/table/types.ts)
  - hideLabel: boolean; Remove the caption from visual layout while keeping it available to assistive technology. (components[] · packages/ui/src/molecules/table/types.ts)
  - label: string; Caption and accessible name. (components[] · packages/ui/src/molecules/table/types.ts)
  - maxHeight: enum (lg, md, sm); Optional scroll viewport cap. (components[] · packages/ui/src/molecules/table/types.ts)
  - messages: Partial<TableMessages>; Localized labels. (components[] · packages/ui/src/molecules/table/types.ts)
  - onSortChange: ((sort: TableSort) => void); Sort request. (components[] · packages/ui/src/molecules/table/types.ts)
  - onValueChange: ((value: string[]) => void); Selection request. (components[] · packages/ui/src/molecules/table/types.ts)
  - rows: TableRow[]; Consumer-defined rows. (components[] · packages/ui/src/molecules/table/types.ts)
  - selectable: boolean; Enable row selection. (components[] · packages/ui/src/molecules/table/types.ts)
  - size: enum (md, sm); Cell density. (components[] · packages/ui/src/molecules/table/types.ts)
  - sort: TableSort \| null; Controlled sort. (components[] · packages/ui/src/molecules/table/types.ts)
  - value: string[]; Controlled selected IDs. (components[] · packages/ui/src/molecules/table/types.ts)
  - variant: enum (data, details); Presentation. (components[] · packages/ui/src/molecules/table/types.ts)
  - verticalAlign: enum (center, top); Vertical alignment of populated body cells. A column can override it for its own cells. (components[] · packages/ui/src/molecules/table/types.ts)
### Tabs
catalog[] · docs/catalog.json · @egdev/ui · molecule · Tabs
- Tabs (components[] · packages/ui/src/molecules/tabs/types.ts): Data-driven horizontal sibling views with Radix-owned selection, focus and panel relationships.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - tabsActionsRowVariants base: gap-2 → --spacing-2
    - tabsCountVariants base: px-1.5 → --spacing
    - tabsCountVariants base: rounded-full → --radius-full
    - tabsCountVariants base: shadow-edge → --shadow-edge
    - tabsCountVariants base: text-label-default → --text-label-default
    - tabsListVariants variant=underline: gap-1 → --spacing-1
    - tabsListVariants variant=segmented: gap-0.5 → --spacing
    - tabsListVariants variant=segmented: p-0.75 → --spacing
    - tabsListVariants variant=outline: gap-0.5 → --spacing
    - tabsListVariants variant=outline: p-0.75 → --spacing
    - tabsListVariants {"variant":"['segmented', 'outline']","fullWidth":"true"}: p-1.5 → --spacing
    - tabsListVariants {"variant":"['segmented', 'outline']","fullWidth":"true"}: [&::-webkit-scrollbar-thumb]:rounded-full → --radius-full
    - tabsPanelVariants base: pt-4 → --spacing-4
    - tabsTriggerVariants base: gap-2 → --spacing-2
    - tabsTriggerVariants base: font-sans → --font-sans
    - tabsTriggerVariants base: text-label-default → --text-label-default
    - tabsTriggerVariants variant=underline: after:rounded-full → --radius-full
    - tabsTriggerVariants variant=underline: data-[state=active]:after:shadow-[var(--shadow-state-indicator)] → --shadow-state-indicator
    - tabsTriggerVariants variant=underline: forced-colors:focus-visible:outline-solid →
    - tabsTriggerVariants variant=underline: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - tabsTriggerVariants variant=underline: forced-colors:focus-visible:-outline-offset-(--focus-width) → --focus-width
    - tabsTriggerVariants variant=underline: forced-colors:focus-visible:outline-[color:Highlight] →
    - tabsTriggerVariants variant=segmented: px-3 → --spacing-3
    - tabsTriggerVariants variant=segmented: rounded-[calc(var(--radius-md)---spacing(0.75))] → --radius-md, --spacing
    - tabsTriggerVariants variant=segmented: data-[state=active]:shadow-[var(--shadow-edge-strong),var(--shadow-elev-1)] → --shadow-edge-strong, --shadow-elev-1
    - tabsTriggerVariants variant=segmented: data-[state=active]:before:rounded-[inherit] → unresolved
    - tabsTriggerVariants variant=segmented: focus-visible:shadow-focus → --shadow-focus
    - tabsTriggerVariants variant=segmented: data-[state=active]:focus-visible:shadow-focus → --shadow-focus
    - tabsTriggerVariants variant=segmented: forced-colors:focus-visible:outline-solid →
    - tabsTriggerVariants variant=segmented: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - tabsTriggerVariants variant=segmented: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - tabsTriggerVariants variant=segmented: forced-colors:focus-visible:outline-[color:Highlight] →
    - tabsTriggerVariants variant=outline: px-3 → --spacing-3
    - tabsTriggerVariants variant=outline: rounded-[calc(var(--radius-md)---spacing(0.75))] → --radius-md, --spacing
    - tabsTriggerVariants variant=outline: data-[state=active]:shadow-[var(--shadow-edge-strong)] → --shadow-edge-strong
    - tabsTriggerVariants variant=outline: focus-visible:shadow-focus → --shadow-focus
    - tabsTriggerVariants variant=outline: data-[state=active]:focus-visible:shadow-focus → --shadow-focus
    - tabsTriggerVariants variant=outline: forced-colors:focus-visible:outline-solid →
    - tabsTriggerVariants variant=outline: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - tabsTriggerVariants variant=outline: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - tabsTriggerVariants variant=outline: forced-colors:focus-visible:outline-[color:Highlight] →
    - tabsTriggerVariants {"variant":"underline","size":"md"}: px-3 → --spacing-3
    - tabsTriggerVariants {"variant":"underline","size":"sm"}: px-2 → --spacing-2
    - tabsTriggerVariants {"variant":"['segmented', 'outline']","labelWrap":"true"}: text-start → unresolved
    - tabsTriggerVariants {"variant":"['segmented', 'outline']","labelWrap":"true"}: py-1 → --spacing-1
    - tabsVariants base: gap-0 → --spacing-0
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/molecules/tabs/useTabs.ts; see Surface anatomy
  - actions: ReactNode; Actions after the tab strip and its scroll buttons, outside the tablist and before the panels. The slot does not scroll with the tabs or reduce panel width. Omit it to keep the original row. (components[] · packages/ui/src/molecules/tabs/types.ts)
  - defaultValue: string; Initial uncontrolled selection; when absent, selects the first enabled item. (components[] · packages/ui/src/molecules/tabs/types.ts)
  - fill: boolean; Fill the host's block size with a fixed tab list and a natively scrolling active panel. The host must have a definite height; otherwise Tabs stays content-sized and nothing scrolls. The root also carries a bare data-fill attribute in this mode. Inactive panels unmount, so scroll position is not preserved. (components[] · packages/ui/src/molecules/tabs/types.ts)
  - fullWidth: boolean; Fill the available width with equal segmented or outline tabs when they fit; overflowing tabs may be unequal. Has no effect on underline. (components[] · packages/ui/src/molecules/tabs/types.ts)
  - items: TabsItem[]; Ordered views: unique, non-empty values and at least one enabled item are required. (components[] · packages/ui/src/molecules/tabs/types.ts)
  - label: string; Accessible name of the tablist. (components[] · packages/ui/src/molecules/tabs/types.ts)
  - labelWrap: boolean; Wrap and start-align segmented or outline labels, including long words; has no effect on underline. (components[] · packages/ui/src/molecules/tabs/types.ts)
  - onValueChange: ((value: string) => void); Notifies a user-driven selection change; incoming prop updates do not emit it. (components[] · packages/ui/src/molecules/tabs/types.ts)
  - size: enum (md, sm); Underline height and horizontal padding only; segmented and outline always use their single height. (components[] · packages/ui/src/molecules/tabs/types.ts)
  - value: string; Controlled selection. When absent, Radix manages selection internally. (components[] · packages/ui/src/molecules/tabs/types.ts)
  - variant: enum (outline, segmented, underline); Underline row, recessed segmented well, or outline well whose selected tab shows an accent border and chip sheen over surface-1. (components[] · packages/ui/src/molecules/tabs/types.ts)
### TerminalCard
catalog[] · docs/catalog.json · @egdev/ui · molecule · —
- TerminalCard (components[] · packages/ui/src/molecules/terminal-card/types.ts): Passive named key/value terminal card; renders nothing without a non-empty label.
  - TerminalCardBar: Title bar with the decorative terminal glyph, the supplied path and an optional shell. Children: Title bar showing the current path and, optionally, the shell name on the trailing edge. No ref or asChild API; className supports local layout only. The path text shown after the decorative glyph; plain text, `span` or `code`. Controls are not acceptable bar content. (components[].parts · packages/ui/src/molecules/terminal-card/TerminalCard.tsx)
  - TerminalCardList: Ordered definition pairs as a two-column `dl`; carets stay decorative and unannounced. Children: Ordered definition pairs rendered as `dl` > `dt`/`dd`. No controls, no links and no nested lists. No ref or asChild API; className supports local layout only. (components[].parts · packages/ui/src/molecules/terminal-card/TerminalCard.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/terminal-card/useTerminalCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/terminal-card/useTerminalCard.ts; see Surface anatomy
  - children: ReactNode; `TerminalCardBar` and `TerminalCardList` in that order, as direct children. (components[] · packages/ui/src/molecules/terminal-card/types.ts)
  - className: string; Outer layout only (width, margin, grid placement). In Pulso the default width is the narrower of the host column and 420px; an explicit width or inline size can replace it. Grafito leaves the width entirely to the host. (components[] · packages/ui/src/molecules/terminal-card/types.ts)
  - label: string; Accessible name of the `role="group"` region. Required and non-empty; a blank or whitespace-only label renders nothing, because an unnamed group is never promised. (components[] · packages/ui/src/molecules/terminal-card/types.ts)
### Timeline
catalog[] · docs/catalog.json · @egdev/ui · molecule · ScrollArea
- Timeline (components[] · packages/ui/src/molecules/timeline/types.ts): Read-only chronological events or chat, with Radix-owned native scrolling.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - timelineAuthorVariants base: font-(weight:--text-cta-label--font-weight) → --text-cta-label--font-weight
    - timelineBodyVariants base: [&_b]:font-(weight:--text-cta-label--font-weight) → --text-cta-label--font-weight
    - timelineBodyVariants base: [&_strong]:font-(weight:--text-cta-label--font-weight) → --text-cta-label--font-weight
    - timelineCategoryVariants base: gap-1.5 → --spacing
    - timelineCategoryVariants base: font-display → --font-display
    - timelineCategoryVariants base: text-label-eyebrow → --text-label-eyebrow
    - timelineCategoryVariants base: [&_.eg-icon]:text-inherit → unresolved
    - timelineEmptyVariants base: p-2 → --spacing-2
    - timelineEmptyVariants base: font-sans → --font-sans
    - timelineEmptyVariants base: text-body-default → --text-body-default
    - timelineIdentityVariants base: gap-1.5 → --spacing
    - timelineItemVariants base: gap-3 → --spacing-3
    - timelineItemVariants base: px-2 → --spacing-2
    - timelineItemVariants base: font-sans → --font-sans
    - timelineItemVariants variant=events: py-2 → --spacing-2
    - timelineItemVariants variant=events: text-body-default → --text-body-default
    - timelineItemVariants variant=chat: py-1.5 → --spacing
    - timelineItemVariants variant=chat: text-label-default → --text-label-default
    - timelineItemVariants variant=chat: data-[kind=command]:rounded-sm → --radius-sm
    - timelineListVariants base: p-0 → --spacing-0
    - timelineMessageVariants command=true: font-mono → --font-mono
    - timelineMessageVariants command=true: text-code → --text-code
    - timelinePlatformVariants base: rounded-sm → --radius-sm
    - timelineScrollbarVariants base: p-0.5 → --spacing
    - timelineThumbVariants base: rounded-full → --radius-full
    - timelineTimeVariants base: font-mono → --font-mono
    - timelineTimeVariants base: text-code → --text-code
    - timelineVariants base: p-0 → --spacing-0
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'full' }) · packages/ui/src/molecules/timeline/useTimeline.ts; see Surface anatomy
  - aria-live: enum (off, polite); Events never request live announcements. Native log speech request. Use off for history/backfill, commit, then restore polite. Initial-mount speech and exact delivery depend on browser/AT. (components[] · packages/ui/src/molecules/timeline/types.ts)
  - dir: enum (ltr, rtl); Radix layout direction; inherits the document when omitted. (components[] · packages/ui/src/molecules/timeline/types.ts)
  - items: TimelineEvent[] \| TimelineChatItem[]; Events in display order, with unique stable ids; may be empty. Chat in chronological oldest-first order, with unique stable ids; may be empty. (components[] · packages/ui/src/molecules/timeline/types.ts)
  - label: string; Required non-empty accessible name, including ordering context. (components[] · packages/ui/src/molecules/timeline/types.ts)
  - messages: Partial<TimelineMessages>; Omitted keys use the documented English messages, never content translations. (components[] · packages/ui/src/molecules/timeline/types.ts)
  - size: enum (lg, md, sm); Viewport maximum height: sm 192px, md 288px, lg 384px; short content stays short. (components[] · packages/ui/src/molecules/timeline/types.ts)
  - variant: enum (chat, events); Events region or passive chat log. (components[] · packages/ui/src/molecules/timeline/types.ts)
### TipCard
catalog[] · docs/catalog.json · @egdev/ui · molecule · —
- TipCard (components[] · packages/ui/src/molecules/tip-card/types.ts): Passive 2:3 tip poster: fixed PhotoFrame cover, optional solid brand badge and a mono technical label below the cover by default or on a local overlay.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - tipCardCapVariants base: p-0 → --spacing-0
    - tipCardCapVariants base: gap-1.5 → --spacing
    - tipCardCapVariants variant=overlay: px-2 → --spacing-2
    - tipCardCapVariants variant=overlay: py-1 → --spacing-1
    - tipCardCapVariants variant=overlay: forced-colors:text-[color:CanvasText] → unresolved
    - tipCardStageVariants base: [:root[data-eg-register=pulso]_&]:shadow-none → unresolved
    - tipCardTitleVariants base: font-mono → --font-mono
    - tipCardTitleVariants base: text-label-default → --text-label-default
    - tipCardVariants base: gap-3 → --spacing-3
    - tipCardVariants variant=overlay: [:root[data-eg-register=pulso]_&]:shadow-[var(--shadow-pulso-tip-poster)] → unresolved
    - tipCardVariants variant=overlay: forced-colors:[:root[data-eg-register=pulso]_&]:text-[color:CanvasText] → unresolved
    - tipCardVariants variant=overlay: forced-colors:[:root[data-eg-register=pulso]_&]:shadow-none → unresolved
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'sm', radius: 'xl' }) · packages/ui/src/molecules/tip-card/useTipCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/tip-card/useTipCard.ts; see Surface anatomy
  - alt: string; Cover alternative text carrying the real post text. Required and non-empty in practice: the poster never depends on the category badge for meaning. (components[] · packages/ui/src/molecules/tip-card/types.ts)
  - badge: string; Optional category word rendered as a solid brand Badge before the heading in reading order. Whitespace-only renders no badge and leaves no empty pill. (components[] · packages/ui/src/molecules/tip-card/types.ts)
  - className: string; Outer layout only (grid placement, margin, width); appearance stays with the recipes. (components[] · packages/ui/src/molecules/tip-card/types.ts)
  - focalPoint: enum (bottom, center, left, left-bottom, left-top, right, right-bottom, right-top, top); Static cover crop alignment inside the 2:3 viewport; crop only, never a mirror. (components[] · packages/ui/src/molecules/tip-card/types.ts)
  - level: enum (2, 3, 4, 5, 6); Native heading rank only; the mono label typography never follows the rank. (components[] · packages/ui/src/molecules/tip-card/types.ts)
  - src: string; Cover image resource handed to PhotoFrame. Required: the poster is content, never decorative. (components[] · packages/ui/src/molecules/tip-card/types.ts)
  - title: string; Visible technical label in the caption row and the complete article name. Blank titles warn in development and render nothing. (components[] · packages/ui/src/molecules/tip-card/types.ts)
  - variant: enum (default, overlay); Caption treatment. Default places the caption below the cover. Overlay places it at the lower edge and lets long captions extend below the cover. Pulso uses a local gradient scrim with an opaque fallback; other registers use the opaque Material tone. Unrecognised values use the default treatment. (components[] · packages/ui/src/molecules/tip-card/types.ts)
### AppIcon
catalog[] · docs/catalog.json · @egdev/ui · atom · Avatar
- AppIcon (components[] · packages/ui/src/atoms/app-icon/types.ts): Passive application identity with Radix-managed image fallback.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - appIconFallbackVariants base: font-sans → --font-sans
    - appIconFallbackVariants size=xs: text-micro → --text-micro
    - appIconFallbackVariants size=sm: text-label-default → --text-label-default
    - appIconFallbackVariants size=md: text-body-default → --text-body-default
    - appIconFallbackVariants size=lg: text-body-default → --text-body-default
    - surfaceVariants({ tone: 'surface-1', elevation: 0, radius: 'md', padding: 'none' }) · packages/ui/src/atoms/app-icon/useAppIcon.ts; see Surface anatomy
  - label: string; Accessible app name. An absent or blank label makes the icon decorative. (components[] · packages/ui/src/atoms/app-icon/types.ts)
  - monogram: string; Consumer-supplied app initials, rendered exactly as provided when the image is unavailable. Supply one or two meaningful grapheme clusters, or three at size xs. (components[] · packages/ui/src/atoms/app-icon/types.ts)
  - size: enum (lg, md, sm, xs); Square frame size. The xs preset is 20px in Grafito and Pulso. (components[] · packages/ui/src/atoms/app-icon/types.ts)
  - src: string; Identity image source. Empty or whitespace-only values show the monogram instead. (components[] · packages/ui/src/atoms/app-icon/types.ts)
### Avatar
catalog[] · docs/catalog.json · @egdev/ui · atom · Avatar
- Avatar (components[] · packages/ui/src/atoms/avatar/types.ts): A passive user or channel identity with Radix-managed photo fallback.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - avatarImageVariants base: rounded-full → --radius-full
    - avatarVariants base: rounded-full → --radius-full
  - label: string; Person or channel name. Without a label the whole avatar is decorative. Include network and paused meaning here or in adjacent text when applicable. (components[] · packages/ui/src/atoms/avatar/types.ts)
  - paused: boolean; De-emphasizes a paused entity; also communicate the meaning in label or adjacent text. (components[] · packages/ui/src/atoms/avatar/types.ts)
  - size: enum (lg, md, sm, xl); Disc diameter: sm 24px, md 30px, lg 40px, xl 48px. (components[] · packages/ui/src/atoms/avatar/types.ts)
  - src: string; Photo URL. When absent or unavailable, Radix shows the user glyph. (components[] · packages/ui/src/atoms/avatar/types.ts)
### Badge
catalog[] · docs/catalog.json · @egdev/ui · atom · —
- Badge (components[] · packages/ui/src/atoms/badge/types.ts): Passive classification or condition label; announcements belong to the host.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - badgeVariants base: gap-1.5 → --spacing
    - badgeVariants base: py-1.5 → --spacing
    - badgeVariants base: px-2.5 → --spacing
    - badgeVariants base: rounded-full → --radius-full
    - badgeVariants base: font-sans → --font-sans
    - badgeVariants base: text-label-default → --text-label-default
    - badgeVariants variant=soft: shadow-edge → --shadow-edge
    - badgeVariants variant=solid: shadow-none → unresolved
  - children: ReactNode; Visible non-empty word or short phrase. Do not supply interactive descendants. (components[] · packages/ui/src/atoms/badge/types.ts)
  - icon: ReactNode; Optional decorative leading visual, hidden from assistive technology. Omitted when absent. Size supplied content to the 14px wrapper; never supply focusable content. (components[] · packages/ui/src/atoms/badge/types.ts)
  - tone: enum (brand, danger, info, neutral, success, warning); Supplementary color family; the visible label carries the meaning. (components[] · packages/ui/src/atoms/badge/types.ts)
  - variant: enum (soft, solid); Soft tinted fill and border or solid tone fill with on-status text. (components[] · packages/ui/src/atoms/badge/types.ts)
### Button
catalog[] · docs/catalog.json · @egdev/ui · atom · Slot
- Button (components[] · packages/ui/src/atoms/button/types.ts): Labelled Material action; Slot preserves the semantics and DOM ref of a composed child.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - buttonVariants base: rounded-md → --radius-md
    - buttonVariants base: font-sans → --font-sans
    - buttonVariants base: focus-visible:[box-shadow:var(--shadow-focus)] → --shadow-focus
    - buttonVariants base: forced-colors:focus-visible:outline-solid →
    - buttonVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - buttonVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - buttonVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - buttonVariants base: data-disabled:shadow-none → unresolved
    - buttonVariants variant=primary: [box-shadow:var(--shadow-btn-primary)] → --shadow-btn-primary
    - buttonVariants variant=primary: [&:not([aria-disabled=true]):not(:active):not(:focus-visible):hover]:[box-shadow:var(--shadow-btn-primary-hover)] → --shadow-btn-primary-hover
    - buttonVariants variant=primary: [&:not([aria-disabled=true]):not(:focus-visible):active]:[box-shadow:var(--shadow-btn-pressed)] → --shadow-btn-pressed
    - buttonVariants variant=secondary: [box-shadow:var(--shadow-edge-strong),var(--shadow-elev-1)] → --shadow-edge-strong, --shadow-elev-1
    - buttonVariants variant=secondary: [&:not([aria-disabled=true]):not(:active):not(:focus-visible):hover]:[box-shadow:var(--shadow-edge-strong),var(--shadow-elev-1),var(--shadow-glow-base)] → --shadow-edge-strong, --shadow-elev-1, --shadow-glow-base
    - buttonVariants variant=secondary: [&:not([aria-disabled=true]):not(:focus-visible):active]:[box-shadow:var(--shadow-btn-pressed)] → --shadow-btn-pressed
    - buttonVariants variant=neutral: shadow-(--shadow-edge) → --shadow-edge
    - buttonVariants variant=dark: shadow-none → unresolved
    - buttonVariants size=lg: py-3 → --spacing-3
    - buttonVariants size=lg: px-5.5 → --spacing
    - buttonVariants size=lg: gap-2.5 → --spacing
    - buttonVariants size=lg: text-cta-label → --text-cta-label
    - buttonVariants size=md: py-3 → --spacing-3
    - buttonVariants size=md: px-5.5 → --spacing
    - buttonVariants size=md: gap-2.5 → --spacing
    - buttonVariants size=md: text-cta-label → --text-cta-label
    - buttonVariants size=sm: py-2 → --spacing-2
    - buttonVariants size=sm: px-4 → --spacing-4
    - buttonVariants size=sm: gap-2 → --spacing-2
    - buttonVariants size=sm: text-label-default → --text-label-default
    - buttonVariants size=sm: [font-weight:var(--text-cta-label--font-weight)] → --text-cta-label--font-weight
    - buttonVariants labelWrap=true: text-center → unresolved
    - pulsoCtaVariants variant=primary: [:root[data-eg-register=pulso]_&]:[&:not([aria-disabled=true]):not(:disabled):not(:active):not(:focus-visible)]:hover:[box-shadow:var(--shadow-cta-hover)] → --shadow-cta-hover
    - pulsoCtaVariants variant=primary: [@media(prefers-reduced-transparency:reduce),(forced-colors:active)]:[:root[data-eg-register=pulso]_&]:[&:not([aria-disabled=true]):not(:disabled):not(:active):not(:focus-visible)]:hover:[box-shadow:none] → unresolved
    - pulsoCtaVariants variant=secondary: [@supports_((backdrop-filter:blur(0px))_or_(-webkit-backdrop-filter:blur(0px)))]:[:root[data-eg-register=pulso]_&:is([data-eg-pulso-glass=bounded],[data-eg-pulso-glass=bounded]_*)]:[&:not([aria-disabled=true]):not(:disabled):not(:active):not(:focus-visible)]:hover:[box-shadow:var(--shadow-glow-base)] → --shadow-glow-base
    - pulsoCtaVariants variant=secondary: [@media(prefers-reduced-transparency:reduce),(forced-colors:active)]:[@supports_((backdrop-filter:blur(0px))_or_(-webkit-backdrop-filter:blur(0px)))]:[:root[data-eg-register=pulso]_&:is([data-eg-pulso-glass=bounded],[data-eg-pulso-glass=bounded]_*)]:[&:not([aria-disabled=true]):not(:disabled):not(:active):not(:focus-visible)]:hover:[box-shadow:none] → unresolved
    - pulsoCtaVariants {"variant":"['primary', 'secondary']"}: [:root[data-eg-register=pulso]_&]:[box-shadow:none] → unresolved
    - pulsoCtaVariants {"variant":"['primary', 'secondary']"}: [:root[data-eg-register=pulso]_&]:[&:is(:hover,:active):not([aria-disabled=true]):not(:focus-visible)]:[box-shadow:none] → unresolved
    - pulsoCtaVariants {"variant":"['primary', 'secondary']"}: [:root[data-eg-register=pulso]_&]:focus-visible:[box-shadow:var(--shadow-focus)] → --shadow-focus
    - pulsoCtaVariants {"variant":"['primary', 'secondary']"}: forced-colors:[:root[data-eg-register=pulso]_&]:text-[color:ButtonText] → unresolved
    - pulsoCtaVariants {"variant":"['primary', 'secondary']"}: forced-colors:[:root[data-eg-register=pulso]_&]:focus-visible:[box-shadow:none] → unresolved
  - asChild: boolean; Compose onto one compatible child through Radix Slot. Native type is not forwarded. Disabled children leave tab order; loading children remain focusable. (components[] · packages/ui/src/atoms/button/types.ts)
  - children: ReactNode; Non-empty visible action label; one compatible element when asChild is true. (components[] · packages/ui/src/atoms/button/types.ts)
  - icon: ReactNode; Optional decorative glyph, hidden from assistive technology. Button alone permits start/end placement under its scoped leading-icon amendment; end is the default. (components[] · packages/ui/src/atoms/button/types.ts)
  - iconPosition: enum (end, start); Side of the decorative icon slot, also used by the loading spinner. (components[] · packages/ui/src/atoms/button/types.ts)
  - labelWrap: boolean; Wrap the visible label, including long unbroken words; the entire control grows and remains clickable. Guaranteed for plain text and a compatible asChild link with plain text; other children are best effort. Avoid labelWrap in attached ButtonGroups. (components[] · packages/ui/src/atoms/button/types.ts)
  - loading: boolean; Pending operation: keeps focus, suppresses activation and replaces the icon with Spinner. The consumer owns announcements. Explicit disabled takes precedence over focus retention. (components[] · packages/ui/src/atoms/button/types.ts)
  - size: enum (lg, md, sm); Minimum height uses spacing tokens: lg 44.8px, md 38.4px and sm 32px. Use lg when the action must meet a 44px touch target. (components[] · packages/ui/src/atoms/button/types.ts)
  - variant: enum (dark, neutral, primary, secondary); Material treatment. neutral is the visible grey quiet action; use dark only on flood backgrounds. (components[] · packages/ui/src/atoms/button/types.ts)
### Checkbox
catalog[] · docs/catalog.json · @egdev/ui · atom · Checkbox
- Checkbox (components[] · packages/ui/src/atoms/checkbox/types.ts): Bare form checkbox with Radix-owned semantics, interaction and form integration.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - checkboxVariants base: p-0 → --spacing-0
    - checkboxVariants base: rounded-sm → --radius-sm
    - checkboxVariants base: shadow-[var(--shadow-well)] → --shadow-well
    - checkboxVariants base: data-[state=checked]:shadow-[var(--shadow-btn-primary)] → --shadow-btn-primary
    - checkboxVariants base: data-[state=indeterminate]:shadow-[var(--shadow-btn-primary)] → --shadow-btn-primary
    - checkboxVariants base: focus-visible:shadow-[var(--shadow-focus)] → --shadow-focus
    - checkboxVariants base: data-[state=checked]:focus-visible:shadow-[var(--shadow-focus)] → --shadow-focus
    - checkboxVariants base: data-[state=indeterminate]:focus-visible:shadow-[var(--shadow-focus)] → --shadow-focus
    - checkboxVariants base: forced-colors:focus-visible:outline-solid →
    - checkboxVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - checkboxVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - checkboxVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
  - checked: CheckboxCheckedState; Controlled state. When omitted, Radix manages state internally. (components[] · packages/ui/src/atoms/checkbox/types.ts)
  - defaultChecked: CheckboxCheckedState; Initial state for an uncontrolled checkbox. (components[] · packages/ui/src/atoms/checkbox/types.ts)
  - disabled: boolean; Prevents focus and activation without replacing the checked state. (components[] · packages/ui/src/atoms/checkbox/types.ts)
  - name: string; Form field name; omitted fields are not included in submission. (components[] · packages/ui/src/atoms/checkbox/types.ts)
  - onCheckedChange: ((checked: CheckboxCheckedState) => void); Notifies a user-driven toggle with the next checked state, never incoming prop changes. From indeterminate the next state is true. (components[] · packages/ui/src/atoms/checkbox/types.ts)
  - required: boolean; Requires a checked value for native form validation through Radix's hidden input. (components[] · packages/ui/src/atoms/checkbox/types.ts)
  - value: string; Value submitted when checked. (components[] · packages/ui/src/atoms/checkbox/types.ts)
### Chip
catalog[] · docs/catalog.json · @egdev/ui · atom · Toggle
- Chip (components[] · packages/ui/src/atoms/chip/types.ts): One pill in three modes: a pressable toggle (default), a static label or a navigation link.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - chipVariants base: gap-1.5 → --spacing
    - chipVariants base: px-2.5 → --spacing
    - chipVariants base: py-1.5 → --spacing
    - chipVariants base: rounded-full → --radius-full
    - chipVariants base: shadow-edge → --shadow-edge
    - chipVariants base: font-sans → --font-sans
    - chipVariants base: text-label-default → --text-label-default
    - chipVariants mode=toggle: data-[state=on]:shadow-[var(--shadow-edge-strong),var(--shadow-glow-base)] → --shadow-edge-strong, --shadow-glow-base
    - chipVariants mode=toggle: focus-visible:shadow-focus → --shadow-focus
    - chipVariants mode=toggle: data-[state=on]:focus-visible:shadow-focus → --shadow-focus
    - chipVariants mode=link: focus-visible:shadow-focus → --shadow-focus
    - chipVariants mode=link: aria-[current=page]:shadow-[var(--shadow-edge-strong)] → --shadow-edge-strong
    - chipVariants mode=link: aria-[current=true]:shadow-[var(--shadow-edge-strong)] → --shadow-edge-strong
    - chipVariants mode=link: aria-[current=page]:focus-visible:shadow-focus → --shadow-focus
    - chipVariants mode=link: aria-[current=true]:focus-visible:shadow-focus → --shadow-focus
  - children: ReactNode; Visible short label and accessible name in every mode. (components[] · packages/ui/src/atoms/chip/types.ts)
  - defaultPressed: boolean; Initial pressed state when uncontrolled. (components[] · packages/ui/src/atoms/chip/types.ts)
  - disabled: boolean; Removes the chip from the Tab order and blocks toggling; dims it to 45% opacity. (components[] · packages/ui/src/atoms/chip/types.ts)
  - external: boolean; Opens the destination in a new browsing context with safe rel values and a hidden notice. (components[] · packages/ui/src/atoms/chip/types.ts)
  - href: string; Destination of the anchor; required in link mode and rejected in every other mode. (components[] · packages/ui/src/atoms/chip/types.ts)
  - icon: ReactNode; Optional decorative leading visual, hidden from assistive technology. Omitted when absent. Size supplied content to the 14px wrapper; never supply focusable content. (components[] · packages/ui/src/atoms/chip/types.ts)
  - mode: enum (link, static, toggle); Selects the semantic role and rendered element. Toggle is the pressable default; static renders a plain span and link renders a native anchor. Selects the static role: a non-interactive label pill with no pressed state. Selects the link role: the same pill rendered as a native anchor for a real destination. (components[] · packages/ui/src/atoms/chip/types.ts)
  - newTabText: string; Localized notice appended for assistive technology when external is true. (components[] · packages/ui/src/atoms/chip/types.ts)
  - onPressedChange: ((pressed: boolean) => void); Called with the next pressed state after user interaction only. (components[] · packages/ui/src/atoms/chip/types.ts)
  - pressed: boolean; Controlled pressed state; the chip is uncontrolled when omitted. Incoming updates emit no event. (components[] · packages/ui/src/atoms/chip/types.ts)
### Countdown
catalog[] · docs/catalog.json · @egdev/ui · atom · —
- Countdown (components[] · packages/ui/src/atoms/countdown/types.ts): Passive remaining-time readout to one absolute deadline, named and quiet for assistive technology.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - countdownDateVariants base: font-sans → --font-sans
    - countdownDateVariants base: text-body-default → --text-body-default
    - countdownFooterDateVariants base: text-end → unresolved
    - countdownFooterVariants base: gap-x-3 → --spacing-3
    - countdownFooterVariants base: gap-y-2 → --spacing-2
    - countdownLabelVariants base: font-display → --font-display
    - countdownLabelVariants base: text-label-eyebrow → --text-label-eyebrow
    - countdownNameVariants base: font-display → --font-display
    - countdownNameVariants base: text-label-eyebrow → --text-label-eyebrow
    - countdownRootVariants tone=inherit: text-inherit → unresolved
    - countdownRowVariants base: gap-y-2 → --spacing-2
    - countdownRowVariants base: gap-x-countdown-column → --spacing-countdown-column
    - countdownStatusVariants base: font-sans → --font-sans
    - countdownStatusVariants base: text-body-default → --text-body-default
    - countdownValueVariants base: font-display → --font-display
    - countdownValueVariants size=md: text-countdown-md → --text-countdown-md
    - countdownValueVariants size=sm: text-countdown-sm → --text-countdown-sm
    - countdownValueVariants tone=inherit: text-inherit → unresolved
  - actions: ReactElement<unknown, string \| JSXElementConstructor<any>> \| null; One caller-owned Button or Link beside the date, outside the timer. Countdown still owns the date. Omit or pass null to keep the original layout. Non-element values are ignored. (components[] · packages/ui/src/atoms/countdown/types.ts)
  - deadline: number; Target instant in Unix epoch milliseconds: a safe integer whose UTC year is 1–9999. Zero and negative values are valid past instants. Strings, Date objects, fractions and non-finite or out-of-range numbers are never coerced: the timer shows unavailableText and runs no clock. (components[] · packages/ui/src/atoms/countdown/types.ts)
  - deadlineText: string; Human-readable date, time and timezone of the deadline, rendered in a native time element. The caller owns its localization and accuracy. A blank value warns and falls back to the deterministic UTC ISO string of the deadline. Omitted for an invalid deadline. (components[] · packages/ui/src/atoms/countdown/types.ts)
  - expiredText: string; Non-live explanation shown beside the zero readout once the deadline is reached. A blank value warns and uses the default. (components[] · packages/ui/src/atoms/countdown/types.ts)
  - initializingText: string; Placeholder shown before the first client clock sample, without digits. A blank value warns and uses the default. (components[] · packages/ui/src/atoms/countdown/types.ts)
  - label: string; Visible label that also names the timer. A blank value warns and uses the default. (components[] · packages/ui/src/atoms/countdown/types.ts)
  - onExpire: ((deadline: number) => void); Called once per deadline episode when the client first observes the deadline reached, including an already-past deadline at mount, with the normalized deadline. Never per tick, render or server render. Absent by default. (components[] · packages/ui/src/atoms/countdown/types.ts)
  - size: enum (md, sm); Digit scale preset. (components[] · packages/ui/src/atoms/countdown/types.ts)
  - tone: enum (canvas, inherit); Foreground treatment. `inherit` keeps the host foreground on every part (for example black on a flood field); `canvas` uses white digits with secondary labels and text. (components[] · packages/ui/src/atoms/countdown/types.ts)
  - unavailableText: string; Fallback shown for an invalid deadline, without digits or date metadata. A blank value warns and uses the default. (components[] · packages/ui/src/atoms/countdown/types.ts)
  - units: CountdownUnits; Column labels for days, hours, minutes and seconds, in that fixed order; English `days`, `hours`, `minutes`, `seconds` when omitted. No plural inflection is applied. A tuple with the wrong length or a blank entry warns and uses the complete default tuple. (components[] · packages/ui/src/atoms/countdown/types.ts)
### Dropzone
catalog[] · docs/catalog.json · @egdev/ui · atom · —
- Dropzone (components[] · packages/ui/src/atoms/dropzone/types.ts): Native drag, paste or pick target; consumers validate files and announce upload results.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - dropzoneVariants base: p-3 → --spacing-3
    - dropzoneVariants base: rounded-md → --radius-md
    - dropzoneVariants base: [box-shadow:none] → unresolved
    - dropzoneVariants base: text-label-default → --text-label-default
    - dropzoneVariants base: font-sans → --font-sans
    - dropzoneVariants base: text-center → unresolved
    - dropzoneVariants base: focus-visible:shadow-focus → --shadow-focus
    - dropzoneVariants base: forced-colors:focus-visible:outline-solid →
    - dropzoneVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - dropzoneVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - dropzoneVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - dropzoneVariants variant=default: gap-1.5 → --spacing
    - dropzoneVariants variant=inline: gap-2.5 → --spacing
  - accept: string; Native picker filter only; dropped and pasted files are never silently rejected. (components[] · packages/ui/src/atoms/dropzone/types.ts)
  - dropLabel: string; Visible text and accessible name while files are dragged over the target. (components[] · packages/ui/src/atoms/dropzone/types.ts)
  - label: string; Resting visible text and native button accessible name. (components[] · packages/ui/src/atoms/dropzone/types.ts)
  - multiple: boolean; Accept several files; otherwise only the first file is delivered from every input path. (components[] · packages/ui/src/atoms/dropzone/types.ts)
  - onFiles: (files: File[]) => void; Receives a non-empty array of picked, dropped or pasted files, without accept/size validation. (components[] · packages/ui/src/atoms/dropzone/types.ts)
  - variant: enum (default, inline); Square target by default; inline is a full-width row with a 56px minimum height. (components[] · packages/ui/src/atoms/dropzone/types.ts)
### Embed
catalog[] · docs/catalog.json · @egdev/ui · atom · AspectRatio
- Embed (components[] · packages/ui/src/atoms/embed/types.ts): Named, reserved frame for external content: a native iframe or consumer children in a recessed well.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - embedFallbackVariants base: p-6 → --spacing-6
    - embedFallbackVariants base: text-center → unresolved
    - embedFallbackVariants base: font-sans → --font-sans
    - embedFallbackVariants base: text-body-default → --text-body-default
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'xl' }) · packages/ui/src/atoms/embed/useEmbed.ts; see Surface anatomy
  - children: ReactNode; Consumer-owned content that a script or the app fills, for example a post blockquote that a provider script upgrades. It is rendered inside the reserved box with data-state ready and the root becomes a group named by label; the component never loads a script. Exclusive with src and the frame attributes. (components[] · packages/ui/src/atoms/embed/types.ts)
  - fallback: ReactNode; Consumer-supplied alternative rendered in place of the frame or the children in the fallback state, inside the reserved box. Expected content is a short, localized explanation plus a link to the original. It must fit the box, because overflow is clipped. There is no built-in text: without a renderable fallback an empty reserved box is rendered and a development warning is raised. (components[] · packages/ui/src/atoms/embed/types.ts)
  - label: string; Accessible name of the embedded content, never rendered visibly: the iframe title in the frame branch and the name of the root group when no iframe is rendered. Describe the content (for example "Keynote recording" or "Post by (components[] · packages/ui/src/atoms/embed/types.ts)
  - loading: enum (eager, lazy); Native deferral of the frame request until it nears the viewport; use eager for embeds above the fold. Only available with src. (components[] · packages/ui/src/atoms/embed/types.ts)
  - ratio: number; Width divided by height of the reserved box. Every state keeps the box, so a state change never moves the layout; the parent owns the width. A positive finite number whose reciprocal percentage is finite is used as given, and anything else silently falls back to the default. (components[] · packages/ui/src/atoms/embed/types.ts)
  - src: string; Document URL of the external content, rendered in a native iframe that mounts after the first client render, so a server render never starts the request. Only http: and https: URLs are accepted, absolute, scheme-relative or relative, as resolved by the WHATWG URL parser. An absent, empty or whitespace-only value renders the fallback state; any other scheme (javascript:, data:, blob:, vbscript:, file:) or an unparsable value renders the fallback state and warns in development. A different value mounts a fresh frame and restarts loading. Exclusive with children. (components[] · packages/ui/src/atoms/embed/types.ts)
### FieldMessage
catalog[] · docs/catalog.json · @egdev/ui · atom · —
- FieldMessage (components[] · packages/ui/src/atoms/field-message/types.ts): A form annotation; tone alone never validates or announces.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - fieldMessageVariants base: gap-1.5 → --spacing
    - fieldMessageVariants base: font-sans → --font-sans
    - fieldMessageVariants base: text-label-default → --text-label-default
    - fieldMessageVariants base: font-[var(--text-body-muted--font-weight)] → --text-body-muted--font-weight
  - children: ReactNode; Plain text works with every tone. An empty string renders nothing. Rich description, such as code, a link or a supplemental button. Null, undefined, booleans and the empty string render nothing. (components[] · packages/ui/src/atoms/field-message/types.ts)
  - icon: enum (alert, arrow-down, arrow-left, arrow-right, arrow-up-right, bell, bookmark, bot, calendar, check, chevron-down, circle-alert, circle-check, close, compass, copy, discord, download, external-link, flask, github, grip, hammer, inbox, info, instagram, keyboard, layout-grid, lightbulb, linkedin, log-out, menu, minus, palette, panel-left-close, panel-left-open, pause, pencil, play, plug, plus, radio, refresh-cw, search, send, settings, shuffle, terminal, tiktok, trash, twitch, upload, user, users, x, youtube); Optional decorative glyph override. When omitted, semantic tones derive their status glyph; description has no glyph. No accessible label is added to the icon. (components[] · packages/ui/src/atoms/field-message/types.ts)
  - tone: enum (description, error, info, success, warning); Semantic text treatment; does not set control validity or a live-region role. Rich content is available only in the description tone, including when tone is omitted. (components[] · packages/ui/src/atoms/field-message/types.ts)
### Flag
catalog[] · docs/catalog.json · @egdev/ui · atom · —
- Flag (components[] · packages/ui/src/atoms/flag/types.ts): One decorative national flag with fixed inline SVG artwork for a named host.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - flagFrameVariants base: rounded-[calc(var(--radius-sm)/2)] → --radius-sm
  - code: enum (es, gb); Lowercase country code: Spain (es) or the United Kingdom (gb). (components[] · packages/ui/src/atoms/flag/types.ts)
### Gauge
catalog[] · docs/catalog.json · @egdev/ui · atom · — (native role=meter)
- Gauge (components[] · packages/ui/src/atoms/gauge/types.ts): A passive, bounded circular measurement; center content must be non-interactive.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - gaugeArcVariants base: rounded-full → --radius-full
    - gaugeCenterVariants base: text-label-default → --text-label-default
    - gaugeCenterVariants base: font-sans → --font-sans
    - gaugeCircleVariants base: p-0 → --spacing-0
    - gaugeCircleVariants base: rounded-[var(--radius-full)] → --radius-full
    - gaugeCircleVariants base: [box-shadow:none] → unresolved
    - gaugeCueVariants base: gap-2 → --spacing-2
    - gaugeCueVariants base: text-label-default → --text-label-default
    - gaugeCueVariants base: font-sans → --font-sans
    - gaugeRootVariants base: gap-2 → --spacing-2
    - gaugeRootVariants base: rounded-none → --radius-none
    - gaugeRootVariants base: shadow-none → unresolved
    - gaugeRootVariants base: hover:shadow-none → unresolved
    - gaugeRootVariants base: font-sans → --font-sans
    - gaugeRootVariants base: text-label-default → --text-label-default
  - center: ReactNode; Decorative, non-interactive icon, number or short text; meaning belongs in label or valueText. No center content when omitted. (components[] · packages/ui/src/atoms/gauge/types.ts)
  - label: string; Required non-empty accessible name for the magnitude. (components[] · packages/ui/src/atoms/gauge/types.ts)
  - size: number \| GaugeSize; sm/md/lg use 40/56/80px; any finite positive CSS-pixel diameter, including fractions, has no cap. Invalid numeric sizes fall back to md (56px), independently of measurement clamping. (components[] · packages/ui/src/atoms/gauge/types.ts)
  - state: enum (critical, muted, normal, warning); Consumer-selected condition, independent of value; no automatic thresholds. Consumer-selected non-normal condition; requires stateText, never disabled semantics. (components[] · packages/ui/src/atoms/gauge/types.ts)
  - stateText: string; Optional visible condition description, connected through aria-describedby. Omitted when not supplied in the normal state. Required non-empty visible description, accompanied by an icon and connected through aria-describedby. (components[] · packages/ui/src/atoms/gauge/types.ts)
  - unavailableText: string; Non-empty readable fallback for non-finite values; no measurement, center or state cue is presented. (components[] · packages/ui/src/atoms/gauge/types.ts)
  - value: number; Finite values clamp to 0–100; non-finite values are unavailable. (components[] · packages/ui/src/atoms/gauge/types.ts)
  - valueText: string; Coherent contextual measurement equivalent; retain the normalized decimal value. When omitted for finite values, uses the normalized decimal "X / 100". Non-finite values expose no aria-valuetext. (components[] · packages/ui/src/atoms/gauge/types.ts)
### Icon
catalog[] · docs/catalog.json · @egdev/ui · atom · AccessibleIcon
- Icon (components[] · packages/ui/src/atoms/icon/types.ts): One inline glyph from the closed system set; decorative unless a label names it.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
  - filled: boolean; Fills the glyph with currentColor in addition to its stroke, e.g. a solid play triangle. (components[] · packages/ui/src/atoms/icon/types.ts)
  - label: string; Accessible name for an informative icon, exposed through Radix AccessibleIcon. When omitted or empty, the icon is decorative and hidden from assistive technology. (components[] · packages/ui/src/atoms/icon/types.ts)
  - name: enum (alert, arrow-down, arrow-left, arrow-right, arrow-up-right, bell, bookmark, bot, calendar, check, chevron-down, circle-alert, circle-check, close, compass, copy, discord, download, external-link, flask, github, grip, hammer, inbox, info, instagram, keyboard, layout-grid, lightbulb, linkedin, log-out, menu, minus, palette, panel-left-close, panel-left-open, pause, pencil, play, plug, plus, radio, refresh-cw, search, send, settings, shuffle, terminal, tiktok, trash, twitch, upload, user, users, x, youtube); Glyph to draw from the closed 56-name system icon set. (components[] · packages/ui/src/atoms/icon/types.ts)
  - size: enum (lg, md, sm); Preset square size: sm 12.8px (size-4), md 16px (--icon-size), lg 22.4px (size-7). Containers needing other sizes pass a spacing-scale size-* utility in className, which wins over the preset. (components[] · packages/ui/src/atoms/icon/types.ts)
### IconButton
catalog[] · docs/catalog.json · @egdev/ui · atom · Slot + AccessibleIcon
- IconButton (components[] · packages/ui/src/atoms/icon-button/types.ts): Icon-only native action or slotted link with a required, visually hidden accessible name.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - iconButtonVariants base: p-0 → --spacing-0
    - iconButtonVariants base: focus-visible:shadow-focus → --shadow-focus
    - iconButtonVariants base: forced-colors:focus-visible:outline-solid →
    - iconButtonVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - iconButtonVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - iconButtonVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - iconButtonVariants variant=ghost: rounded-md → --radius-md
    - iconButtonVariants variant=ghost: shadow-none → unresolved
    - iconButtonVariants variant=ghost: [&:not([data-disabled]):active:not(:focus-visible)]:shadow-btn-pressed → --shadow-btn-pressed
    - iconButtonVariants variant=outline: rounded-full → --radius-full
    - iconButtonVariants variant=outline: shadow-[var(--shadow-edge),var(--shadow-elev-1)] → --shadow-edge, --shadow-elev-1
    - iconButtonVariants variant=outline: [&:not([data-disabled]):hover:not(:focus-visible):not(:active)]:shadow-[var(--shadow-edge-strong),var(--shadow-elev-1),var(--shadow-glow-base)] → --shadow-edge-strong, --shadow-elev-1, --shadow-glow-base
    - iconButtonVariants variant=outline: [&:not([data-disabled]):active:not(:focus-visible)]:shadow-btn-pressed → --shadow-btn-pressed
    - iconButtonVariants variant=primary: rounded-md → --radius-md
    - iconButtonVariants variant=primary: shadow-btn-primary → --shadow-btn-primary
    - iconButtonVariants variant=primary: [&:not([data-disabled]):hover:not(:focus-visible):not(:active)]:shadow-btn-primary-hover → --shadow-btn-primary-hover
    - iconButtonVariants variant=primary: [&:not([data-disabled]):active:not(:focus-visible)]:shadow-btn-pressed → --shadow-btn-pressed
    - iconButtonVariants variant=secondary: rounded-md → --radius-md
    - iconButtonVariants variant=secondary: shadow-[var(--shadow-edge-strong),var(--shadow-elev-1)] → --shadow-edge-strong, --shadow-elev-1
    - iconButtonVariants variant=secondary: [&:not([data-disabled]):hover:not(:focus-visible):not(:active)]:shadow-[var(--shadow-edge-strong),var(--shadow-elev-1),var(--shadow-glow-base)] → --shadow-edge-strong, --shadow-elev-1, --shadow-glow-base
    - iconButtonVariants variant=secondary: [&:not([data-disabled]):active:not(:focus-visible)]:shadow-btn-pressed → --shadow-btn-pressed
    - iconButtonVariants {"variant":"outline"}: [:root[data-eg-register=pulso]_&]:[box-shadow:none] → unresolved
    - iconButtonVariants {"variant":"outline"}: [:root[data-eg-register=pulso]_&]:focus-visible:[box-shadow:var(--shadow-focus)] → --shadow-focus
    - iconButtonVariants {"variant":"outline"}: [:root[data-eg-register=pulso]_&:not([data-disabled]):hover:not(:focus-visible):not(:active)]:[box-shadow:none] → unresolved
  - asChild: boolean; Apply the control to one child through Radix Slot. Supply one empty anchor/router host that spreads props and forwards refs. The host must provide an unclipped positioning context, no competing ::after, overlay or stacking conflict, and no ancestor scaling. IconButton inserts its icon and hidden name. (components[] · packages/ui/src/atoms/icon-button/types.ts)
  - children: ReactElement<unknown, string \| JSXElementConstructor<any>>; Single host element when asChild is true; not visible label content. Omitted in native mode. (components[] · packages/ui/src/atoms/icon-button/types.ts)
  - icon: ReactElement<unknown, string \| JSXElementConstructor<any>>; One decorative Icon (without its own label) or SVG element, hidden from assistive technology. (components[] · packages/ui/src/atoms/icon-button/types.ts)
  - label: string; Clear, non-empty accessible name rendered as Radix visually hidden text, not aria-label. (components[] · packages/ui/src/atoms/icon-button/types.ts)
  - size: enum (lg, md, sm); Visible square: sm 25.6px, md 32px, lg 38.4px; glyph: sm 12.8px, otherwise 16px. Enabled controls have a centered 44.8px invisible square under default tokens for all pointers. Reserve an unclipped visible gap at least one spacing token above the sum of adjacent target outsets. Under default tokens use gap-7 for sm/sm, gap-6 for sm/md, gap-5 for sm/lg or md/md, gap-4 for md/lg and gap-3 for lg/lg. Local token overrides and ancestor transforms may reduce targets. ButtonGroup and Tabs scroll controls deliberately disable the extension. (components[] · packages/ui/src/atoms/icon-button/types.ts)
  - variant: enum (ghost, outline, primary, secondary); Visual treatment. Outline is the round treatment; it is the web social-row treatment used at lg. Every other treatment uses radius-md. Secondary alone retains the approved alpha-red-15 pressed background. In the Pulso register outline is flat: a white line, no sheen or shadow, and a translucent fill inside bounded glass (near-black elsewhere); hover takes a red line and, inside bounded glass, a red tint. (components[] · packages/ui/src/atoms/icon-button/types.ts)
### Indicator
catalog[] · docs/catalog.json · @egdev/ui · atom · —
- Indicator (components[] · packages/ui/src/atoms/indicator/types.ts): Passive corner decoration; children retain their own meaning, identity and interaction.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - indicatorMarkerGeometryVariants base: rounded-full → --radius-full
    - indicatorMarkerPaintVariants variant=dot: shadow-[var(--shadow-edge)] → --shadow-edge
    - indicatorMarkerPaintVariants variant=count: px-1 → --spacing-1
    - indicatorMarkerPaintVariants variant=count: py-0 → --spacing-0
    - indicatorMarkerPaintVariants variant=count: font-sans → --font-sans
    - indicatorMarkerPaintVariants variant=count: text-label-default → --text-label-default
    - indicatorMarkerPaintVariants variant=count: shadow-[var(--shadow-edge),var(--shadow-elev-1)] → --shadow-edge, --shadow-elev-1
    - indicatorMarkerPaintVariants variant=icon: shadow-[var(--shadow-edge),var(--shadow-elev-1)] → --shadow-edge, --shadow-elev-1
  - badgeIcon: enum (alert, arrow-down, arrow-left, arrow-right, arrow-up-right, bell, bookmark, bot, calendar, check, chevron-down, circle-alert, circle-check, close, compass, copy, discord, download, external-link, flask, github, grip, hammer, inbox, info, instagram, keyboard, layout-grid, lightbulb, linkedin, log-out, menu, minus, palette, panel-left-close, panel-left-open, pause, pencil, play, plug, plus, radio, refresh-cw, search, send, settings, shuffle, terminal, tiktok, trash, twitch, upload, user, users, x, youtube); Decorative origin glyph; available only in the icon branch. Closed system glyph for origin/network decoration. Meaning belongs in child text/name. (components[] · packages/ui/src/atoms/indicator/types.ts)
  - children: ReactNode; Meaningful anchor content rendered directly, without cloning. Null/empty content is valid. (components[] · packages/ui/src/atoms/indicator/types.ts)
  - count: number; Supplementary total; available only in the count branch. Positive safe-integer total. Zero, invalid and unsafe inputs suppress only the marker. No coercion, rounding, automatic announcement or data clamping. (components[] · packages/ui/src/atoms/indicator/types.ts)
  - max: number; Display overflow threshold; available only in the count branch. Positive safe-integer display threshold. Larger totals show threshold-plus-sign text; invalid thresholds fall back to 99, without invalidating the underlying count. (components[] · packages/ui/src/atoms/indicator/types.ts)
  - position: enum (bottom-left, bottom-right, top-left, top-right); Physical corner of the shared anchor footprint; does not flip in RTL or avoid collisions. (components[] · packages/ui/src/atoms/indicator/types.ts)
  - size: enum (md, sm); Marker geometry preset, independent of child dimensions. Counts may grow with text zoom. (components[] · packages/ui/src/atoms/indicator/types.ts)
  - tone: enum (brand, danger, info, neutral, success, warning); Supplementary signal color family; meaning must also exist in readable consumer content. (components[] · packages/ui/src/atoms/indicator/types.ts)
  - variant: enum (count, dot, icon); Empty decorative marker. Count and icon branches require their explicit variant. Decimal supplementary count, not a primary measurement. Existing decorative origin/network glyph, not an action. (components[] · packages/ui/src/atoms/indicator/types.ts)
### Input
catalog[] · docs/catalog.json · @egdev/ui · atom · —
- Input (components[] · packages/ui/src/atoms/input/types.ts): Native text control with optional decorative slots; loading stays editable and announcements are consumer-owned.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - inputControlVariants base: rounded-md → --radius-md
    - inputControlVariants base: shadow-[var(--shadow-well)] → --shadow-well
    - inputControlVariants base: font-sans → --font-sans
    - inputControlVariants base: focus-visible:shadow-[var(--shadow-well),var(--shadow-focus)] → --shadow-well, --shadow-focus
    - inputControlVariants base: forced-colors:focus-visible:outline-solid →
    - inputControlVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - inputControlVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - inputControlVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - inputControlVariants size=md: px-3 → --spacing-3
    - inputControlVariants size=md: py-2 → --spacing-2
    - inputControlVariants size=md: text-body-default → --text-body-default
    - inputControlVariants size=sm: px-3 → --spacing-3
    - inputControlVariants size=sm: py-1.5 → --spacing
    - inputControlVariants size=sm: text-label-default → --text-label-default
    - inputControlVariants variant=code: font-mono → --font-mono
    - inputControlVariants variant=code: text-code → --text-code
    - inputControlVariants icon=true: pl-9 → --spacing
    - inputControlVariants loading=true: pr-9 → --spacing
    - inputControlVariants {"size":"sm","variant":"default"}: font-[var(--text-body-default--font-weight)] → --text-body-default--font-weight
  - icon: ReactNode; Optional decorative leading icon inside the well, hidden from assistive technology; its meaning must also exist in the accessible name. No icon is rendered when omitted. (components[] · packages/ui/src/atoms/input/types.ts)
  - loading: boolean; Show a decorative trailing Spinner and set aria-busy on the native input. The input stays editable unless disabled or readOnly; the consumer owns status announcements. (components[] · packages/ui/src/atoms/input/types.ts)
  - size: enum (md, sm); Control height preset: `md` 44px, `sm` 36px for toolbars and dialog footers. (components[] · packages/ui/src/atoms/input/types.ts)
  - type: enum (email, number, password, search, tel, text, url); Text-entry input type, narrowed from the native attribute. (components[] · packages/ui/src/atoms/input/types.ts)
  - variant: enum (code, default); Visual treatment; `code` uses the mono font on the darker well for code, URLs and commands. (components[] · packages/ui/src/atoms/input/types.ts)
### Kbd
catalog[] · docs/catalog.json · @egdev/ui · atom · —
- Kbd (components[] · packages/ui/src/atoms/kbd/types.ts): One keyboard key or shortcut glyph; symbol keys may carry a spoken label.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - kbdVariants base: rounded-sm → --radius-sm
    - kbdVariants size=sm: px-1 → --spacing-1
    - kbdVariants size=sm: py-0 → --spacing-0
    - kbdVariants size=sm: font-sans → --font-sans
    - kbdVariants size=sm: text-label-default → --text-label-default
    - kbdVariants size=md: px-1.5 → --spacing
    - kbdVariants size=md: py-0.5 → --spacing
    - kbdVariants size=md: font-sans → --font-sans
    - kbdVariants size=md: text-label-default → --text-label-default
  - children: string; Short key text, for example `⌘K`, `Ctrl` or `Esc`. Plain text only; it never wraps. (components[] · packages/ui/src/atoms/kbd/types.ts)
  - label: string; Spoken key name for symbol keys, for example `Command K`. When set, the visible glyph is hidden from assistive technology and this name is read instead. When omitted or empty, the children are read as-is. (components[] · packages/ui/src/atoms/kbd/types.ts)
  - size: enum (md, sm); Keycap density. Use sm for tighter padding without shrinking the key text. (components[] · packages/ui/src/atoms/kbd/types.ts)
### Link
catalog[] · docs/catalog.json · @egdev/ui · atom · Slot + VisuallyHidden
- Link (components[] · packages/ui/src/atoms/link/types.ts): Standalone navigation link with an optional decorative arrow and new-tab notice.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - linkVariants base: gap-2 → --spacing-2
    - linkVariants base: font-sans → --font-sans
    - linkVariants base: text-label-default → --text-label-default
    - linkVariants base: focus-visible:[box-shadow:var(--shadow-focus)] → --shadow-focus
    - linkVariants base: focus-visible:rounded-sm → --radius-sm
    - linkVariants base: forced-colors:focus-visible:outline-solid →
    - linkVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - linkVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - linkVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - linkVariants variant=plain: pb-0 → --spacing-0
    - linkVariants variant=underlined: pb-0 → --spacing-0
    - linkVariants variant=quiet: pb-0 → --spacing-0
  - arrow: boolean; Show the trailing decorative right arrow, independent of external. (components[] · packages/ui/src/atoms/link/types.ts)
  - asChild: boolean; Use the native anchor; href supplies its destination. Render onto one prop-spreading, ref-forwarding anchor child through Radix Slot. The child owns href and must preserve anchor navigation semantics. (components[] · packages/ui/src/atoms/link/types.ts)
  - children: ReactNode; Descriptive visible link text; exactly one anchor element when asChild is true. (components[] · packages/ui/src/atoms/link/types.ts)
  - external: boolean; Open in a new tab with safe rel tokens and a hidden notice; the arrow still points right. (components[] · packages/ui/src/atoms/link/types.ts)
  - href: string; Native destination, required unless asChild is true. Not available with asChild: the child supplies its destination. (components[] · packages/ui/src/atoms/link/types.ts)
  - newTabText: string; Localized screen-reader notice appended only when external is true. (components[] · packages/ui/src/atoms/link/types.ts)
  - variant: enum (plain, quiet, underlined); Appearance axis. plain is the default treatment: link-coloured text with a text underline at rest that is removed on hover, where the arrow still moves. The ink changes on hover only on an overlay to `--color-link-hover`. quiet is for links inside cards and footer navigation: neutral text with a brand-coloured underline at rest, removed on hover the same way; not for inline prose. `underlined` is deprecated: it is an alias that renders exactly like plain, kept so existing consumers do not break, and it will be removed in a later major. Omit the prop instead of requesting underlined. (components[] · packages/ui/src/atoms/link/types.ts)
### Logo
catalog[] · docs/catalog.json · @egdev/ui · atom · —
- Logo (components[] · packages/ui/src/atoms/logo/types.ts): The egdev brand logo: the isotype or the wordmark, as a named image or a named native link.
  - Copyable inline SVG (mark) · assets[] · packages/ui/src/atoms/logo/Logo.tsx, packages/ui/src/atoms/logo/useLogo.ts, packages/ui/src/atoms/logo/logo-artwork.ts, packages/ui/src/atoms/logo/types.ts · tokens: --logo-red, --logo-red-shade
    Define these CSS custom properties from the token tables in the artboard. Wordmark is for canvas or surface backgrounds; use an appropriate accessible name or link.

```html
<svg role="img" aria-label="egdev" viewBox="0 0 638.45 612.37"><polygon fill="var(--logo-red)" points="415.52 185.14 415.52 231.18 350.31 197.81 350.31 315.25 638.45 466.95 638.45 297.64 415.52 185.14"></polygon><polygon fill="var(--logo-red-shade)" points="288.15 152.23 288.15 315.25 0 466.95 0 297.64 288.15 152.23"></polygon><polygon fill="var(--logo-red)" points="0 297.64 288.15 449.34 288.15 612.37 0 466.95 0 297.64"></polygon><polygon fill="var(--logo-red-shade)" points="638.45 297.64 350.31 449.34 350.31 612.37 638.45 466.95 638.45 297.64"></polygon><polygon fill="var(--logo-red)" points="432.36 157.09 353.05 116.52 353.05 37.2 432.36 77.77 432.36 157.09"></polygon><polygon fill="var(--logo-red)" points="521.88 74.4 472.66 49.22 472.66 0 521.88 25.18 521.88 74.4"></polygon><polygon fill="var(--logo-red)" points="555.8 219.34 487.96 184.64 487.96 116.8 555.8 151.5 555.8 219.34"></polygon></svg>
```
  - Copyable inline SVG (wordmark) · assets[] · packages/ui/src/atoms/logo/Logo.tsx, packages/ui/src/atoms/logo/useLogo.ts, packages/ui/src/atoms/logo/logo-artwork.ts, packages/ui/src/atoms/logo/types.ts · tokens: --color-primitive-white, --logo-red, --logo-red-shade
    Define these CSS custom properties from the token tables in the artboard. Wordmark is for canvas or surface backgrounds; use an appropriate accessible name or link.

```html
<svg role="img" aria-label="egdev" viewBox="0 0 653 258"><path fill="var(--color-primitive-white)" d="M381.6 89.9c.7.1 1.4.5 2 1.2 0 .2-.1.3-.4.4-.1 0-.3 0-.5.1h-.3l-.8.4h.3c.2 0 .2 0 .2 0l-.7.2c-.2.1-.4.3-.7.4l-.2.2c-.5.2-.8.3-.9.2-.2.1-.4.2-.8.3-.2.1-.5.2-.8.4-.1 0-.3.1-.3.2-.4 0-.6.1-.8.3-.2.1-.4.2-.6.2-.6.3-1.5.6-2.5 1-.9.5-1.7.8-2.4 1.1-.6.2-1.1.4-1.5.5-.4.3-.7.5-.9.4-.6.1-1.1.3-1.8.6-.6.3-1.2.5-1.8.8-.5.2-1 .5-1.6.7-.4.2-.8.3-1.1.3-.3 0-.4-.1-.5-.4l-.8-.1c0-.1.1-.2.3-.3-8.5 5-15.1 8.1-19.7 9.4-2.9 1.2-4.8 1.8-5.7 1.8-1.5.8-2.2 1.9-2 3.2-.2 0-.3.1-.4.2-.1.1-.1.2.1.4.1.3.1.6-.1 1-.2.4-.1.6.1.7-.2.7-.4 1.5-.6 2.3-.3.7-.4 1.2-.4 1.5-.1.4-.2.7-.4 1-.1.3-.1.4-.1.4.1.4-.2 1.6-.9 3.6-.3.9-.1 1.3.4 1.3.1-.1.2-.1.4-.1 1.9-.3 3.4-.3 4.3.1 1.5-.3 2.4-.3 2.6-.1 0-.2 1.7-.3 4.8-.4l2.1-.3c0 0-.1 0-.3 0-.4-.1-.3-.2.4-.2.2 0 .3 0 .5.1.2.1.3.2.4.4.2.1.3.1.4.1-.1.2-.1.3.1.3.3 0 .4 0 .5.1.1 0 .2 0 .2.1 0 0 .1.1.2.3.2.2.3.3.3.2-.2.5-.3.5-.4 0-.1.2 0 .4.2.7.4.1.2.4-.6.7-.8.6-2.3 2-4.6 4-2.3 2-4.2 3.5-5.5 4.2-.5.3-1 .6-1.6.9-.5.3-.9.5-1.4.8-.3.2-.6.3-1 .5 0 .1 0 .1 0 .1-.8.3-1.7.7-2.5 1.2-.8.4-1.5.7-2 .7-.6.1-1.2.5-1.9 1.1-.7.6-1.1.9-1.4.9-1.1 1.8-2.5 4.4-4.1 8-1.5 3.6-2.3 5.5-2.4 5.8-.2.6-.6 1.2-1.2 1.9-.5.6-.7 1.1-.6 1.4-.1.3-.3.5-.5.8-.3.2-.5.3-.5.4-.1.1-.1.2.1.4-.1.2-.3.4-.5.5-.3.1-.5.2-.7.5-.1.4-.3.8-.5 1.3-.1.3-.4.6-.6.9-.2.2-.4.6-.7 1-.1.3-.3.7-.5 1-.2.3-.4.6-.6.9-.2.3-.3.5-.4.6-.1.2-.2.4-.4.7-.1.2-.1.4-.2.6 0 .1-.2.3-.4.7-.2.2-.3.5-.4.9-.1.2-.1.4-.1.6.3-.1.5-.1.5 0-.2.3-.4.5-.5.4-.2-.2-.3-.2-.3-.1-.1.2-.1.3 0 .3l.4.2c-.3.6-.5.8-.6.5-.1-.2-.2-.2-.3-.2 0 .1.1.3.3.4.2.3.2.5 0 .5-.2.2-.3.4-.3.7 0 .2-.2.1-.5-.1v1l-.1-.1c-.2 0-.3.1-.3.1.4.2.4.4 0 .5-.2 0-.3 0-.2.1-.1.2-.3.4-.4.8-.2.2-.3.5-.4.6 0 .1-.1.3-.1.7-.1.2-.1.4 0 .6.1 0 .2-.1.2-.2.1-.1.3-.2.5-.2.4-.1.6 0 .7.2-.3-.3-.4-.5-.3-.7.1-.2.2-.4.3-.5.1-.1.4-.2.6-.3.3-.1.4-.3.5-.3.4-.1.8-.4 1.2-.9.4-.5.7-.8.9-.9.1 0 .3-.1.4-.3.1-.2.2-.3.2-.4.1-.1.2-.1.4 0 .2-.2.3-.4.4-.5.1-.1.4-.1.6-.1.3 0 .4 0 .5 0 .2-.6.7-1 1.4-1.3.8-.3 1.1-.8 1.1-1.4 0 .1-.1.1-.2.1.1-.1.2 0 .2.2 0 .1 0 .2 0 .2.1 0 .2 0 .2-.1 0-.2 0-.3 0-.3.3-.1.4-.1.4-.1.1.2.2.2.3 0 0-.3.2-.3.3-.3 0-.2.1-.4.6-.6.4-.3.6-.4.6-.4 1.2-1.6 2.3-2.5 3.2-2.8.2-.1.3-.3.5-.5.3-.3.5-.5.6-.5.8-.7 1.2-1 1.2-1 .2-.1.3-.2.3-.2 0-.1.3-.2.6-.2 0 0 0-.1.1-.3.1-.2.1-.2.1-.2.1-.1.3-.1.4 0 .1-.5.3-.8.7-.9l.1-.2h.1c.5-.4 1-.6 1.4-.6.3-.3.6-.6.9-1 .4-.4.5-.4.5-.2 1.1-1.4 2-2.1 2.9-2.1.1 0 .2 0 .2.1v-.1c-.2-.3-.1-.5.4-.7.5-.1.6-.4.4-.7.7-.1 1-.1 1 0-.1-.3-.1-.5 0-.6.2-.1.3-.2.5-.2.2-.1.3-.2.3-.3 0-.2.1-.4.5-.5.3-.1.5-.1.5-.1.3-.2.5-.3.8-.5.2-.3.4-.4.6-.5.2-.2.3-.3.5-.3 1.2-.8 2.2-1.5 2.8-2 .3-.2.5-.4.7-.5.1-.2.3-.3.5-.4.2-.1.3-.2.4-.3.1-.1.3-.2.5-.4.2-.1.3-.3.5-.5.7-.1 1.1-.3 1.3-.6.2-.4.5-.5.7-.5.1-.4.3-.5.4-.5.2 0 .3-.1.3-.2 1.2-.8 1.8-1.3 1.9-1.3.1-.1.2-.3.4-.5.2-.2.3-.4.4-.5.4-.2.9-.3 1.5-.1.6-.3 1 0 1.2.6-1 .9-1.5 1.3-1.6 1.3 0-.1 0-.2 0-.2-.3.3-.6.7-.9 1.1-.1.4-.3.6-.5.7 0 .1-.2.3-.6.6-.5.2-.7.4-.7.4 0 .1.1.1.2.2 0 .1 0 .2-.2.2-.2 0-.5.3-.7.9-1.1 1.3-2.1 2.3-3 2.8v.4c0 0 0 .1-.1.2-.4.6-.7.8-.8.7-.1-.2-.2-.3-.2-.3-.1 0-.2.1-.2.3.1 0 .1.1 0 .1l-.2-.3.1.7v.2c-.1 0-.2.1-.4.4-.1.2-.4.4-.6.6-.2.3-.4.5-.6.6-.1 0-.3.2-.4.3-.1.1-.2.3-.3.4-.1.1-.2.2-.2.2-2 2.7-4.1 4.6-6.4 5.6-.5-.4-.7-.5-.7-.3 0 .2 0 .3-.1.4 0 .1.1.2.2.3.4.3.5.6.3.7-.5.5-.8.8-.8.8-.1.4-.3.4-.4 0 0-.1-.1-.2-.1-.3l-.1.3c.1.5 0 .8-.1.9-.2 0-.3.1-.4.3-.3 0-.7.3-1.3.9-.5.4-.9.6-1.2.6-.1.1-.2.1-.2.1-.2-.2-.3-.2-.3.1 0-.1-.1-.1-.1.2-.1.4-.2.6-.2.6-.3.2-.5.1-.6-.2.3.6.3 1.1.2 1.4-.2.2-.6.6-1.3 1-.6.4-1 .7-1.2.8-.2.1-.4.3-.6.5-.2.1-.4.4-.6.6-.2.3-.4.5-.6.7-.1.1-.3.3-.5.3-.2.2-.5.4-.7.5-.3.2-.5.3-.5.4-.1 0-.2.1-.3.3-.1.1-.2.2-.3.4-.3.1-.6.2-.7.5-.2.2-.3.4-.3.5-1.9 1.5-3.5 2.6-4.8 3.2-.1.1-.1.2 0 .3-.2 0-.3 0-.4 0-.3-.4-.3-.6-.2-.7.2-.1.3.1.4.4.1-.5 0-.8-.2-.8-.2 0-.5.1-.8.3-.3.2-.5.2-.5.2-.9.6-1.3.9-1.4 1.1.2 0 .2.2 0 .6-.1.3-.1.5.1.5 0-.1.1-.2.3-.2l.5-.4c.4-.5.8-.5 1.1-.2.3.2.2.4-.2.6-.4.2-1 .5-1.8.9-.9.4-1.5.9-1.8 1.4-.2.2-1.1.7-2.7 1.4-.3.1-.4.3-.1.4-.1.3-.3.3-.7.1-.3-.3-.5-.4-.5-.4.4.6.2.9-.4 1-.5.2-.7.3-.7.4.4-.1.7-.1.7 0 .1.1 0 .2-.2.3-.3.1-.5.2-.7.2-.2 0-.8.1-1.8.4-.9.3-1.4.3-1.5-.1.1.2.1.4 0 .5-.1.1-.2.1-.2.1 0 0-.1 0-.2 0-.1-.2-.5-.5-1-.6-.4-.2-.7-.4-.8-.5-3.3 0-5.4-.5-6.2-1.6-.9-.9-.8-2.7.1-5.5-.3-.1-.3-.5-.1-1.1.1-.7.2-1.1.2-1.2.1-.2.2-.5.4-.9.1-.3.1-.5.1-.5.6-1.7 1.5-4.6 2.7-8.8.8-2 1.2-3 1.3-3.1-.1-.3-.1-.5-.1-.6.1-.2.1-.4.2-.7.2-.3.3-.5.3-.6 2.8-7.8 4.5-12.1 5-13.1-.5-.2-.7-.4-.7-.5v-.2c-.4-.1-.7-.2-.9-.3-.1-.2-.3-.4-.5-.8-.1-.3-.4-.6-.6-.7-.3-.2-.9-.5-1.8-.8-.9-.3-1.6-.7-2.1-1-.4-.4-.4-.7-.1-1.2.2-.3.1-.4-.1-.2l-.8.6c-1.1-.9-1.6-1.4-1.6-1.5-.1-.2-.3-.4-.4-.7-.5-.6-.5-.9-.2-1.1 0-.2.1-.4.3-.5.1-.3.1-.5.1-.5.2-.6.7-1.1 1.4-1.6.8-.6 1.3-1 1.6-1.4 0-.2.2-.5.6-.8.4-.2.7-.4.7-.5 0-.1.2-.2.3-.2.1 0 .2-.1.2-.1 3.7-2.4 6.8-3.8 9.3-4.4.1-.2.2-.3.4-.3.3 0 .5-.1.8-.1.3-.1.5-.2.6-.2.6-.3 1-.8 1.2-1.6.1-.7.3-1.2.3-1.3.7-1.2 1.1-2.1 1.2-2.6.1-.1.1-.3.1-.4.1-.2.1-.3.1-.4 0-.2.1-.3.2-.3.6-1.1 1.2-2.7 1.8-4.7.7-2.1 1.2-3.6 1.6-4.6-.4.1-.9 0-1.6-.3-.6-.2-1.1-.3-1.3-.2-.9.2-1.6.2-2.2-.2-.5-.3-1-.8-1.4-1.5-.4-.8-.8-1.3-1-1.5-.2-.4-.4-.6-.8-.8-.3-.2-.7-.5-1.1-.6-.5-.2-.8-.4-.9-.7-.6-.5-1.1-.9-1.4-1.3-.3-.3-.6-.6-.8-.8-.3-.3-.3-.6-.1-.8.1-.4.2-.6.2-.7.1-.1.4-.5.8-1 .5-.6.9-1 1.1-1.3.1 0 .2-.1.3-.2.9-.3 1.4-.4 1.5-.5.4-.2.6-.3.8-.4.3-.1.5-.1.6-.1.2-.1.3-.2.4-.3.4-.1.6-.2.8-.4.2-.2.3-.2.4-.2.7.3 1.3.3 1.6 0 .5-.4.9-.5 1.3-.4.4-.2.4-.3 0-.4.1-.3.3-.6.5-.6.4-.1.7-.1.9.1.3.1.4.2.4.4l.3-.2c0-.2.1-.4.3-.6.3-.3.6-.4.9-.5.4-.2.8-.3 1.2-.4.5-.2.9-.3 1.3-.4.3-.1.6-.1.9-.1.3-.1.5-.1.5-.1 2.9-.9 4.9-1.3 6-1.3.7-.1 1.9-.5 3.7-1.3 3.9-.4 6.1-.7 6.7-.9 0 .3.2.5.6.4l.1-.1c.3.1.7.2 1.2.2.6-.1.9-.1 1 0 .8-.8 2.1-1.2 4.1-1 0 .3.1.3.3.3.1-.2.2-.3.2-.2.1 0 .2.1.4.2.3 0 .4 0 .5.1.1-.1.2-.2.4-.4.2-.2.3-.3.4-.4.2-.1.3-.2.5-.2.2-.1.3-.1.4 0 .2 0 .3 0 .4.2.9-.4 2.1-.7 3.4-.9 1.5-.2 2.6-.2 3.3 0 .1 0 .2.1.3.1.1-.2.3-.4.8-.6.4-.2.7-.2.9 0 .7.3 1.1.4 1.1.4.2-.2.4-.4.8-.5.3-.3.6-.4.9-.4.2-.1.4-.1.6-.1.3-.1.5-.1.7 0 .1 0 .3 0 .3.1.2 0 .3 0 .4 0 .2 0 .6-.1 1.3-.3.7-.2 1.2-.3 1.4-.2.6.2 1 .3 1.3.1.3-.2.6-.4.9-.4 1.4 0 2.6 0 3.7-.1 1.1-.2 2-.2 2.7-.1.3.3.7.4 1.3.1v-.3c-.2-.3-.1-.4.2-.2.6.3.9.5.9.5 0 0 0 0-.1-.1-.6-.3-.6-.4 0-.4.3 0 .5 0 .6 0 .2-.2.9-.3 2-.4 1.2-.1 1.8-.2 2-.3 0 .1.1.1.1 0 .3.1.4.1.4 0 .1 0 .3 0 .5 0zm-66 10.9c.1 0 .1 0 .1 0h-.1zm36.1 45.8c-.1 0-.1 0-.1 0h.1zm-2.2 1.5h-.1c-.2.1-.2.2-.2.2 0 0 .1-.1.3-.2zm-1 .1v-.1.1zm-.3 1.3c0 0 0 0-.1.2-.1.1-.1.1-.1.1l1.4-1.4h-.2l-1 1.1zm-14.3 15.5c0-.1 0-.2 0-.2 0 0-.1 0-.1 0l.1.2zm-4.7-3.2c-.2-.1-.3-.2-.3-.2v.3h.1l.2-.1zm-1.7 3.8l.8-.9c0 0-.1 0-.3.1-.5.5-.7.7-.5.8zm.2 2.7c-.4.2-.7.4-.9.7 0 .1.1.2.2.2.4-.2.7-.5.7-.9zm-1.7 1.5c-.1 0-.2.1-.3.3-.1.1-.1.1-.1.1l.1.1.6-.6c0 0-.2 0-.3.1zm-13.4 13.3c.5-.3.6-.5.6-.5-.1 0-.4.1-.8.1-.1.2 0 .3.2.4zm34.2-58c0 0 0-.1-.1-.2l.1.2zm-7.2 5.8l.2-.1-.2.1zm-.1-.3c0 0 0-.1 0-.1 0 0 0 0-.1 0l.1.1zm-.6.4v.2c.1 0 .1-.1 0-.2zm21.5-36.7v-.1c-.1 0-.1 0 0 .1zm0-.3c-.1 0-.1 0-.1 0h.1zm-.8 4.6c.1 0 .2-.1.3-.1 0-.5-.2-.6-.7-.2-.1 0-.1.1 0 .2.1.1.2.1.4.1zm2.7-4.7h-.1.1zm1.2-.2l-.2.1.2-.1zm1-.2c.1.1.1.2.1.2l-.1-.2zm1.8-.1h.1-.1zm1.6-.3l1.1-.1c.4 0 .6 0 .6 0l.3-.1c-.5 0-1.1.1-2 .2zm49.5 30.5c-.1.3-.1.4-.1.5.1.1.1.2.2.3.1.1.2.1.2.2 0 .6-.1 1.4-.4 2.5-.3 1-.4 1.8-.3 2.4-.3.3-.5.6-.5.6-.1.4-.2.8-.4 1.2-.1.4-.3.8-.5 1.3-.2.3-.3.6-.4.9-1 1.8-1.8 3.4-2.3 4.7-.1.3-.4.7-.6 1.3-.3.6-.5 1-.7 1.1-.1.3-1.1 2.3-2.9 6.2-1 1.8-2.4 4.5-4.1 8-1.7 3.5-3.1 6.2-4.2 8-.6 1.6-2.2 5.3-4.6 11-2.4 5.7-4.1 9.9-5 12.7-.1.1-.7 1.6-1.7 4.3-.1.5-.3 1.2-.6 2.1-.9 1.9-1.6 3.7-2.1 5.3 0 0 0 .1-.1.2-.1.1-.2.3-.3.5 0 .1-.1.3-.2.4 0 .1-.1.3-.1.3 0 .1 0 .2 0 .3-1.2 2.5-1.7 3.9-1.7 4.2-.3.2-.5.4-.8.8-.1.4-.1.6.3.6-.2.2-.4.4-.5.5-.1.2-.2.3-.3.4 0 .2 0 .3-.1.4 0 .3-.1.6-.3.9-.1.3-.1.6-.2.6 0 .1-.1.2-.2.3 0-.1 0-.1 0-.1 0 .1 0 .2-.1.4-.1.5-.2.8-.5.9 0 0-.1.3-.4 1h.2c-.1 0-.3.3-.7.9l-.2.5c-.1-.1-.2-.3-.2-.5 0 0 0-.1 0-.3.1-.1.2-.2.2-.5 0-.2 0-.4 0-.6 0-.2 0-.4 0-.5 0-.2.1-.3.1-.4l-.3.1c.2-.2.3-.4.3-.8l.1-.1c-.1-.2-.1-.4-.1-.6-.1-.3-.2-.4-.3-.4 0 .1 0 .1 0 .1-.1.1-.1.2-.1.3-.1 0-.2.3-.3.6 0 .3 0 .6 0 .8 0 .2.1.4.2.4-.2.1-.3.1-.4-.2l.1-.2-.1-.2c-.1 0-.1-.1-.1-.1 0 .1-.1.1-.2.1-.1.2-.1.7 0 1.4 0 .1 0 .3-.1.4 0 .2 0 .3 0 .4-.1-.2-.1-.7-.1-1.6 0-.9-.1-1.4-.3-1.5l.1-.1c-.1-.9-.2-1.5-.2-1.6 1.3-11.2 3.3-21.7 6-31.5 0-.5.4-1.9 1.3-4.3 0-.1-.1-.3-.1-.3-.3.2-.4.3-.4.3 0 0-.1.2-.2.4 0 .3-.1.5-.2.5 0 .1-.1.2-.3.4-.1.2-.2.3-.3.4-.2.1-.4.2-.6.3h-.1c-.6.7-1.1 1.1-1.4 1-.1.3-.3.7-.5 1-.3.3-.6.6-1 .9-.5.3-.7.5-.8.5-.3.3-.8.7-1.4 1.2-.6.5-1.2.9-1.7 1.1-.4.3-.8.4-1.3.4-.3.5-1.1 1.2-2.3 1.9-1.1.7-1.7 1.1-1.7 1.2l-1.3.6h.1c.5.2.5.4 0 .5-.5.2-.9.2-1-.1-.2.2-.4.3-.7.3.7.4.5.7-.6.9-.2 0-.4 0-.6 0-.5 0-.7.1-.7.1-.3-.1-.7 0-1 .4-.3 0-.7.1-1.3.1-.5.1-.8.1-.9.1-.3.3-1 .1-1.9-.4-.9-.4-1.3-.6-1.3-.6-.4-.3-.8-.5-1.3-.6-.3-.1-.8-.2-1.4-.3-.5 0-.8 0-1 0-1-.3-1.7-.4-1.9-.4-1.5-1.1-2.4-1.9-2.8-2.4 0-.2-.1-.3-.2-.4-.5-.9-.7-1.6-.7-1.9-.3-1-.5-1.9-.7-2.8-.1-1-.2-2-.2-3.1 0-1.2 0-2.2.1-3 0-.7.1-1.8.4-3.2.2-1.3.3-2.2.4-2.6 0-.6.1-1.6.5-3.1.2-1.5.4-2.4.5-2.7.5-2 .8-3.1.8-3.3.1-.5.3-1.2.5-2.2.1-1 .3-1.8.5-2.3.2-.6.5-1 .8-1.2-.4-.1-.4-.7 0-1.8.3-1 .5-1.5.5-1.6.1-.4.3-.7.4-1 0-.5.1-.9.1-1.2.1-.3.1-.6.2-.9.1-.2.2-.4.3-.6v-.2c0 0 0 0 0-.1.2-.8.7-1.9 1.3-3.6.7-1.7 1.1-2.9 1.4-3.7.3-.5.5-.9.5-1.3.2-.6.6-1.3 1.1-2.3.6-1 .9-1.8 1.1-2.3 0-.1 0-.1.1-.1.8-2 2.3-4.8 4.2-8.2 2.1-3.5 3.4-5.9 4.1-7.3.5-.5.8-.7.9-.6.3-.3.4-.5.3-.7 0 0 0-.1.1-.1 0-.6.2-1.1.6-1.4.5-.4.6-.8.5-1 .3-.5.7-1.1 1.2-1.8.5-.8.9-1.3 1-1.7 2.2-3.6 4.1-6 5.8-7.4.2-.3.5-.8 1.1-1.4.6-.6 1.1-1.1 1.4-1.5.4-.6.4-.9 0-1.1.6-.3 1.2-1 2.1-2.1.8-1.2 1.6-1.9 2.2-2.1 0 0 .1-.1.2-.4.2-.3.3-.5.4-.5.1 0 .3 0 .6 0-.1-1.5.8-2 2.9-1.3 1.2.5 1.9 1 2.3 1.6.3.2.6.3.7.1.2-.2.3-.3.4-.3.4 0 1 0 1.7.3.7.2 1 .4 1.1.4.3.1 1 .2 2.2.5 1.2.2 2.1.4 2.6.8 1.8.5 4.1 1.8 7 3.9l-.6.2c.1.1.4.4.6.8.4.5.6.7.7.8 0 0 .2-.1.6-.2v-.3-.4c0 0 0 .1 0 .1.4.2.8.6 1 1.1.2 1.3.4 2.1.7 2.4 0 .5-.2 1.3-.4 2.3-.3.9-.4 1.6-.4 1.9.2 2-.4 4.1-2.1 6.3-.3 1.8-1.3 2.7-2.9 2.7-.1.2-.2.4-.3.8 0 .2-.2.4-.3.5-.1.1-.4.1-.8.2-.5.3-1 .5-1.4.5-.4 0-.8 0-1.3-.1-.5-.1-.9-.1-1-.1-.5-.4-.8-.6-.8-.7l.8-.2-.3.1c-.2-.2-.2-.2-.2-.1-.3 0-.5 0-.5 0h-.2l.9-.3c.4-.3.5-.5.3-.5-.3 0-.5.1-.5.3-.1-.2-.1-.3 0-.4 0-.1.1-.1.1-.1 0-.1 0-.2 0-.3.1-.3 0-.4-.1-.5-.1-.1-.1-.3.1-.6l-.3.6-.3.9c-.4.9-.7 1.1-.9.6-.1-.1-.1-.3 0-.4-.3 0-.4 0-.4-.1-.6-.8-.9-1.1-.8-1.1 0-.1.1-.2.3-.2-.1 0-.2-.2-.3-.3-.3.4-.8.1-1.4-.9-.3-.2-.6-.5-.9-.8-.3-.4-.5-.7-.8-1-.1-.5-.3-.8-.5-.9-.2-.3-.2-.5-.1-.8.2-.3.2-.4.2-.5-.6 0-1 .2-1.4.6-.2.5-.3.9-.2 1.3-.4.2-.7.3-.9.5-.2.2-.4.4-.5.7-.2.1-.3.3-.4.5-.2.1-.4.1-.6.2-.3.1-.5.2-.7.3-.1.1-.2.2-.2.4-.1.1-.1.2 0 .4-.7.5-1.3 1-1.8 1.5-.5.4-.9.8-1.2 1.1-.2.3-.6.8-1.1 1.4-.6.6-1 1.1-1.3 1.3-.2.3-.4.5-.7.7-.1.1-.3.1-.3.1-.1 0-.2.1-.3.3 0 0 0 .2-.1.5-.1.4-.4.8-.8 1.1-.4.4-.7.6-.8.8-1.7 1.9-3.3 3.7-4.7 5.6-1.4 1.9-2.7 3.9-4 6-1.2 2.2-2.2 3.9-2.9 5.2-.7 1.2-1.7 3.1-3 5.6-1.2 2.5-2 4.1-2.4 5-.6 1.3-.9 2.3-1 2.9-.2.4-.3.9-.4 1.3 0 .4 0 .7-.1.9 0 .2-.1.4-.2.6 0 .2-.1.4-.2.5-.1.2-.2.4-.3.6 0 .1 0 .3 0 .3-.1.9-.5 2.1-1.1 3.8-.6 1.5-.9 2.5-.9 3 .1.1.1.3 0 .5-.1.2-.1.3-.1.4-.1 0-.2-.1-.2-.4.1-.2.1-.3 0-.3-.1.4-.1.8 0 1.2.1.4.1.6 0 .8l-.2.1v.2l.1.1c.2.2.1.4-.1.4v.1c-.3.7-.4 1.3-.3 1.8-.5 2.2-.7 4-.5 5.5.2.1.2.1.1.1-.1.3-.2.5-.1.8.2.2.2.4.1.5.1 2.1.2 3.5.4 4.4.2.7.4 1.2.5 1.2.2 0 .6-.2 1.3-.6.8-.5 1.4-.9 1.8-1 .1-.1.1-.2.1-.3.1-.2.2-.2.3-.2.1-.1.1-.2.1-.2 3.1-3 5.2-4.9 6.3-5.6.2-.2.3-.3.4-.5.1-.2.1-.3 0-.3 0-.1 0-.1.1-.1v-.1c.3-.5.6-.9 1-1.3.5-.4 1-.8 1.3-1.2.3-.3.7-.7 1.2-1.1.4-.5.7-1 1-1.4.2-.3.5-.5.7-.7.3-.1.5-.3.7-.3.2-.2.3-.4.5-.6.4-1.1 1.3-2 2.6-2.9 0-.1.1-.2.2-.3-.2-.5-.2-.8.3-.8.5-.1.7-.2.7-.2.3-.8.7-1.7 1.3-2.5.7-.9 1.5-1.9 2.5-3 1-1.1 1.7-1.9 2.1-2.4.5-.4 1.1-1.2 1.8-2.2.8-1.1 1.4-1.9 1.9-2.3 1.2-1.4 1.9-2.2 2.1-2.2.1.1.2.1.4-.1.1-.2.3-.3.4-.5.1-.3.2-.4.2-.5.1.3.2.2.4-.3.3-.8.6-1.3.8-1.4.4-.8.9-1.2 1.4-1.4-1.4.2-3.2.9-5.4 2.1-2.2 1.1-3.8 1.7-4.9 2-1.2.6-2 .6-2.4.1-.1-.1-.1-.1-.1-.1-.3-.1-.6.1-1.1.5-.3.3-.6.4-.8.4 0-.1.1-.2.3-.3.5-.1.5-.2.3-.2l-2.2.4h.3c-.3.2-.6.3-1.1.2-.3-.1-.5-.2-.5-.1-.1-.1-.4-.1-.7 0-.3.1-.4 0-.4-.3-.7 0-.7-.2 0-.3l.6-.3c.2-.1.4-.1.5-.1v-.2c.4 0 .8-.2 1.2-.3.5-.2 1-.3 1.4-.4l-.1-.1-.8-.2-.5-.1c-1 .2-1.7.5-2.2.9-.4.2-.5.5-.2.6-.5-.1-.8-.1-.9 0l-.2-.1c-.2-.1-.1-.2.4-.4.1-.1.3-.2.5-.2h.2l-.3-.2c-1 .5-1.5.6-1.5.4 0-.1 0-.1 0-.1 0-.2 0-.3 0-.3-.2.1-.4.2-.5.4-.1.1-.2.2-.3.3-.1.1-.2.1-.3.2-.1-.8 0-1.5.6-2 .1-.2.2-.2.3 0l.2.4c.1 0 .2 0 .2 0 0-.1.1-.2.1-.2l.2-.2c.1-.1.4-.2.6-.4.1 0 .1 0 .1 0 .3-.3.5-.4.7-.3.2.2.5.2.9-.1.7-.8 1.3-1.6 2-2.7.8-1.1 1.4-1.9 1.8-2.5.5-.7.9-1.1 1.2-1.1.2 0 .4-.3.6-.7.3-.5.5-.8.8-.8.3-.2.6-.5.9-.9.3-.5.7-.8 1-1 .3.1.5 0 .6-.1.3-.3.5-.5.6-.6 0 0 .2 0 .3.2.2-.2.4-.3.5-.4.3-.2.5-.3.7-.4.2-.2.5-.3.6-.5.2-.2.4-.3.5-.5.2-.3.3-.5.3-.8l.1-.1c0-.3.2-.4.5-.3.4 0 .5 0 .5-.1.1-.4.3-.7.6-.8.2-.1.5-.3.7-.3.3-.2.5-.5.7-.8.1-.2.4-.3.6-.3.3-.1.5-.1.6-.1.3-.1.5-.3.7-.5.2-.4.6-.9 1.1-1.3.6-.4 1.1-.7 1.4-.9.5-.2 1.1-.4 1.8-.8.8-.3 1.3-.5 1.4-.6.4-.4.8-.6 1.2-.4.3.2.5.1.6-.1.3-.3.5-.5.7-.4.4.2 1.1.3 2 .3 1 0 1.6.2 1.9.6 4.7-.5 8 .3 9.9 2.3zm-39.2 18.7c.1-.3.2-.3.4-.1-.1-.1-.1-.2-.1-.2v-.1c-.4.1-.6.2-.5.3 0 .1.1.1.2.1zm29.3-49c0 .1 0 .3.3.4.1-.2 0-.3-.1-.3 0-.1-.1-.1-.2-.1zm-2.1-1.1c0 0 0-.1 0-.1v.1zm-5.7 19.9l-.2.1c.1.1.1.1.1 0 .1 0 .1 0 .1-.1zm-.3-.4l-.2-.4c0 .1.1.2.2.4zm-37.5 24.3c0-.2.1-.4.1-.5l-.7 1.3-.1.8c.1-.2.1-.3.1-.4h-.1c.2-.2.3-.4.3-.5.1-.2.1-.3.1-.4.1-.2.2-.3.3-.3zm-11.1 41.1c0 .1 0 .1 0 .1v-.1zm.8-15.1v.1c0 0 0 0 0-.1zm3.2-10.2c0 .1 0 .2 0 .2v-.6h-.1l.1.1v.3zm-.2 3.8c0-.2.1-.3.1-.5l.1-.3v-.6l-.2 1.7v-.3zm.5-2.4v.1c0 0 0 0 0-.1zm-.2-.7c.1 0 .2 0 .2 0h-.2zm.3-3c0-.6 0-1 .1-1.2-.2-.2-.4.2-.5 1v2c.3-.1.4-.4.4-.9 0-.6 0-.9 0-.9zm.1-2c-.1.2-.1.3-.1.4.1-.1.1-.3.1-.4zm4 7.5c-.3.2-.3.4 0 .5.2-.1.2-.3 0-.5zm.8 2.7c0-.1-.2-.1-.6 0h.6zm.1 1c.2-.1.3-.5.4-1.2.1-.7.3-1.1.4-1.3 0-.1-.4.1-1.2.7.5.1.7.2.5.5-.1.3-.1.5-.1.8 0 .1 0 .3 0 .5zm.2-2.7c-.1-.1-.3-.1-.3 0-.1.1 0 .1.2.1h.1v-.1zm-1.7-2.2c0-1.1.7-4 2-8.7v-.1l-1 2.7c-.5-.1-.8.1-.9.5-.1.3-.1.8-.1 1.5 0 .6-.1 1-.2 1.3-.2.6-.3.9-.1.9l-.1.9c-.1-.1-.2-.2-.2-.4 0 .3-.1.8-.1 1.3l-.1.1-.1.3c-.5.8-.6 1.3-.6 1.5l.7-1.3-.1.2v.1l-.2.9c0 .2.1.2.2.1.1-.3.2-.4.2-.2v.3l.4-1.2h-.1l.2-.3c0-.1.1-.2.2-.4zm4.9 22c0 0 0 .1 0 .2v-.2zm12.3 2.6l.2.1-.2-.1zm2.1-1.9l.1-.2c-.1-.3-.3-.2-.8.4-.1.3-.2.4-.1.4.1 0 .2 0 .4-.1.1-.3.2-.4.4-.5zm1.1-6.6v.2-.2zm.3 4.8v.1l.1-.1c0 0 0 0-.1 0zm.9-.8l.1.1-.1-.1zm1.5-1.4l-.1.1.1-.1zm1.8-8.3c0-.1.1-.2.1-.4.2-.2.3-.3.3-.3 0-.1-.1-.1-.3.2h-.1c-.2.1-.4.3-.6.4-.2 0-.3 0-.3.1-.2.2-.3.4-.4.6-.1.2-.1.4-.2.7-.1.1-.2.3-.4.3-.4 0-.4.2-.3.6l.2.2c.3-.5.5-.8.6-.9.2-.2.4-.4.8-.7.3-.5.5-.7.6-.8zm1.7-5.6h.1-.1zm-5.8 43.7c0 0 0 0-.1 0h.1zm-.2 5.9c0 .2 0 .3 0 .4v-.1-.3zm0-.6c0 .1.1.1.1.1v-.1h-.1zm.1-.5l.1.1c.1-.1.1-.2 0-.4v-.1c0 .1 0 .2-.1.4zm.1-1.1h.1-.1zm.4-3.5v.1-.1zm1.3 2.9h-.1.1zm-.8 2.4l.5-1.6c-.2.5-.4 1-.5 1.6zm.3.4c.1-.2.2-.4.2-.6-.1.1-.1.4-.2.6zm-.2-1.9c-.1.3-.2.6-.1.8l.1-.8zm-.1 1.9h-.1.1zm-.1 3.6v.3-.3zm.1-1.4c-.2.6-.2.9-.2.9 0 0 .1-.2.3-.5.1 0 .1-.3 0-.8 0 0 0 .1-.1.4zm.7-1.5v.2-.2zm0-1.7l.1-.3-.1.3zm.6 1.9l-.1.1.1-.1zm25.7-87.7c0 .1 0 .2 0 .2v-.2zm.8 0c.1 0 .2 0 .2-.1 0 0-.2 0-.3 0l.1.1zm71.3-13.7c0 .2.1.3.4.4v.1c0 .3 0 1 0 2.2 0 1.1-.1 1.9-.3 2.3-.4 2.6-.9 4.7-1.5 6.3-.6 2.7-1.7 5.2-3.3 7.6-1.4 3.3-2.9 5.9-4.5 7.8-4.7 6.2-7.4 9.1-8.2 8.7-.2.1-.2.3 0 .3.3.1.2.3-.1.4-.6.6-1.3 1.3-2.1 2.1-.7.7-1.3 1.3-1.5 1.5-.1.3-.4.6-.8.9-.3.3-.5.4-.6.5-.5.7-1 1.2-1.6 1.6 0 .2-.2.3-.3.1-.1 0-.2 0-.2 0 0 .2 0 .2 0 .2-.1.1-.2.3-.4.4 0 .2-.2.4-.3.5-.1.2-.2.3-.3.3-.3.1-.7.4-1 .9-.4.5-.7.8-.9.8-1 1.4-2.1 2.2-3.6 2.4.3.2.3.5.3.8-.2.3-.3.3-.4.1 0-.2.1-.5.5-.9-.3 0-.9.7-1.9 2-.3.6-.8 1.1-1.4 1.7-.7.5-1.1.8-1.2.9-.2.1-.5.4-1 .9-.4.4-.8.7-1.2.9-.2.4-.7.9-1.5 1.5-.7.6-1.1.9-1.2.9 0 0 0 .1 0 .2 0 .1-.1.3-.5.3-.1.1-.1.2-.1.2-.2.1-.3.2-.5.2-.6.4-1.2 1-1.7 1.7-.4.6-.7 1-1 1.1-.3.1-.5.3-.6.5-.2.4-.7.8-1.4 1.2-.3.3-1.2 1.2-2.9 2.4 0 .3-.3.5-.6.7-.3.1-.4.3-.5.4-.6.6-1.1 1.1-1.6 1.2-2 2.1-3.2 3.2-3.7 3.5-1 1.1-4.4 4.3-10.2 9.5-.6.3-1.4 1-2.4 2-1.1 1.1-1.8 1.8-2.3 2.1-.4.1-.7.4-.9.9-.3.4-.6.6-.9.6v.1c0 .3-.1.4-.2.4-.6.4-2.1 1.8-4.6 4.1-.8.9-1.5 1.4-2 1.5-.1.1-.2.3-.4.4-.2.2-.3.3-.5.4-.8 1.1-1.7 1.9-2.8 2.4-.1.2-.3.4-.5.6v.1c-.3.1-.5.2-.7.4-.2.1-.4.3-.5.3-.1.3-.2.5-.5.6-.3 0-.4 0-.5-.3v.3l.1.1c.4.1.2.2-.4.5-.5.3-.9.6-1.3.9-.4.3-.5.6-.5.6-.5 0-.9.2-1.1.8 0 .2-.1.3-.1.3-.4.1-.7.4-.9.7-.4.5-.6.7-.7.8-.1 0-.1 0-.1.1-.6.5-1.3 1.1-2.1 1.7-.7.6-1.4 1.1-1.9 1.4-.5.4-.7.7-.7.9 0 .1 0 .1 0 .1l-.8-.4.1-.1c-.5.2-.8.4-.9.8h.4c-.3.3-.8.6-1.5.7-.2-.1-.4-.1-.5 0 0-.1.2-.4.6-.9.1 0 0 0-.3 0 .2 0 .6-.4 1.1-1 .4-.5.6-.7.7-.6.2-.3.4-.6.7-.9.2-.3.4-.5.5-.7.2-.1.2-.2.2-.2l.3-.4c.3-.4.6-.7.9-.8-.1 0-.1-.1-.1-.1-.1.1-.2.1-.2.1l.2-.1c0-.1 1.3-1.8 3.8-5.1.2-.1.4-.3.6-.6.2-.4.4-.7.7-.9.2-.2.3-.3.4-.3.2-.1.4-.3.5-.5 0-.2 0-.3.1-.4.1-.3.3-.6.5-.6.2-.1.3-.2.4-.3.3-.8 1-1.6 2.1-2.3.4-.8 1.1-1.7 2.1-2.7 1-1 1.5-1.6 1.6-1.8 0-.1.1-.1.2 0 0 .1 0 .2 0 .2.1.2.1.3.1.1v-.8c.5-.7 1.2-1.5 2.1-2.4.8-.9 1.3-1.3 1.4-1.4.3 0 .5-.3.8-.9.1-.5.4-.8.6-.9.3-.2.5-.4.8-.8.2-.3.3-.6.5-.8.2 0 .3-.1.5-.1.3-.6.6-1.1 1.2-1.5.2.1.4 0 .5-.1-.1-.3 0-.6.4-.9.2-.3.5-.6 1-.9.4-.4.7-.7.9-.9.7-.5 1.3-1.1 1.5-1.6.3-.6.4-1.3.5-2.1 0-.9.1-1.5.3-2 0-.2.2-1.7.7-4.3.1-.4.4-1.4.9-3.2.1-.3.2-.5.3-.8 0-.1 0-.1 0-.1.1-.1.2-.3.3-.5 0-.4 0-.7.1-.9 0-.3 0-.4.1-.3.3 0 .3-.1.1-.4 0 0-.1-.1-.1-.2-.1-.1-.1-.2 0-.3.6-1.1.8-1.9.5-2.3.8-2.5 1.6-5.4 2.5-8.9 1.1-4.6 2.9-10.8 5.3-18.7.2-.5.2-.8.2-.9.3-.4.5-.9.6-1.6.2-.7.4-1.2.6-1.5.1-1.4.4-2.8.8-4.2.5-1.6 1.1-3.2 1.8-4.9.8-1.8 1.3-3.1 1.5-4.1.5-.1.8-.2.8-.5l-.3-.1-.1.1c-.1-.1-.1-.2 0-.4.1-.2.2-.4.4-.5.2-.2.3-.2.3-.1 0-.4.1-.9.3-1.3.3-.4.6-.7.8-.9.3-.2.6-.4.8-.5-.1-.3 0-.6.2-.9.4-.3.5-.5.5-.5.2-.1.3-.3.2-.5h.1c0 .1 0 .1.1.1.4 0 .6-.1.7-.4l-.2-.2c.1-.1.3-.1.4 0 .3 0 .4 0 .4-.3-.2-.1-1.1.1-2.7.5-2.6.8-3.9 1-3.9.5-.4.5-.7.8-1.1.9-.2.1-.6.2-1 .3-.3.1-.7.2-1 .2-1.8.9-3.6 1.3-5.3 1.3-.2 0-.5.3-.9.9-.3.6-.6.9-.7.9-.6.3-1.4.8-2.3 1.7-1 .7-1.7 1.1-2.3 1.1-.4.1-.7-.2-.9-.9-.4-.7-.6-1-.7-1.1.2 1 0 1.4-.5 1.1-.2-.1-.4-.3-.8-.7-.1-.1-.3-.2-.3-.3-1.5-.4-2.6-.7-3.2-.8-.9-.9-1.4-1.4-1.4-1.4 0 0-.1-.1-.3-.2-.3-.3-.5-.6-.6-.9-.2-.4-.3-.6-.4-.8-.1-.6 0-1.1.4-1.4.2-.4.3-.7.3-.9 0-.5.2-1.2.8-2 .6-.9.9-1.5.9-1.8.2-.2.4-.4.6-.5.3-.3.5-.4.6-.4 0 0 .1 0 .3.1.5-.6 1-1.1 1.7-1.4.7-.4 1.1-.7 1.2-.8l.6-.6v.2c.5-.2.8-.4 1-.5.3-.4.8-.7 1.6-.9.1 0 .2.1.2.2.1 0 .2 0 .4 0 .2-.1.3-.1.4 0 0-.2 0-.3.1-.3.1 0 .2 0 .3.1 0-.2 0-.3.2-.1.2.1.3.1.3.1.1-.1.4-.1.7-.1.6-.1 1-.3 1.1-.6.1 0 .1 0 .1 0 .1-.5.2-.7.3-.7 0 .7.3 1 .7.8.2-.1.2-.3.1-.8.2 0 .4.1.6.3.2.2.3.2.3.2.8-.1 1.2-.3 1.1-.3-.2-.2-.2-.4 0-.7.2-.2.4-.3.6-.2.3-.3.9-.3 1.8-.2.2-.1.4-.2.6-.4.3-.1.5-.2.6-.2 0 0 .3 0 .6 0 .1 0 .2-.1.5-.3.3-.1.6-.3.8-.4.1 0 .4 0 .6.2.3.1.5-.1.8-.4.2-.3.4-.3.6 0 2.7-1 4.6-1.6 5.8-1.7l-.3.2c.2-.1.4-.3.7-.6 0 0 0 0 .2 0 .5 0 .9.2 1 .6.1-.2.3-.3.4-.3.3-.1.5-.1.7-.1.2 0 .4 0 .6 0 .3 0 .4-.1.5-.2.2 0 .2-.2.1-.3.1-.5.4-.6.8-.6.2 0 .3 0 .4-.1 0 .3.2.4.6.3.5-.2.7-.3.8-.3.7.2 1.8.2 3.2 0 1.5-.2 2.4-.2 2.8-.2.5-.2.5-.4.3-.5-.2-.2 0-.5.6-.8.4-.2.7-.1.9.1.3.2.4.3.5.3.2-.4.5-.5 1.1-.3.5.1.9.1 1.1 0 .5-.2 1.1-.2 1.8 0 .8.2 1.3 0 1.5-.5.4 0 1.1.1 2.1.3 1.1.1 1.9.2 2.5.1.5.2.9.4 1.3.6.4.3.8.5 1 .5.4.1.7.2 1.1.2.1 0 .2.1.4.1 0 .1.1.1.1.1 4.8 1 8.1 1.9 9.8 2.8 0 0 .1.1.3.2.2 0 .4.1.4.2.6.3 1 .6 1.3.9.1.2.5.5 1 .9.5.4.8.7.9.9.1-.7.7-.2 1.6 1.5.1.2.3.5.4.8l.9 1.3c.1.1.2.2.3.5.1.2.2.3.2.3.2.3.2.7 0 1.2-.1.6-.1.9-.1.9zm-73.5.2c.1 0 .2 0 .2 0h-.2zm.3 8.2h.1-.1zm12.8-14.6h-.1.1zm-36.6 112.1v.1l.1-.2-.1.1zm2.9-1.8c.1-.1.2-.1.2-.1l-.2.1zm-1.6.4c-.5-.1-.7.1-.8.5v.1c.5-.3.8-.5.8-.6zm-.8 1.5c.4-.6.7-.8.8-.7.3-.5.4-.7.3-.7 0-.1 0-.1 0-.1-1.1 1-1.4 1.5-1.1 1.5zm1-.7c0 0 0 .1 0 .1v-.1zm.1.5v.1-.1zm1.7-1.3c.2 0 .3-.1.3-.1 0 0 0-.1 0-.2-.2 0-.3 0-.3 0l.1-.1c-.1 0-.6.2-1.2.5-.2.2-.3.3-.2.4.9-.5 1.3-.7 1.3-.5zm1.8-3.7l-.3.1.3-.1zm-.8.6l-.1.1-.1.2c.1 0 .2-.1.2-.3zm-.2 1.2l-.2.1v.1c.1 0 .2-.1.2-.2zm-.3 1.5l.5-.5c-.1 0-.3 0-.4.1 0 .2-.1.3-.1.4zm.8-2.3c-.2.3-.3.5-.3.6.3-.2.4-.4.3-.6zm.2-.1c0 0-.1 0-.1.1l.1-.1zm.2 1.4c0 0 0-.1.1-.2h-.1v.2zm.4-2.7h.1-.1zm.3-.4v.1-.1zm.3-1.7c.1 0 .1-.1.1-.1l-.1.1zm2.6-1.2l.2-.2v-.2c-.2 0-.2.1-.2.4zm2.4.9h.1-.1zm18.7-26.8v.3c-.1-.2-.1-.3 0-.4v.1zm0-1.1c-.1.1-.1.2 0 .2.1 0 .1 0 .2-.1 0-.1 0-.1-.1-.1-.1 0-.1 0-.1 0zm.2-2.4v.2c.1 0 .1-.1 0-.2zm25.9-79.6l.2.2.2-.3-.3.1c0 0 0 0-.1 0zm-9.6 23.2c0 0-.1 0-.1-.1l.1.1zm1.9 53.6v.2c0 0 0-.1 0-.2zm5.1-16.9c0 .1.1.1.2 0h-.2zm5.4-.6c0 .1 0 .1 0 .1v-.1zm23.7-37.5c.3-.5.5-1.4.6-2.7.2-1.4.5-2.1.9-2.2 0-.1-.1-.5-.4-1.4-.2-.9-.2-1.4 0-1.5-.2-.1-.3-.4-.2-.8.1-.4.1-.7 0-.8-.2 0-.3-.2-.4-.3-.1-.3-.1-.5-.1-.7 0-.1-.1-.3-.2-.5-.2-.1-.4-.3-.5-.8 0-.5-.1-.8-.2-.9-3.3-.3-5.6-.3-7.1.2l-.1-.2-.1-.1c0 .6-.5.7-1.6.3-.1-.3-.3-.5-.3-.5-.3 0-.6 0-.9.1-.4.1-.7.1-.9.1-.3 0-.5 0-.8 0-.3 0-.5 0-.6 0-.4.2-.7.1-.9-.1-.1-.1-.3.1-.4.5-.2.3-.4.5-.7.4h-.1c-1.1.2-2.3.5-3.4.9-1.2.2-2.7.6-4.5 1.1-1.8.5-3.2 1.1-4.3 1.6-.9.4-1.2.7-1 1 .1 0 .2 0 .3-.1.2-.1.3-.2.4-.3.1-.1.3-.1.5-.1.1-.1.3-.1.5.1.2-.4.5-.5.8-.1 0-.1-.1-.2-.2-.3.3 0 .5 0 .8 0 .3 0 .6.1.8.2.1 0 .3 0 .3 0 .2.2.3.3.4.1.3.2.5.3.8.5.3.2.5.3.6.5.3.2.5.3.7.5.2.1.4.2.6.4 0 .1-.2.1-.5.1-.2-.1-.2 0 0 .2 0 0 .1.2.3.3.9 1.1 1.2 2.9 1 5.7-.2 2.7-.7 4.8-1.7 6.1.1.5.1 1 0 1.6-.1.4-.2.8-.4 1.1 0 .3-.2.7-.5 1.3-.1.6-.3 1.1-.5 1.5-.3.7-.6 1.4-.9 2.2-.2.7-.5 1.3-.7 1.9-.3.6-.6 1.2-.9 1.8-.3.8-.8 1.9-1.6 3.3-.7 1.4-1 2.2-1.1 2.3-.1.2-.5 1.2-1.2 2.9-.1.3-.3.7-.6 1.1-.4.4-.7.7-.9 1-.2.4-.3.7-.3.9-.3 1.4-1 3.1-2.2 5.2-1.1 1.9-1.7 3.2-2 3.9-.1.2-.2.4-.3.7v.1c-.5.8-.9 1.8-1.4 3.1 0 .1-.2.3-.3.3h-.2c0 .2 0 .4 0 .6-.1.4-.2.6-.5.5-.1.1-.1.1-.1.2-.2.1-.4.4-.7.9-.1.5-.2.8-.2.8-.1 0-.2 0-.3.1.3.4.2.7-.1.9-.3.3-.4.6-.4.9.1.3.1.5 0 .6-.1.1-.2.2-.2.3-.2.3-.2.4-.2.4l.7-.5c.4-.5 1.1-1.2 2.2-2.1 1-.8 1.6-1.4 1.9-1.8.1-.3.4-.6.9-.9.5-.3.8-.7 1-1.1.1-.2.2-.2.4-.1.3-.6 1-1.3 2.2-2.3 1.1-1.2 1.8-1.9 2.1-2.3l.5-.4c.1-.2.3-.3.6-.3.3-.1.4-.2.3-.5.1 0 .2 0 .2-.1 0-.1.1-.2.2-.3.1-.2.2-.4.3-.5.1-.1.2 0 .4.1 0-.2.2-.4.3-.6.2-.3.4-.5.6-.6.1-.2.3-.3.5-.4.1-.2.3-.3.5-.3.2 0 .3.1.4.1.2-.7 1.1-1.9 2.7-3.4 1.6-1.6 2.6-2.7 3-3.2 1.5-1.6 2.5-2.7 3.2-3.5.5-.3 1.3-.9 2.2-1.8 1-.8 1.7-1.3 2-1.5.1-.8.8-1.9 2-3.3 2.5-3.2 4.6-6.3 6.1-9.5.4-.7.9-1.9 1.7-3.7.1-.1.1-.2 0-.3.3-.5.6-1.1.7-1.8.5-.6.7-1.2.7-2zm-25.5-6.4v-.1c0-.6.1-.9.1-.8-.1-.3-.2-.3-.2 0 0 .1 0 .2 0 .4.1.2.1.3.1.5zm3.5-.1c-.1-.1-.2-.1-.2 0h.2zm30-12.5c.1.1.2.2.2.2 0-.1-.1-.2-.2-.3 0-.1 0 0 0 .1zm90.5-8.7c.6.1 1.3.5 1.9 1.2.1.2-.1.3-.4.4-.1 0-.3 0-.5.1h-.3l-.7.4h.2c.2 0 .3 0 .3 0l-.8.2c-.2.1-.4.3-.6.4l-.3.2c-.5.2-.8.3-.9.2-.2.1-.4.2-.8.3-.2.1-.5.2-.7.4-.2 0-.3.1-.4.2-.4 0-.6.1-.8.3-.1.1-.4.2-.6.2-.6.3-1.4.6-2.5 1-.9.5-1.7.8-2.4 1.1-.6.2-1.1.4-1.5.5-.4.3-.7.5-.9.4-.5.1-1.1.3-1.8.6-.6.3-1.2.5-1.8.8-.5.2-1 .5-1.5.7-.5.2-.8.3-1.2.3-.2 0-.4-.1-.5-.4l-.8-.1c0-.1.1-.2.3-.3-8.5 5-15 8.1-19.7 9.4-2.9 1.2-4.8 1.8-5.7 1.8-1.5.8-2.2 1.9-2 3.2-.2 0-.3.1-.4.2-.1.1 0 .2.1.4.1.3.1.6-.1 1-.2.4-.1.6.1.7-.1.7-.3 1.5-.6 2.3-.3.7-.4 1.2-.4 1.5-.1.4-.2.7-.4 1-.1.3-.1.4-.1.4.1.4-.2 1.6-.9 3.6-.2.9-.1 1.3.4 1.3.1-.1.2-.1.4-.1 1.9-.3 3.4-.3 4.3.1 1.6-.3 2.4-.3 2.6-.1.1-.2 1.7-.3 4.9-.4l2-.3c0 0-.1 0-.3 0-.4-.1-.3-.2.4-.2.2 0 .4 0 .5.1.2.1.3.2.4.4.2.1.3.1.4.1-.1.2 0 .3.1.3.3 0 .5 0 .5.1.1 0 .2 0 .2.1.1 0 .1.1.2.3.2.2.3.3.3.2-.2.5-.3.5-.4 0-.1.2 0 .4.3.7.3.1.1.4-.7.7-.7.6-2.3 2-4.6 4-2.3 2-4.1 3.5-5.5 4.2-.5.3-1 .6-1.5.9-.5.3-1 .5-1.4.8-.4.2-.7.3-1.1.5 0 .1 0 .1 0 .1-.8.3-1.7.7-2.5 1.2-.8.4-1.4.7-1.9.7-.6.1-1.3.5-2 1.1-.6.6-1.1.9-1.4.9-1.1 1.8-2.4 4.4-4.1 8-1.5 3.6-2.3 5.5-2.4 5.8-.2.6-.5 1.2-1.1 1.9-.6.6-.8 1.1-.7 1.4-.1.3-.2.5-.5.8-.3.2-.4.3-.5.4-.1.1-.1.2.1.4-.1.2-.2.4-.5.5-.3.1-.5.2-.6.5-.2.4-.4.8-.5 1.3-.2.3-.4.6-.7.9-.2.2-.4.6-.6 1-.2.3-.4.7-.5 1-.3.3-.5.6-.7.9-.1.3-.3.5-.4.6 0 .2-.2.4-.3.7-.1.2-.2.4-.3.6 0 .1-.1.3-.4.7-.2.2-.3.5-.4.9-.1.2-.1.4-.1.6.3-.1.5-.1.5 0-.2.3-.3.5-.5.4-.2-.2-.3-.2-.3-.1 0 .2 0 .3 0 .3l.4.2c-.2.6-.4.8-.6.5-.1-.2-.2-.2-.3-.2 0 .1.1.3.3.4.2.3.2.5 0 .5-.2.2-.3.4-.3.7 0 .2-.1.1-.5-.1v1l-.1-.1c-.2 0-.3.1-.3.1.4.2.4.4 0 .5-.2 0-.3 0-.2.1-.1.2-.2.4-.4.8-.2.2-.3.5-.4.6 0 .1 0 .3-.1.7-.1.2-.1.4 0 .6.2 0 .2-.1.2-.2.1-.1.3-.2.6-.2.3-.1.5 0 .6.2-.3-.3-.3-.5-.3-.7.1-.2.2-.4.3-.5.2-.1.4-.2.6-.3.3-.1.5-.3.5-.3.5-.1.9-.4 1.2-.9.4-.5.7-.8.9-.9.2 0 .3-.1.4-.3.1-.2.2-.3.2-.4.1-.1.2-.1.4 0 .2-.2.3-.4.4-.5.2-.1.4-.1.6-.1.3 0 .5 0 .6 0 .1-.6.6-1 1.4-1.3.7-.3 1.1-.8 1-1.4 0 .1-.1.1-.1.1 0-.1.1 0 .1.2.1.1.1.2 0 .2.2 0 .2 0 .2-.1 0-.2 0-.3 0-.3.3-.1.4-.1.4-.1.1.2.2.2.3 0 .1-.3.2-.3.4-.3-.1-.2.1-.4.5-.6.4-.3.6-.4.6-.4 1.2-1.6 2.3-2.5 3.2-2.8.2-.1.4-.3.5-.5.3-.3.5-.5.7-.5.7-.7 1.1-1 1.1-1 .2-.1.3-.2.3-.2.1-.1.3-.2.6-.2 0 0 .1-.1.1-.3.1-.2.2-.2.2-.2.1-.1.2-.1.4 0 0-.5.3-.8.6-.9l.1-.2h.2c.5-.4.9-.6 1.4-.6.2-.3.5-.6.9-1 .3-.4.5-.4.5-.2 1-1.4 1.9-2.1 2.8-2.1.2 0 .2 0 .2.1v-.1c-.2-.3-.1-.5.4-.7.5-.1.7-.4.4-.7.7-.1 1-.1 1 0-.1-.3-.1-.5 0-.6.2-.1.4-.2.5-.2.2-.1.3-.2.3-.3 0-.2.2-.4.5-.5.4-.1.5-.1.5-.1.3-.2.5-.3.8-.5.2-.3.5-.4.6-.5.2-.2.4-.3.5-.3 1.2-.8 2.2-1.5 2.9-2 .2-.2.4-.4.6-.5.2-.2.3-.3.5-.4.2-.1.3-.2.4-.3.2-.1.3-.2.5-.4.2-.1.4-.3.5-.5.7-.1 1.1-.3 1.3-.6.3-.4.5-.5.8-.5.1-.4.2-.5.4-.5.1 0 .2-.1.2-.2 1.2-.8 1.8-1.3 1.9-1.3.1-.1.2-.3.4-.5.2-.2.3-.4.4-.5.4-.2.9-.3 1.5-.1.6-.3 1 0 1.2.6-1 .9-1.5 1.3-1.6 1.3 0-.1 0-.2 0-.2-.3.3-.6.7-.8 1.1-.2.4-.4.6-.6.7 0 .1-.2.3-.6.6-.4.2-.6.4-.6.4 0 .1 0 .1.1.2.1.1 0 .2-.1.2-.3 0-.6.3-.8.9-1.1 1.3-2.1 2.3-3 2.8v.4c0 0 0 .1-.1.2-.4.6-.7.8-.7.7-.2-.2-.3-.3-.3-.3-.1 0-.1.1-.1.3.1 0 .1.1 0 .1l-.3-.3.1.7v.2c0 0-.2.1-.3.4-.2.2-.4.4-.7.6-.2.3-.4.5-.6.6-.1 0-.2.2-.4.3-.1.1-.2.3-.3.4 0 .1-.1.2-.2.2-2 2.7-4.1 4.6-6.4 5.6-.4-.4-.7-.5-.7-.3 0 .2 0 .3-.1.4 0 .1.1.2.3.3.3.3.4.6.2.7-.5.5-.7.8-.7.8-.2.4-.3.4-.4 0-.1-.1-.2-.2-.2-.3l-.1.3c.1.5.1.8-.1.9-.2 0-.3.1-.4.3-.3 0-.7.3-1.3.9-.5.4-.9.6-1.1.6-.2.1-.3.1-.3.1-.2-.2-.2-.2-.2.1-.1-.1-.2-.1-.2.2-.1.4-.1.6-.2.6-.3.2-.4.1-.5-.2.2.6.3 1.1.1 1.4-.2.2-.6.6-1.3 1-.6.4-1 .7-1.1.8-.3.1-.5.3-.7.5-.1.1-.4.4-.6.6-.2.3-.4.5-.5.7-.2.1-.4.3-.5.3-.3.2-.6.4-.8.5-.3.2-.4.3-.5.4-.1 0-.2.1-.3.3-.1.1-.1.2-.2.4-.4.1-.6.2-.8.5-.2.2-.3.4-.3.5-1.8 1.5-3.5 2.6-4.8 3.2-.1.1-.1.2 0 .3-.2 0-.3 0-.4 0-.3-.4-.3-.6-.1-.7.1-.1.3.1.3.4.1-.5 0-.8-.2-.8-.2 0-.4.1-.8.3-.3.2-.5.2-.5.2-.8.6-1.3.9-1.4 1.1.3 0 .3.2 0 .6-.1.3 0 .5.1.5 0-.1.1-.2.3-.2l.5-.4c.4-.5.8-.5 1.2-.2.2.2.1.4-.3.6-.3.2-.9.5-1.8.9-.8.4-1.4.9-1.8 1.4-.2.2-1.1.7-2.7 1.4-.3.1-.4.3-.1.4-.1.3-.3.3-.6.1-.4-.3-.6-.4-.6-.4.4.6.3.9-.3 1-.6.2-.8.3-.8.4.4-.1.7-.1.8 0 0 .1 0 .2-.3.3-.3.1-.5.2-.6.2-.3 0-.9.1-1.8.4-1 .3-1.5.3-1.6-.1.1.2.1.4 0 .5 0 .1-.1.1-.2.1 0 0-.1 0-.1 0-.2-.2-.6-.5-1.1-.6-.4-.2-.7-.4-.7-.5-3.4 0-5.5-.5-6.3-1.6-.9-.9-.8-2.7.1-5.5-.2-.1-.3-.5-.1-1.1.2-.7.2-1.1.2-1.2.1-.2.3-.5.4-.9.1-.3.2-.5.2-.5.6-1.7 1.5-4.6 2.6-8.8.8-2 1.2-3 1.3-3.1-.1-.3-.1-.5-.1-.6.1-.2.2-.4.3-.7.1-.3.2-.5.2-.6 2.8-7.8 4.5-12.1 5-13.1-.4-.2-.6-.4-.6-.5v-.2c-.5-.1-.8-.2-.9-.3-.2-.2-.4-.4-.5-.8-.2-.3-.4-.6-.7-.7-.2-.2-.8-.5-1.8-.8-.9-.3-1.6-.7-2-1-.5-.4-.5-.7-.2-1.2.2-.3.2-.4-.1-.2l-.8.6c-1.1-.9-1.6-1.4-1.6-1.5-.1-.2-.2-.4-.4-.7-.4-.6-.5-.9-.1-1.1 0-.2.1-.4.2-.5.1-.3.2-.5.2-.5.1-.6.6-1.1 1.4-1.6.7-.6 1.2-1 1.5-1.4 0-.2.2-.5.6-.8.5-.2.7-.4.7-.5.1-.1.2-.2.4-.2.1 0 .1-.1.1-.1 3.7-2.4 6.9-3.8 9.3-4.4.1-.2.3-.3.4-.3.3 0 .5-.1.8-.1.3-.1.5-.2.6-.2.6-.3 1-.8 1.2-1.6.2-.7.3-1.2.4-1.3.6-1.2 1-2.1 1.1-2.6.1-.1.1-.3.1-.4.1-.2.2-.3.2-.4 0-.2 0-.3.1-.3.6-1.1 1.2-2.7 1.8-4.7.7-2.1 1.2-3.6 1.7-4.6-.5.1-1 0-1.7-.3-.6-.2-1-.3-1.3-.2-.8.2-1.6.2-2.2-.2-.5-.3-.9-.8-1.4-1.5-.4-.8-.7-1.3-1-1.5-.2-.4-.4-.6-.8-.8-.3-.2-.7-.5-1.1-.6-.4-.2-.7-.4-.9-.7-.6-.5-1.1-.9-1.4-1.3-.3-.3-.5-.6-.8-.8-.2-.3-.3-.6-.1-.8.2-.4.2-.6.2-.7.1-.1.4-.5.8-1 .5-.6.9-1 1.2-1.3 0 0 .1-.1.2-.2 1-.3 1.5-.4 1.6-.5.3-.2.6-.3.7-.4.3-.1.5-.1.7-.1.1-.1.3-.2.3-.3.4-.1.6-.2.8-.4.2-.2.3-.2.4-.2.8.3 1.3.3 1.7 0 .4-.4.8-.5 1.2-.4.5-.2.5-.3 0-.4.1-.3.3-.6.6-.6.3-.1.6-.1.8.1.3.1.4.2.4.4l.3-.2c0-.2.1-.4.4-.6.2-.3.5-.4.9-.5.3-.2.7-.3 1.1-.4.5-.2 1-.3 1.3-.4.3-.1.6-.1.9-.1.3-.1.5-.1.5-.1 2.9-.9 4.9-1.3 6-1.3.7-.1 1.9-.5 3.7-1.3 3.9-.4 6.1-.7 6.7-.9 0 .3.2.5.6.4l.2-.1c.2.1.6.2 1.1.2.6-.1 1-.1 1 0 .8-.8 2.2-1.2 4.1-1 0 .3.1.3.3.3.2-.2.2-.3.2-.2.1 0 .3.1.4.2.3 0 .5 0 .5.1.1-.1.3-.2.4-.4.2-.2.3-.3.4-.4.2-.1.4-.2.5-.2.2-.1.3-.1.4 0 .2 0 .3 0 .4.2.9-.4 2.1-.7 3.4-.9 1.5-.2 2.6-.2 3.4 0 .1 0 .1.1.2.1.1-.2.4-.4.8-.6.4-.2.7-.2.9 0 .8.3 1.1.4 1.1.4.2-.2.5-.4.8-.5.4-.3.7-.4.9-.4.2-.1.4-.1.6-.1.3-.1.5-.1.7 0 .2 0 .3 0 .4.1.1 0 .3 0 .4 0 .1 0 .6-.1 1.2-.3.7-.2 1.2-.3 1.4-.2.6.2 1.1.3 1.3.1.3-.2.6-.4.9-.4 1.4 0 2.6 0 3.7-.1 1.1-.2 2-.2 2.7-.1.3.3.7.4 1.3.1v-.3c-.2-.3-.1-.4.3-.2.6.3.9.5.9.5 0 0-.1 0-.2-.1-.6-.3-.6-.4 0-.4.3 0 .5 0 .7 0 .1-.2.8-.3 1.9-.4 1.2-.1 1.9-.2 2-.3 0 .1.1.1.2 0 .2.1.3.1.3 0 .1 0 .3 0 .6 0zm-66.1 10.9c.1 0 .1 0 .1 0h-.1zm36.1 45.8c-.1 0-.1 0-.1 0h.1zm-2.2 1.5h-.1c-.2.1-.2.2-.1.2 0 0 .1-.1.2-.2zm-1 .1v-.1.1zm-.3 1.3c0 0 0 0-.1.2-.1.1-.1.1-.1.1l1.4-1.4h-.1l-1.1 1.1zm-14.3 15.5c0-.1 0-.2 0-.2 0 0 0 0-.1 0l.1.2zm-4.7-3.2c-.2-.1-.3-.2-.3-.2v.3h.1l.2-.1zm-1.7 3.8l.8-.9c0 0-.1 0-.3.1-.5.5-.7.7-.5.8zm.3 2.7c-.5.2-.8.4-.9.7 0 .1 0 .2.1.2.4-.2.7-.5.8-.9zm-1.8 1.5c-.1 0-.2.1-.3.3-.1.1-.1.1-.1.1l.1.1.7-.6c-.1 0-.3 0-.4.1zm-13.3 13.3c.4-.3.6-.5.5-.5-.1 0-.4.1-.8.1-.1.2 0 .3.3.4zm34.1-58c0 0 0-.1-.1-.2l.1.2zm-7.1 5.8l.1-.1-.1.1zm-.2-.3c0 0 0-.1 0-.1 0 0 0 0-.1 0l.1.1zm-.6.4v.2c.1 0 .1-.1 0-.2zm21.5-36.7v-.1c-.1 0-.1 0 0 .1zm0-.3c-.1 0-.1 0-.1 0h.1zm-.8 4.6c.1 0 .2-.1.3-.1 0-.5-.2-.6-.6-.2-.2 0-.2.1 0 .2 0 .1.2.1.3.1zm2.7-4.7h-.1.1zm1.2-.2l-.1.1.1-.1zm1-.2c.1.1.1.2.1.2l-.1-.2zm1.8-.1h.1-.1zm1.7-.3l1-.1c.4 0 .6 0 .6 0l.3-.1c-.4 0-1.1.1-1.9.2zm64.4-27.6c.7-.1 1.1 0 1.3.3.2.2.3.5.2 1 .1.1.1.2-.1.5v.1c-.2.3-.6 1.2-1.4 2.7l-1 1.8v-.3c.1 0 .1-.1 0-.2 0-.2 0-.3 0-.3-.1.2-.2.4-.3.7 0 .1 0 .3-.1.5 0 .1 0 .2 0 .4 0 0 0 .1 0 .1-.3.4-.6 1.2-1.2 2.3-.4 1-.7 1.7-1 2-.2.5-.4 1-.9 1.7-.2.7-1.3 3.1-3 7.2-.5.9-.7 1.4-.8 1.4 0 .1 0 .2 0 .2-.3.6-.8 1.7-1.6 3.2-.6 1.6-1.1 2.7-1.5 3.5-.1.1-.2.2-.4.4-.1.1-.1.2-.2.4-.1 0-.2.1-.2.2 0 .2-.1.4-.1.5 0 .1 0 .2-.1.3-.1.2-.3.5-.7.9-.2.2-.3.4-.3.5 0 .2 0 .4-.2.6 0 .2 0 .3 0 .3-1 1.4-2.1 3.7-3.4 6.8-.2.1-.4.4-.5.6-.1.3-.2.5-.3.7 0 0 0 .1-.1.2 0 .1-.1.1-.3 0-.1-.2-.2-.3-.4-.2.5.7.3 1.6-.6 2.6-.3.5-.8 1.5-1.7 3.2-.8 1.8-1.5 3-2.1 3.9-.5.8-.9.8-1.1.2 0 .9 0 1.3-.1 1.3 0 0-.1-.1-.4-.4.4-.1.4-.3 0-.6-.1-.1-.3-.1-.4-.1 0-.1-.2-.1-.3 0-.1 0-.2 0-.3 0 .1.3.2.5.3.5 0 0 .1-.1.2-.1.2-.2.4-.2.5 0-.3.1-.4.3-.4.5.1 0 .2.1.2.2.1.3.1.4.1.5-.3-.1-.4-.2-.5-.2 0-.1 0 0 0 .4v.2c.1 0 .1.1.1.4 0 .3.1.3.1.3.1.3.1.5 0 .5-.2-.5-.3-.6-.3-.3 0 .3 0 .4.2.5-1 2.6-1.9 4-2.5 4.4-.1.2-.2.5-.3.7 0 .2 0 .3 0 .4 0 .1 0 .2-.1.3 0 .1-.1.2-.2.2 0 .1 0 .3-.2.4-.1.1-.2.2-.4.4-.1 0-.2.1-.3.1.3.1.4.2.3.4 0 .1-.2.3-.5.7-.9 2.3-1.8 3.8-2.7 4.3-.1 1-.6 2.2-1.7 3.6-4.7 7.9-7.6 12.7-8.7 14.3-1.2 2.4-2.4 4-3.4 4.8 0 .7-.5 1.7-1.6 3.2-.9 1.3-1.4 2-1.4 2-.9 1-1.4 1.6-1.5 1.6 0 0 0 .3-.1.6 0 .2-.1.5-.2.6 0 .1 0 .1-.1 0-.3.6-1.1 1.9-2.4 3.7-.2.3-.4.6-.8.9-.3.3-.6.6-.8.8-.1.2-.2.3-.1.5-.2.4-.4.7-.7 1.2-.3.3-.5.5-.6.6-.3.3-1.2 1.4-2.6 3.5l-1.7 2 .1-.1c-1.3 1.5-2.6 2.9-3.8 4.1-1.1 1.1-2.3 2.1-3.6 2.9-.9.2-1.4.3-1.7.3-.2 0-.7-.1-1.4-.3-.6-.1-1-.1-1.3-.1-.4-.1-1-.1-1.9 0-.8.1-1.6.1-2.3.1-.7.1-1.3.1-2 0-.6-.1-1.1-.3-1.4-.6-.4-.3-.7-.6-.9-.9-.3-.4-.5-.8-.7-1.2-.1-.4-.3-.9-.4-1.4-.1-.5-.3-.9-.3-1.4-.1-.4-.2-.9-.2-1.5-.1-.7-.1-1.2-.1-1.5 0-.4 0-.9.1-1.5 0-.6 0-1.1 0-1.4 0-.2.1-.6.2-1.1 0-.6 0-1 0-1h-.2c-.1 0-.1-.2 0-.6.3-.2.3-.3.2-.3 0-.5 0-1.2.1-2.1.1-.8.1-1.4.1-1.8.2-.7.3-1.4.4-2.3.1-.9.1-1.5.1-1.8.4-1.5.9-4.6 1.6-9.2.6-4.7 1.3-8.4 2-11 .1-.4.3-1 .5-1.8.3-.8.4-1.4.5-1.7.7-2.7 1.7-6.4 3.1-11.2 1.5-4.8 2.4-8.1 2.8-10 .4-.6.7-1.4.7-2.4 1.3-2.8 2.1-4.6 2.3-5.4.3-.5.6-.9.7-1.2.3-.3.6-.5.9-.6.5-.2.8-.3.9-.3.3 0 .7-.1 1.3-.1.6-.1 1.1-.1 1.4-.1.3 0 .9 0 1.8 0 .9-.1 1.7-.1 2.3 0 .7.1 1.1.2 1.3.5.1 0 .1.1.1.4 0 .2.1.2.1.2.6-.9.8-.9.8 0l-.2.8c.6-.7.9-1.1 1.1-1.3.3-.1.4-.3.5-.4.1 0 .4 0 .8.2.4.1.8.3 1 .4l.1-.2c.2.2.4.4.6.5.2.2.4.3.5.4 0 .1.1.2.2.3.2.1.4.1.5 0-.7-.5-.9-.8-.6-.9.4-.1.9.2 1.4.9 0 .2-.1.2-.4.1.4.7.6 1.2.4 1.7 0 .1 0 .1.1.1.2.2.3.4.3.8 0 .2-.1.5-.1.7 0 .2 0 .3.1.3-.2.5-.3 1.6-.4 3.2 0 1.5-.2 2.4-.5 2.7.4.8.2 1.7-.5 2.5.2 2 0 3.1-.8 3.4.3.6.3 1.2-.1 1.9.2.6-.1 1.5-.9 2.7 0 .6-.1 1.2-.4 1.9-.3.7-.5 1.3-.8 1.9-.2.5-.5 1.1-.9 1.8-.2.6-.4 1.2-.5 1.8-.4 2.6-1.6 6-3.4 10 0 .5-.3 1.3-.8 2.4-.4 1-.7 1.6-.8 1.7l-1.8 4.1c-.1.2-.2.3-.2.1 0-.1 0-.3.1-.8.3-.2.2-.4-.1-.6-.5.1-.8.3-.9.6 0 .4.2.7.5.9-.3.5-.4.9-.1 1.1.1 0 .3.1.4.2-.2.2-.4.4-.7.5-.2.1-.2.4 0 .8.4.7.3 1.3-.4 1.9-.7.5-.7 1.1-.2 1.8 0 .3-.2.7-.5 1.2-.3.4-.3.8-.2 1.1 0 .5-.1 1.2-.5 1.9-.2.7-.4 1.2-.4 1.4 0 .2-.2.8-.7 2 .1.3 0 .9-.3 1.6-.2.7-.2 1.2-.1 1.4.3-.6.7-1 1-1.3.4-.2.7-.3.9-.2.3 0 .4-.1.5-.1.1-.2 0-.4-.2-.7 0 0 0 0 .2-.1.5-.3.7-.4.7-.5h-.7c.3-.4.7-.5 1.2-.5.2 0 .3.1.2.4.1-.2.2-.4.2-.6 0 0 0-.1.1-.1l-.1-.1c-.6.2-.9.2-.9.1 0-.1 0-.3.2-.8.2 0 .4 0 .5-.2.2-.3.4-.4.5-.4.5-1.3 1.1-2.3 1.8-2.9.2-.2.3-.2.3 0 0 .1-.1.4-.3.9-.1 0-.1.2-.1.6.1-.1.2-.2.3-.4.1-.2.3-.5.3-.6.2-.3.3-.5.4-.7.1-.1.2-.2.2-.2.2-.4.5-.7.7-1.2.4-.5.6-.9.8-1.3.2-.3.5-.6.8-1 .2-.4.4-.7.6-1 .3-.3.5-.5.8-.6.3-.6.7-1.1 1-1.6.3-.6.6-1.1.9-1.5.2-.5.5-1.1.9-1.7.3-.6.6-1 .8-1.4-.1 0-.3.1-.6.3-.5.4-.7.3-.6-.4.5-1 1-1.5 1.4-1.5-.1-.3-.1-.6 0-1.1.1-.4.3-.5.8-.4l.1-.1c-.2-.2-.2-.3-.1-.5.1-.3.1-.5.2-.8.2-.3.3-.5.3-.5 0-.1 0-.1 0-.1 0-.1 0-.1.1 0 .1-.4.4-.7.9-.9.5-.2.8-.4.9-.6-.1-.1-.1-.2 0-.2-.5.3-.7.2-.6-.4.2-1.1.7-1.7 1.4-2 .5-1.4.8-2.1 1-2.2.1 0 .2.1.3.2-.4-1.1.2-2.2 1.6-3.4.1-.1.2-.5.4-1.1.2-.6.3-1 .3-1.1 0-.1.2-.3.3-.3.2-.2.3-.3.3-.4.1-.1.2-.3.4-.5.2-.3.2-.4.2-.4.1 0 .3 0 .6 0-.2-.4-.2-.7 0-1 .2-.4.3-.6.1-.8.1-.1.2-.1.4-.1.2 0 .2-.1-.2-.3.2-.2.4 0 .5.4v.1c.2-.2.3-.3.2-.5 0-.2.1-.2.2-.2.1 0 .2-.1.2-.2 0-.1 0-.2.2-.2l.1-.4c-.1.1-.3 0-.3-.3 0 0 .1 0 .2-.1.2-.1.3 0 .3.1.2-.1.4-.2.4-.5 0-.2 0-.2.1-.2 0 0-.1.1-.4.3-.1.1-.1 0 0-.3.1-.2.3-.3.5-.4-.2-.9 0-1.8.5-2.7.6.1 1 0 1-.1.1-.2.1-.4-.1-.6-.2-.2-.2-.4-.1-.6.1-.2.4-.4 1-.5-.1-.2-.1-.4 0-.6.2-.4.3-.7.4-.9.2-.3.3-.4.5-.4.4-1.6.7-2.3.8-2.3 2.5-4.6 4.9-8.6 7-11.8.4-.4.7-.9.8-1.5.2-.7.3-1.2.5-1.6.3-.2.5-.4.6-.6.2-.1.4-.4.6-.8.1.3.2.3.1.1-.1-.4-.1-.6 0-.6.2-.1.3-.3.5-.6.1-.1.1-.2.1-.2.2-.2.5-.6 1-1.1.6-.3 1.2-.8 1.7-1.7.6-.8 1.2-1.9 1.7-3.1.6-1.1 1-2 1.4-2.4.7-1.4 1-2.2.9-2.2.3-.1.6-.4.7-.7-.1-.1-.2-.2-.2-.3 0-.2 0-.3.1-.5.1-.3.2-.5.3-.8.1-.2.3-.4.5-.6.2-.2.3-.3.5-.5.2-.3.3-.5.5-.7.2-.1.3-.3.5-.3.2-.2.3-.3.3-.4.1-.3.4-.7.9-1.2.4-.6.7-1 .7-1.3.1-.1.4-.6.9-1.4.6-.7 1.1-1.3 1.4-1.6.4-.6.6-1.1.8-1.4.2-.3.4-.5.5-.7.2-.1.3-.3.4-.4.2-.1.3-.3.3-.3.2.3.6.5 1.1.6-.4 0-.1-.8.9-2.3-1.2 1.4-1.2 1.2-.1-.4v-.1c.2-.2.3-.4.4-.7.1-.2.3-.4.4-.6 0-.3.1-.4.2-.5.4-.4.9-1 1.4-1.8.6-.9 1.1-1.5 1.6-1.8 0-.1 0-.2.2-.3l.1-.1c.1-.2.2-.3.2-.4.8-.7 1.2-1.1 1.1-1.1-.1 0-.3.1-.6.4.3-.6.7-1.1 1.3-1.6.5-.5.8-.8.9-.9.1-.5.5-.7 1.1-.6zm-63.5 91.4h.1v-.1l-.1.1zm-.8-24.8v.1c.1 0 .1-.1 0-.1zm2.9 3.3l-.2.1c.1 0 .2 0 .2-.1zm1.5-4.2c-.2.4-.4.8-.6 1.2-.3.4-.4.6-.4.6-.5 1.3-.7 2-.4 1.9.4-.3.7-.8.9-1.7 0-.4.1-.7.4-.8.3-.1.5-.3.5-.5.4-.1.6-.3.6-.4.1-.1 0-.3-.2-.6.3-.5.5-1.2.5-2.2-.3 0-.5.2-.7.5-.1.4-.3.8-.3 1.2-.1.3-.2.6-.3.8zm-3.5-4c-.1.2-.3.3-.3.5 0 .2 0 .3 0 .5 0 .1-.1.2-.2.4 0 .1-.1.2-.2.3-.3 0-.3.1-.2.2.2.1.3.2.3.3 0 .2-.1.7-.3 1.4 0 .4-.1.7-.1.9.2.2.4.2.5-.2.2-.3.4-.4.5-.2.1.2.1.5-.1 1-.2.4-.2.7-.1.9-.1.3-.1.4.1.5.2 0 .4 0 .5-.1.2-.1.3 0 .4.2.4.4.5.4.5.2.1-.3.2-.5.2-.5.1-.2.2-.4.2-.5 0-.2 0-.4-.1-.6 0-.1-.1-.3-.1-.3 0-.1-.1-.2-.2-.3-.1-.2-.1-.3-.2-.4.4 0 .4-.2.1-.6-.2-.4-.2-.6 0-.8.4-.3.5-1 .1-1.9.5-.3.5-.7.2-1.2-.1 0-.2-.1-.2-.2-.1-.1-.1-.1-.1-.1.1-.1.2-.2.4-.2.2 0 .2-.1.2-.2 0-.2 0-.4-.1-.5 0-.3.1-.5.1-.7 0-.5 0-.8 0-.9 0-.1.1-.2.2-.5 0-.3.1-.7.2-1-.2.2-.8 1.3-1.9 3.6 0 .2-.1.4-.3.5 0 .2.3.4.7.4l-.7.1zm-8.3 55.7c.2.1.3.1.3.1 0 0-.2-.1-.5-.3l.2.2zm5.4-1.1l-.1.2c.1-.1.1-.2.1-.2zm6.5-18.8v-.1.1zm-2.8 3v-.2c0 .1 0 .2 0 .2zm1.9 9.2c-.1.2-.1.4-.1.5.2 0 .3-.1.5-.4 0-.2-.1-.2-.4-.1zm-2-7.8c.2 0 .5-.4.9-1.2.5-.7.8-1.1.9-1.1l.1-.3.6-1.1-.2.2c-.2.1-.4.3-.7.7-.1.3-.3.5-.3.5-.1.3-.2.5-.3.6-.1-.4-.2-.6-.4-.6 0 .1.1.2.2.5l.1.2c-.3.3-.6.8-.9 1.6zm2.8 6.9c-.4.3-.4.5 0 .5.2-.1.3-.1.3-.1-.2 0-.3-.1-.3-.4zm1.9-9.2l-.1.2c.1 0 .1-.1.1-.2zm4.1-8.6c-.2.2-.4.3-.4.5 0 .1-.1.3-.2.5.4-.4.6-.7.6-.9 0-.1 0-.1 0-.1zm.3 4.9c-.3.5-.4.7-.3.7l1.2-1.5c.1-.2.1-.2 0-.1l-.9.9zm4.7-18l.3-.1.1-.2-.4.3zm6.2 6.8h-.2.2zm.1-14.3c-.1.3-.1.3.1.1 0-.1 0-.2-.1-.1zm.2-4.6v.1c.1 0 .1 0 0-.1zm11.3-15.2c.3-.4.3-.6.3-.7-.4.6-.6 1-.6 1 0 0 0 .1 0 .3.1 0 .1 0 0 0 0-.1.1-.3.3-.6zm2.6 9.9c0 0 .1 0 .1 0h-.1zm1.8-9.3h.2l-.1-.1-.1.1zm1.9-16.4c-.1 0-.2.1-.2.3.1.1.2 0 .2-.3zm-1.3 15.2c-.2 0-.2.1 0 .2v-.2zm0 5.8h.1-.1zm.1-1.1c-.1 0-.1.1 0 .1v-.1zm.1.1c0 .2.1.2.3 0h-.3zm.2-.8v-.1c-.1 0-.1 0 0 .1zm1.8-6.9c.6-.9.8-1.6.7-2 .1-.5.1-.7-.1-.7-.2.1-.4.3-.5.5-.1.1-.1.2-.1.2-.1.1-.4.6-.8 1.5-.4.8-.8 1.4-1 1.8-.2.4-.3.7-.3 1 0 .2.1.3.1.5.1.1.1.2 0 .3 0 0-.1 0-.3.1.1.8.6.3 1.4-1.3.6-1.3.9-1.9.9-1.9zm14.3-33.9c0 0 0 0 0 .1h.1l-.1-.1zm1.5 1.8h.2-.2zm.2-.2c.1 0 .1-.1.1-.2l-.1.2zm3.2-4.8v.5c0-.2 0-.3 0-.4 0 0 0 0 0-.1zm2.7-8.2c.1-.2.2-.3.1-.3-.5.5-.7.7-.5.8l.4-.5z"></path><path fill="var(--logo-red)" d="M180.4 89.2v14.9l-23.2-10.8v38.1l102.2 49.3v-55l-79-36.5z"></path><path fill="var(--logo-red-shade)" d="M135.2 78.5v52.9l-102.2 49.3v-55l102.2-47.2z"></path><path fill="var(--logo-red)" d="M33 125.7l102.2 49.3v53l-102.2-47.3v-55z"></path><path fill="var(--logo-red-shade)" d="M259.4 125.7l-102.2 49.3v53l102.2-47.3v-55z"></path><path fill="var(--logo-red)" d="M186.3 80l-28.1-13.1v-25.8l28.1 13.2v25.7z"></path><path fill="var(--logo-red)" d="M218.1 53.2l-17.5-8.2v-16l17.5 8.2v16z"></path><path fill="var(--logo-red)" d="M230.1 100.3l-24-11.3v-22l24 11.2v22.1z"></path></svg>
```
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - logoVariants base: rounded-sm → --radius-sm
    - logoVariants link=true: focus-visible:shadow-focus → --shadow-focus
  - href: string; Link destination. Renders a native `a` that forwards anchor attributes and events; client-router navigation is the consumer's (wrap an unlinked Logo instead). Absent in image mode: the root is a named `span` image, not focusable. Docgen merges this branch with the link branch, so both share the text directive (setting it selects link mode). (components[] · packages/ui/src/atoms/logo/types.ts)
  - label: string; Accessible name of the image or link, for example `egdev, home` for a home link. An empty or whitespace-only label also falls back to the default name. (components[] · packages/ui/src/atoms/logo/types.ts)
  - size: enum (lg, md, sm); Height preset on the spacing scale: sm 28.8px, md 32px, lg 35.2px. The width follows the artwork ratio. (components[] · packages/ui/src/atoms/logo/types.ts)
  - variant: enum (mark, wordmark); Artwork: the isometric isotype alone (`mark`) or the isotype with the white name (`wordmark`). Use the wordmark only on the canvas or surface backgrounds. (components[] · packages/ui/src/atoms/logo/types.ts)
### PhotoFrame
catalog[] · docs/catalog.json · @egdev/ui · atom · AspectRatio
- PhotoFrame (components[] · packages/ui/src/atoms/photo-frame/types.ts): Passive native figure with a reserved or host-sized image and one optional plain-text caption.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - photoFrameCaptionVariants placement=overlay: px-3 → --spacing-3
    - photoFrameCaptionVariants placement=overlay: [:root[data-eg-register=pulso]_&]:px-4.5 → --spacing
    - photoFrameLabelVariants base: font-display → --font-display
    - photoFrameLabelVariants base: text-label-eyebrow → --text-label-eyebrow
    - photoFrameLabelVariants placement=below: text-inherit → unresolved
    - photoFrameLabelVariants placement=overlay: px-3 → --spacing-3
    - photoFrameLabelVariants placement=overlay: py-1.5 → --spacing
    - photoFrameLabelVariants placement=overlay: [:root[data-eg-register=pulso]_&]:gap-2.5 → --spacing
    - photoFrameLabelVariants placement=overlay: [@supports(background-color:rgba(0,0,0,.62))]:[:root[data-eg-register=pulso]_&]:shadow-none → unresolved
    - photoFrameLabelVariants placement=overlay: [@media(prefers-reduced-transparency:reduce),(forced-colors:active)]:[@supports(background-color:rgba(0,0,0,.62))]:[:root[data-eg-register=pulso]_&]:shadow-edge → --shadow-edge
    - photoFrameLabelVariants placement=overlay: forced-colors:[:root[data-eg-register=pulso]_&]:text-[color:CanvasText] → unresolved
    - photoFrameMediaVariants variant=accented: after:rounded-[inherit] → unresolved
    - photoFrameMediaVariants variant=accented: after:[box-shadow:var(--shadow-pulso-glow,none)] → unresolved
    - photoFrameMediaVariants variant=framed: p-1.5 → --spacing
    - photoFrameRootVariants base: rounded-none → --radius-none
    - photoFrameRootVariants base: shadow-none → unresolved
    - photoFrameRootVariants caption=none: gap-0 → --spacing-0
    - photoFrameRootVariants caption=default: gap-3 → --spacing-3
    - photoFrameRootVariants caption=framed: gap-10 → --spacing-10
    - photoFrameViewportVariants variant=default: rounded-xl → --radius-xl
    - photoFrameViewportVariants variant=framed: rounded-lg → --radius-lg
    - surfaceVariants({         tone: frame === 'framed' ? 'surface-0' : 'surface-1',         elevation: frame === 'framed' ? 2 : 1,         padding: 'none',         radius: 'xl'       }) · packages/ui/src/atoms/photo-frame/usePhotoFrame.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'md' }) · packages/ui/src/atoms/photo-frame/usePhotoFrame.ts; see Surface anatomy
  - alt: string; Image alternative; use an explicit empty string for decorative media. (components[] · packages/ui/src/atoms/photo-frame/types.ts)
  - captionPlacement: enum (below, overlay); Place a nonblank caption below the media or over its logical lower edge on a readable backing. Pulso adds a decorative diamond and local matte, with an opaque fallback. Long text wraps and can flow below the image. `auto`, reservations wider than 2:1, and unrecognised values keep the below layout. (components[] · packages/ui/src/atoms/photo-frame/types.ts)
  - fit: enum (contain, cover); Static image scaling inside the reserved viewport. `cover` fills and crops; `contain` shows the whole image and letterboxes the spare axis over the media Surface, without changing the reserved size. `focalPoint` still aligns the letterboxed image. Unrecognised values fall back to cover. (components[] · packages/ui/src/atoms/photo-frame/types.ts)
  - focalPoint: enum (bottom, center, left, left-bottom, left-top, right, right-bottom, right-top, top); Static cover alignment inside the viewport. Corners combine a horizontal and a vertical physical keyword, so the crop never mirrors. Unrecognised values fall back to center. (components[] · packages/ui/src/atoms/photo-frame/types.ts)
  - imageCaption: string; Optional plain caption; blank text omits the caption and its gap. (components[] · packages/ui/src/atoms/photo-frame/types.ts)
  - ratio: number \| PhotoFrameRatio; Reserved viewport proportion. `square` is 1, `portrait` is 4/5 and `landscape` is 4/3; `auto` reserves nothing, so the media fills the height the host layout gives the figure and the host owns that definite height. `auto` also stretches the figure itself (`h-full min-h-0`) so a grid, flex or block host can size it instead of the image's natural height. A number is the width divided by the height and is normalised by AspectRatio; unrepresentable numbers (zero, negative, NaN, infinite) fall back to a square. Unrecognised strings fall back to landscape. (components[] · packages/ui/src/atoms/photo-frame/types.ts)
  - src: string; Image resource; the caller supplies a non-empty source. (components[] · packages/ui/src/atoms/photo-frame/types.ts)
  - variant: enum (accented, default, framed); Material framing treatment. `framed` leans unless reduced motion is requested, and in Pulso settles on fine-pointer hover. `accented` stays level and adds a decorative rim and glow in the Pulso document register only; elsewhere it uses the neutral default paint. Unrecognised values fall back to default. (components[] · packages/ui/src/atoms/photo-frame/types.ts)
### Pixel
catalog[] · docs/catalog.json · @egdev/ui · atom · —
- Pixel (components[] · packages/ui/src/atoms/pixel/types.ts): Decorative position marker; its host supplies the meaning.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
  - state: enum (active, idle, past); Position condition selected by the consumer, not inferred from progress. (components[] · packages/ui/src/atoms/pixel/types.ts)
### ProgressBar
catalog[] · docs/catalog.json · @egdev/ui · atom · Progress
- ProgressBar (components[] · packages/ui/src/atoms/progress-bar/types.ts): Passive horizontal progress in percent: a Radix Progress track with a scaled fill.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - progressBarFillVariants size=lg: rounded-[inherit] → unresolved
    - progressBarFillVariants size=lg: shadow-edge-strong → --shadow-edge-strong
    - progressBarFillVariants customColor=true: forced-colors:shadow-none → unresolved
    - progressBarVariants size=lg: rounded-full → --radius-full
    - progressBarVariants size=lg: shadow-well → --shadow-well
    - progressBarVariants edge=true: rounded-none → --radius-none
    - progressBarVariants {"size":"sm","edge":"false"}: rounded-[var(--radius-sm)] → --radius-sm
  - color: string; Opaque six-digit sRGB hex (#rrggbb, case-insensitive) for a flat fill in the default variant, in either size. Omitted or invalid colors preserve preset paint without a warning. Muted ignores color; forced colors use system paint for the custom fill. (components[] · packages/ui/src/atoms/progress-bar/types.ts)
  - edge: boolean; Pins the bar to the bottom edge of the nearest positioned, overflow-clipping ancestor, full width and without radius. Only available with the sm size. (components[] · packages/ui/src/atoms/progress-bar/types.ts)
  - label: string; Accessible name of the progressbar; never rendered visibly. When omitted, empty or whitespace-only, the bar is decorative and hidden from assistive technology, so the consumer must expose the progress as text. (components[] · packages/ui/src/atoms/progress-bar/types.ts)
  - size: enum (lg, sm); sm is a 2px hairline bar; lg is a 10px goal bar in a Material well. (components[] · packages/ui/src/atoms/progress-bar/types.ts)
  - value: number; Progress in percent. Finite values clamp to 0–100; non-finite values are indeterminate: no aria-valuenow, data-state="indeterminate" and an empty fill. (components[] · packages/ui/src/atoms/progress-bar/types.ts)
  - valueText: string; Text equivalent announced as aria-valuetext for finite values. When omitted, the Radix rounded percentage ("45%") is announced. (components[] · packages/ui/src/atoms/progress-bar/types.ts)
  - variant: enum (default, muted); Default paints the brand fill (gradient on lg) unless color is valid. Muted always paints a comparison series in fg-muted, ignoring color. (components[] · packages/ui/src/atoms/progress-bar/types.ts)
### PullQuote
catalog[] · docs/catalog.json · @egdev/ui · atom · —
- PullQuote (components[] · packages/ui/src/atoms/pull-quote/types.ts): One editorial quotation with an optional source caption outside the quoted passage.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - pullQuoteSourceVariants base: font-sans → --font-sans
    - pullQuoteSourceVariants base: text-body-default → --text-body-default
    - pullQuoteVariants base: p-0 → --spacing-0
  - accent: string; Optional trailing emphasized run of the same quotation, inline for pull and block for display. Blank text renders no accent. No separator is inserted: supply the space in text. (components[] · packages/ui/src/atoms/pull-quote/types.ts)
  - source: string; Optional visible attribution or contextual caption rendered in a figcaption outside the quoted passage. Plain text only: never parsed into an author, work title or link. Blank text renders no caption. (components[] · packages/ui/src/atoms/pull-quote/types.ts)
  - text: string; Main quoted passage as plain text. Must contain non-whitespace content: blank text warns in development and renders nothing. Punctuation and whitespace are preserved; no quotation marks are inserted. (components[] · packages/ui/src/atoms/pull-quote/types.ts)
  - tone: enum (canvas, raised); Accent context: raised on surface-1…3 or overlay hosts. Only the accent color changes. (components[] · packages/ui/src/atoms/pull-quote/types.ts)
  - variant: enum (display, pull); Quote presentation. Both variants keep blockquote semantics; display never creates a heading. (components[] · packages/ui/src/atoms/pull-quote/types.ts)
### RadioGroup
catalog[] · docs/catalog.json · @egdev/ui · atom · RadioGroup
- RadioGroup (components[] · packages/ui/src/atoms/radio-group/types.ts): Exclusive choice among a short list of text options over Radix RadioGroup.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - radioGroupIndicatorVariants base: rounded-full → --radius-full
    - radioGroupItemVariants base: p-0 → --spacing-0
    - radioGroupItemVariants base: rounded-full → --radius-full
    - radioGroupItemVariants base: shadow-[var(--shadow-well)] → --shadow-well
    - radioGroupItemVariants base: data-[state=checked]:shadow-[var(--shadow-state-selected)] → --shadow-state-selected
    - radioGroupItemVariants base: focus-visible:shadow-[var(--shadow-focus)] → --shadow-focus
    - radioGroupItemVariants base: data-[state=checked]:focus-visible:shadow-[var(--shadow-focus)] → --shadow-focus
    - radioGroupItemVariants base: forced-colors:focus-visible:outline-solid →
    - radioGroupItemVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - radioGroupItemVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - radioGroupItemVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - radioGroupRootVariants orientation=vertical: gap-1 → --spacing-1
    - radioGroupRootVariants orientation=horizontal: gap-x-6 → --spacing-6
    - radioGroupRootVariants orientation=horizontal: gap-y-1 → --spacing-1
    - radioGroupRowVariants base: gap-2 → --spacing-2
    - radioGroupRowVariants base: font-sans → --font-sans
    - radioGroupRowVariants base: text-label-default → --text-label-default
  - defaultValue: string; Initial selected value when uncontrolled. Nothing is selected when omitted. (components[] · packages/ui/src/atoms/radio-group/types.ts)
  - disabled: boolean; Disables every option: none can be focused or selected and every row dims to 45% opacity. (components[] · packages/ui/src/atoms/radio-group/types.ts)
  - label: string; Accessible name of the group, applied as its aria-label. A consumer aria-labelledby, for example a Field legend, takes precedence. (components[] · packages/ui/src/atoms/radio-group/types.ts)
  - name: string; Form field name submitted with the checked value through hidden radio inputs. No field is submitted when omitted. (components[] · packages/ui/src/atoms/radio-group/types.ts)
  - onValueChange: ((value: string) => void); Called with the newly selected value after user interaction only. (components[] · packages/ui/src/atoms/radio-group/types.ts)
  - options: RadioGroupOption[]; Options rendered in order as a radio and its visible label. Values must be unique. (components[] · packages/ui/src/atoms/radio-group/types.ts)
  - orientation: enum (horizontal, vertical); Layout and arrow-key axis: a column navigated with Up/Down or a wrapping row navigated with Left/Right. (components[] · packages/ui/src/atoms/radio-group/types.ts)
  - required: boolean; Requires a selection for form validity and sets aria-required on the group. (components[] · packages/ui/src/atoms/radio-group/types.ts)
  - value: string; Controlled selected value. When omitted the group is uncontrolled; a value that matches no option checks nothing. (components[] · packages/ui/src/atoms/radio-group/types.ts)
### SearchTrigger
catalog[] · docs/catalog.json · @egdev/ui · atom · —
- SearchTrigger (components[] · packages/ui/src/atoms/search-trigger/types.ts): Native search launcher: decorative icon, visible label and an optional passive shortcut hint.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - searchTriggerVariants base: gap-3 → --spacing-3
    - searchTriggerVariants base: ps-3 → --spacing-3
    - searchTriggerVariants base: pe-2 → --spacing-2
    - searchTriggerVariants base: py-0 → --spacing-0
    - searchTriggerVariants base: font-sans → --font-sans
    - searchTriggerVariants base: text-label-default → --text-label-default
    - searchTriggerVariants base: font-[var(--text-body-default--font-weight)] → --text-body-default--font-weight
    - searchTriggerVariants base: focus-visible:shadow-focus → --shadow-focus
    - searchTriggerVariants base: forced-colors:focus-visible:outline-solid →
    - searchTriggerVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - searchTriggerVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - searchTriggerVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - searchTriggerVariants base: [:root[data-eg-register=pulso]_.eg-topbar_&]:shadow-none → unresolved
    - searchTriggerVariants base: [:root[data-eg-register=pulso]_.eg-topbar_&]:focus-visible:shadow-focus → --shadow-focus
    - searchTriggerVariants base: forced-colors:[:root[data-eg-register=pulso]_.eg-topbar_&]:text-[color:ButtonText] → unresolved
    - searchTriggerVariants base: forced-colors:[:root[data-eg-register=pulso]_.eg-topbar_&]:enabled:hover:text-[color:ButtonText] → unresolved
    - searchTriggerVariants base: forced-colors:[:root[data-eg-register=pulso]_.eg-topbar_&]:focus-visible:shadow-none → unresolved
    - searchTriggerVariants compact=true: p-0 → --spacing-0
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/atoms/search-trigger/useSearchTrigger.ts; see Surface anatomy
  - compact: boolean; Show only the search icon without changing the accessible name. (components[] · packages/ui/src/atoms/search-trigger/types.ts)
  - label: string; Visible search label and accessible button name, also used in compact mode. A supplied value must be non-empty. (components[] · packages/ui/src/atoms/search-trigger/types.ts)
  - shortcut: string; Display-only keyboard hint shown in a decorative Kbd. Omitted unless the host supplies a real binding; whitespace-only text is omitted too. It never registers a shortcut. (components[] · packages/ui/src/atoms/search-trigger/types.ts)
### Select
catalog[] · docs/catalog.json · @egdev/ui · atom · Select
- Select (components[] · packages/ui/src/atoms/select/types.ts): A data-driven single-choice control; Radix owns keyboard, focus, ARIA and form wiring.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - selectContentVariants base: p-2 → --spacing-2
    - selectContentVariants base: rounded-lg → --radius-lg
    - selectContentVariants base: shadow-[var(--shadow-edge-strong),var(--shadow-elev-3)] → --shadow-edge-strong, --shadow-elev-3
    - selectItemVariants base: gap-3 → --spacing-3
    - selectItemVariants base: rounded-md → --radius-md
    - selectItemVariants base: px-3 → --spacing-3
    - selectItemVariants base: py-2 → --spacing-2
    - selectItemVariants base: pr-8 → --spacing-8
    - selectItemVariants base: font-sans → --font-sans
    - selectItemVariants base: text-body-default → --text-body-default
    - selectItemVariants base: forced-colors:focus-visible:outline-solid →
    - selectItemVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - selectItemVariants base: forced-colors:focus-visible:-outline-offset-(--focus-width) → --focus-width
    - selectItemVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - selectTriggerVariants base: shadow-[var(--shadow-well)] → --shadow-well
    - selectTriggerVariants base: rounded-md → --radius-md
    - selectTriggerVariants base: font-sans → --font-sans
    - selectTriggerVariants base: text-left → unresolved
    - selectTriggerVariants base: focus-visible:shadow-[var(--shadow-well),var(--shadow-focus)] → --shadow-well, --shadow-focus
    - selectTriggerVariants base: data-[state=open]:shadow-[var(--shadow-well),var(--shadow-focus)] → --shadow-well, --shadow-focus
    - selectTriggerVariants base: forced-colors:focus-visible:outline-solid →
    - selectTriggerVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - selectTriggerVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - selectTriggerVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - selectTriggerVariants size=md: pl-3 → --spacing-3
    - selectTriggerVariants size=md: pr-10 → --spacing-10
    - selectTriggerVariants size=md: py-2 → --spacing-2
    - selectTriggerVariants size=md: text-body-default → --text-body-default
    - selectTriggerVariants size=sm: pl-3 → --spacing-3
    - selectTriggerVariants size=sm: pr-10 → --spacing-10
    - selectTriggerVariants size=sm: py-1.5 → --spacing
    - selectTriggerVariants size=sm: text-label-default → --text-label-default
    - selectTriggerVariants size=sm: font-(weight:--text-body-default--font-weight) → --text-body-default--font-weight
  - defaultValue: string; Initial uncontrolled value; omitted means no selection. (components[] · packages/ui/src/atoms/select/types.ts)
  - disabled: boolean; Native-equivalent disabled state for the trigger and hidden select. (components[] · packages/ui/src/atoms/select/types.ts)
  - name: string; Native-equivalent form field name, routed to the Radix hidden select. (components[] · packages/ui/src/atoms/select/types.ts)
  - onValueChange: ((value: string) => void); Called on user selection, not incoming prop updates. (components[] · packages/ui/src/atoms/select/types.ts)
  - options: SelectOption[]; Options in display order; each value must be a non-empty unique string. (components[] · packages/ui/src/atoms/select/types.ts)
  - placeholder: string; Text shown without a selection; never the accessible name. Omitted means an empty value area. (components[] · packages/ui/src/atoms/select/types.ts)
  - required: boolean; Native-equivalent required selection for form participation. (components[] · packages/ui/src/atoms/select/types.ts)
  - size: enum (md, sm); Trigger height: md 44px or sm 36px. Content sizing is unchanged. (components[] · packages/ui/src/atoms/select/types.ts)
  - value: string; Controlled selected value; omitted for uncontrolled use. (components[] · packages/ui/src/atoms/select/types.ts)
### Slider
catalog[] · docs/catalog.json · @egdev/ui · atom · Slider
- Slider (components[] · packages/ui/src/atoms/slider/types.ts): Single-value horizontal range control over Radix Slider: well track, brand range, raised thumb.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - sliderThumbVariants base: rounded-full → --radius-full
    - sliderThumbVariants base: shadow-[var(--shadow-elev-1)] → --shadow-elev-1
    - sliderThumbVariants base: focus-visible:shadow-[var(--shadow-focus)] → --shadow-focus
    - sliderThumbVariants base: forced-colors:focus-visible:outline-solid →
    - sliderThumbVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - sliderThumbVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - sliderThumbVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - sliderTrackVariants base: rounded-full → --radius-full
    - sliderTrackVariants base: shadow-[var(--shadow-well)] → --shadow-well
  - defaultValue: number; Initial value when uncontrolled, clamped to [min, max]. Falls back to min when omitted. (components[] · packages/ui/src/atoms/slider/types.ts)
  - disabled: boolean; Blocks keyboard and pointer changes, removes the thumb from the Tab order and dims the slider. (components[] · packages/ui/src/atoms/slider/types.ts)
  - label: string; Accessible name of the thumb. When a Field renders a visible label it passes the same text. (components[] · packages/ui/src/atoms/slider/types.ts)
  - max: number; Upper bound. (components[] · packages/ui/src/atoms/slider/types.ts)
  - min: number; Lower bound. (components[] · packages/ui/src/atoms/slider/types.ts)
  - name: string; Form field name; inside a form a hidden input submits the current value. Nothing is submitted when omitted. (components[] · packages/ui/src/atoms/slider/types.ts)
  - onValueChange: ((value: number) => void); Called with the new value while the user changes it; never for incoming prop updates. (components[] · packages/ui/src/atoms/slider/types.ts)
  - onValueCommit: ((value: number) => void); Called with the final value when the user ends an interaction: pointer release or each keyboard step. (components[] · packages/ui/src/atoms/slider/types.ts)
  - step: number; Step between values; Page keys and Shift+arrows move ten steps. (components[] · packages/ui/src/atoms/slider/types.ts)
  - value: number; Controlled value, rendered clamped to [min, max]. When omitted the slider is uncontrolled. (components[] · packages/ui/src/atoms/slider/types.ts)
  - valueText: ((value: number) => string); Formats the current value as the thumb's aria-valuetext. When omitted, or when it returns an empty string, assistive technology announces the number. (components[] · packages/ui/src/atoms/slider/types.ts)
### Spinner
catalog[] · docs/catalog.json · @egdev/ui · atom · —
- Spinner (components[] · packages/ui/src/atoms/spinner/types.ts): Indeterminate activity indicator: a rotating open arc with an optional status label.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
  - label: string; Non-empty status text read by assistive technology; makes the root a polite status region. When omitted, empty or whitespace-only, the spinner is decorative and hidden from assistive technology, for hosts that own their busy state (for example a loading Button). (components[] · packages/ui/src/atoms/spinner/types.ts)
  - size: enum (lg, md, sm); Icon-scale square: sm 12.8px (size-4), md 16px (--icon-size), lg 22.4px (size-7). (components[] · packages/ui/src/atoms/spinner/types.ts)
### Stat
catalog[] · docs/catalog.json · @egdev/ui · atom · —
- Stat (components[] · packages/ui/src/atoms/stat/types.ts): One live figure with its visible label and optional context line, named as a group.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - statDeltaVariants base: font-sans → --font-sans
    - statDeltaVariants base: text-label-default → --text-label-default
    - statLabelVariants base: font-display → --font-display
    - statLabelVariants base: text-meta → --text-meta
    - statValueVariants base: font-display → --font-display
    - statValueVariants size=md: text-display-stat → --text-display-stat
    - statValueVariants size=sm: text-display-stat-sm → --text-display-stat-sm
    - statVariants base: rounded-lg → --radius-lg
    - statVariants base: shadow-[var(--shadow-edge),var(--shadow-elev-1)] → --shadow-edge, --shadow-elev-1
    - statVariants base: data-[state=highlighted]:shadow-[var(--shadow-edge),var(--shadow-glow-base)] → --shadow-edge, --shadow-glow-base
    - statVariants size=md: gap-1.5 → --spacing
    - statVariants size=md: px-4 → --spacing-4
    - statVariants size=md: py-3 → --spacing-3
    - statVariants size=sm: gap-1 → --spacing-1
    - statVariants size=sm: px-3 → --spacing-3
    - statVariants size=sm: py-2.5 → --spacing
  - delta: string; Short context under the figure, such as the latest change or why there is no data. When omitted, no delta element is rendered. (components[] · packages/ui/src/atoms/stat/types.ts)
  - highlighted: boolean; Brief emphasis after a change: brand border and glow. The consumer starts and ends it and keeps one highlighted Stat at a time; the component never starts timers. (components[] · packages/ui/src/atoms/stat/types.ts)
  - label: string; Visible label of what is counted; it is also the accessible name of the group. (components[] · packages/ui/src/atoms/stat/types.ts)
  - size: enum (md, sm); Figure scale: `md` 36px, `sm` 28px with tighter padding and gap. (components[] · packages/ui/src/atoms/stat/types.ts)
  - unavailableText: string; Accessible replacement for the em dash, used only when `value` is `null`. (components[] · packages/ui/src/atoms/stat/types.ts)
  - value: string \| number \| null; The figure. Numbers render as `String(value)` and strings render as given, so the consumer owns locale formatting. `null` means no data: a muted em dash hidden from assistive technology plus the readable `unavailableText`; it never renders 0. (components[] · packages/ui/src/atoms/stat/types.ts)
### StatusDot
catalog[] · docs/catalog.json · @egdev/ui · atom · —
- StatusDot (components[] · packages/ui/src/atoms/status-dot/types.ts): Decorative dot that reinforces a module/service condition or a live signal beside its text.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - statusDotVariants base: rounded-full → --radius-full
    - statusDotVariants state=live: shadow-glow-hot → --shadow-glow-hot
    - statusDotVariants state=standby: shadow-glow-hot → --shadow-glow-hot
  - pulse: boolean; Animates the live/standby pulse. It has no effect on status states, and reduced-motion preferences always render the dot static. (components[] · packages/ui/src/atoms/status-dot/types.ts)
  - state: enum (error, idle, live, running, standby, stopped, warning); Condition the dot represents, selected by the consumer. Status states (running, idle, warning, error, stopped) are 8px ringed dots; signal states (live, standby) are 10px glowing dots. (components[] · packages/ui/src/atoms/status-dot/types.ts)
### StepMeter
catalog[] · docs/catalog.json · @egdev/ui · atom · —
- StepMeter (components[] · packages/ui/src/atoms/step-meter/types.ts): Passive named image of a coarse stepped level; the consumer owns the level and its wording.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - stepMeterVariants base: gap-1 → --spacing-1
  - label: string; Accessible name of the image, never rendered visibly. State the level in words (for example "High progress") so it stands alone when a screen reader reaches it. The wording and language are the consumer's: there is no built-in text and no default. A blank or non-string label warns in development and renders nothing. (components[] · packages/ui/src/atoms/step-meter/types.ts)
  - steps: number; Total number of steps, an integer from 1 to 10. Anything else (non-integer, below 1, above 10, non-finite or non-numeric) falls back to 4 without a warning. (components[] · packages/ui/src/atoms/step-meter/types.ts)
  - value: number; Number of filled steps, counted from the inline start. A finite number is floored to an integer and clamped to 0 through steps, so the level is never overstated. NaN, an infinite or a non-numeric value warns in development and renders nothing. (components[] · packages/ui/src/atoms/step-meter/types.ts)
### Switch
catalog[] · docs/catalog.json · @egdev/ui · atom · Switch
- Switch (components[] · packages/ui/src/atoms/switch/types.ts): On/off setting with immediate effect over Radix Switch; the ref targets the root button.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - switchThumbVariants base: rounded-full → --radius-full
    - switchVariants base: p-0 → --spacing-0
    - switchVariants base: rounded-full → --radius-full
    - switchVariants base: shadow-[var(--shadow-well)] → --shadow-well
    - switchVariants base: data-[state=checked]:shadow-[var(--shadow-state-selected)] → --shadow-state-selected
    - switchVariants base: focus-visible:shadow-[var(--shadow-focus)] → --shadow-focus
    - switchVariants base: data-[state=checked]:focus-visible:shadow-[var(--shadow-focus)] → --shadow-focus
    - switchVariants base: forced-colors:focus-visible:outline-solid →
    - switchVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - switchVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - switchVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
  - checked: boolean; Controlled on/off state. When omitted the switch is uncontrolled and starts from defaultChecked. (components[] · packages/ui/src/atoms/switch/types.ts)
  - defaultChecked: boolean; Initial on/off state when uncontrolled. (components[] · packages/ui/src/atoms/switch/types.ts)
  - disabled: boolean; Removes the switch from the Tab order and blocks toggling; dims it to 45% opacity. (components[] · packages/ui/src/atoms/switch/types.ts)
  - name: string; Form field name submitted with the value while the switch is on. No field is submitted when omitted. (components[] · packages/ui/src/atoms/switch/types.ts)
  - onCheckedChange: ((checked: boolean) => void); Called with the next state when the user toggles the switch; apply the immediate effect here. (components[] · packages/ui/src/atoms/switch/types.ts)
  - required: boolean; Marks the switch as required for form validation. (components[] · packages/ui/src/atoms/switch/types.ts)
  - size: enum (lg, md, sm); Track and thumb size preset. Invalid values use md. The host owns the 44px touch target at every size. (components[] · packages/ui/src/atoms/switch/types.ts)
  - value: string; Value submitted with the form while the switch is on. (components[] · packages/ui/src/atoms/switch/types.ts)
### Textarea
catalog[] · docs/catalog.json · @egdev/ui · atom · —
- Textarea (components[] · packages/ui/src/atoms/textarea/types.ts): Bare multi-line plain-text control; the ref targets the native textarea.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - textareaVariants base: rounded-md → --radius-md
    - textareaVariants base: forced-colors:focus-visible:outline-solid →
    - textareaVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - textareaVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - textareaVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - textareaVariants variant=default: px-3 → --spacing-3
    - textareaVariants variant=default: py-2 → --spacing-2
    - textareaVariants variant=default: shadow-[var(--shadow-well)] → --shadow-well
    - textareaVariants variant=default: focus-visible:shadow-[var(--shadow-well),var(--shadow-focus)] → --shadow-well, --shadow-focus
    - textareaVariants variant=default: font-sans → --font-sans
    - textareaVariants variant=default: text-body-default → --text-body-default
    - textareaVariants variant=code: px-3 → --spacing-3
    - textareaVariants variant=code: py-2 → --spacing-2
    - textareaVariants variant=code: shadow-[var(--shadow-well)] → --shadow-well
    - textareaVariants variant=code: focus-visible:shadow-[var(--shadow-well),var(--shadow-focus)] → --shadow-well, --shadow-focus
    - textareaVariants variant=code: font-mono → --font-mono
    - textareaVariants variant=code: text-code → --text-code
    - textareaVariants variant=prose: p-5 → --spacing-5
    - textareaVariants variant=prose: font-sans → --font-sans
    - textareaVariants variant=prose: text-body-default → --text-body-default
    - textareaVariants variant=prose: shadow-[var(--shadow-edge),var(--shadow-elev-1)] → --shadow-edge, --shadow-elev-1
    - textareaVariants variant=prose: focus-visible:shadow-[var(--shadow-edge),var(--shadow-elev-1),var(--shadow-glow-base),var(--shadow-focus)] → --shadow-edge, --shadow-elev-1, --shadow-glow-base, --shadow-focus
  - variant: enum (code, default, prose); Visual treatment: `default` well for general text, `code` mono well for CSS, URLs and commands, `prose` raised sheet for long-form drafts. (components[] · packages/ui/src/atoms/textarea/types.ts)
### Toggle
catalog[] · docs/catalog.json · @egdev/ui · atom · Toggle + AccessibleIcon
- Toggle (components[] · packages/ui/src/atoms/toggle/types.ts): A Radix pressed button with visible text or a separately named decorative icon.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - toggleVariants base: py-0 → --spacing-0
    - toggleVariants base: rounded-md → --radius-md
    - toggleVariants base: [box-shadow:none] → unresolved
    - toggleVariants base: font-sans → --font-sans
    - toggleVariants base: text-label-default → --text-label-default
    - toggleVariants base: text-center → unresolved
    - toggleVariants base: gap-2 → --spacing-2
    - toggleVariants base: data-[state=on]:[box-shadow:var(--shadow-edge-strong),var(--shadow-elev-1)] → --shadow-edge-strong, --shadow-elev-1
    - toggleVariants base: focus-visible:[box-shadow:var(--shadow-focus)] → --shadow-focus
    - toggleVariants base: data-[state=on]:focus-visible:[box-shadow:var(--shadow-focus)] → --shadow-focus
    - toggleVariants base: forced-colors:focus-visible:outline-solid →
    - toggleVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - toggleVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - toggleVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - toggleVariants size=sm: px-2 → --spacing-2
    - toggleVariants size=md: px-3 → --spacing-3
    - toggleVariants size=lg: px-3 → --spacing-3
    - toggleVariants iconOnly=true: p-0 → --spacing-0
  - children: ReactNode; Visible short text naming the condition; keep the name constant while toggling. No visible text in the icon-only form. (components[] · packages/ui/src/atoms/toggle/types.ts)
  - defaultPressed: boolean; Initial pressed state when uncontrolled. (components[] · packages/ui/src/atoms/toggle/types.ts)
  - icon: ReactElement<unknown, string \| JSXElementConstructor<any>>; Optional leading decorative glyph; omitted when absent. Required decorative glyph in the icon-only form, named separately by label. (components[] · packages/ui/src/atoms/toggle/types.ts)
  - label: string; Not used with visible text; the text supplies the accessible name. Required non-empty accessible name describing the condition, not its next action. (components[] · packages/ui/src/atoms/toggle/types.ts)
  - onPressedChange: ((pressed: boolean) => void); Called with the next boolean after user activation. (components[] · packages/ui/src/atoms/toggle/types.ts)
  - pressed: boolean; Controlled pressed state; uncontrolled when absent. Incoming updates emit no event. (components[] · packages/ui/src/atoms/toggle/types.ts)
  - size: enum (lg, md, sm); Control height: sm 32px, md 40px, lg 48px. Icon-only controls are square. (components[] · packages/ui/src/atoms/toggle/types.ts)
### Tooltip
catalog[] · docs/catalog.json · @egdev/ui · atom · Tooltip
- Tooltip (components[] · packages/ui/src/atoms/tooltip/types.ts): Supplementary hover/focus text for one trigger, with its own provider and a portaled overlay bubble.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - tooltipVariants base: px-2 → --spacing-2
    - tooltipVariants base: py-1 → --spacing-1
    - tooltipVariants base: rounded-sm → --radius-sm
    - tooltipVariants base: shadow-[var(--shadow-edge-strong),var(--shadow-elev-3)] → --shadow-edge-strong, --shadow-elev-3
    - tooltipVariants base: text-label-default → --text-label-default
    - tooltipVariants base: font-sans → --font-sans
  - children: ReactElement<unknown, string \| JSXElementConstructor<any>>; Exactly one focusable trigger element, rendered as the Radix trigger through `asChild`. It must forward refs, spread props and keep its own accessible name. (components[] · packages/ui/src/atoms/tooltip/types.ts)
  - className: string; Layout-safe classes merged last onto the bubble, for example `text-center` for multi-line text. Appearance overrides are unsupported. (components[] · packages/ui/src/atoms/tooltip/types.ts)
  - content: string; Supplementary plain text shown in the bubble and announced as the trigger's description. Not interactive, not rich content and never the trigger's accessible name. (components[] · packages/ui/src/atoms/tooltip/types.ts)
  - side: enum (bottom, left, right, top); Preferred side of the trigger; Radix flips to the opposite side when there is no room. (components[] · packages/ui/src/atoms/tooltip/types.ts)
### AspectRatio
catalog[] · docs/catalog.json · @egdev/ui · primitive · AspectRatio
- AspectRatio (components[] · packages/ui/src/primitives/aspect-ratio/types.ts): Reserves responsive proportions without adding paint, clipping or media semantics.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
  - ratio: number; Width divided by height. Non-positive, non-finite or unrepresentable reciprocal percentages fall back to a square. The parent owns width. (components[] · packages/ui/src/primitives/aspect-ratio/types.ts)
### Divider
catalog[] · docs/catalog.json · @egdev/ui · primitive · Separator
- Divider (components[] · packages/ui/src/primitives/divider/types.ts): A passive brand rule with explicit decorative or semantic separation.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - dividerVariants base: p-0 → --spacing-0
  - decorative: boolean; Whether the rule is decoration rather than a meaningful content boundary. Changes semantics only, never paint. Set false for a semantic separator. (components[] · packages/ui/src/primitives/divider/types.ts)
  - orientation: enum (horizontal, vertical); Rule axis, shared with Radix semantic orientation. Horizontal fades physically left to right, including in RTL. Parent layout supplies the available horizontal length. (components[] · packages/ui/src/primitives/divider/types.ts)
### Grid / GridItem
catalog[] · docs/catalog.json · @egdev/ui · primitive · Slot
- Grid (components[] · packages/ui/src/primitives/grid/types.ts): Equal-width column grid with token gaps, an opt-in one-column collapse and no paint.
  - GridItem: Places one child of a Grid by column span and row span, with a zero minimum width so long content cannot widen its track. A passive layout with no public ref; an asChild child keeps its own ref through Slot. (components[].parts · packages/ui/src/primitives/grid/Grid.tsx)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - gridVariants gap=0: gap-0 → --spacing-0
    - gridVariants gap=1: gap-1 → --spacing-1
    - gridVariants gap=2: gap-2 → --spacing-2
    - gridVariants gap=3: gap-3 → --spacing-3
    - gridVariants gap=4: gap-4 → --spacing-4
    - gridVariants gap=5: gap-5 → --spacing-5
    - gridVariants gap=6: gap-6 → --spacing-6
    - gridVariants gap=7: gap-7 → --spacing-7
    - gridVariants gap=8: gap-8 → --spacing-8
    - gridVariants gap=10: gap-10 → --spacing-10
    - gridVariants gap=12: gap-12 → --spacing-12
    - gridVariants gap=14: gap-14 → --spacing-14
    - gridVariants gap=16: gap-16 → --spacing-16
    - gridVariants gap=20: gap-20 → --spacing-20
    - gridVariants gap=24: gap-24 → --spacing-24
  - alignItems: enum (baseline, center, end, start, stretch); Cross-axis alignment of each item inside its grid area. (components[] · packages/ui/src/primitives/grid/types.ts)
  - asChild: boolean; Merge the grid onto its single child element through Slot instead of rendering a div. (components[] · packages/ui/src/primitives/grid/types.ts)
  - collapseBelow: enum (860, 1080); Viewport width in CSS pixels at and below which, inclusive, the grid becomes one column and each direct child's column and row placement resets to automatic. Above it nothing changes. When omitted the grid never collapses. The threshold follows the viewport, not the width of the grid. (components[] · packages/ui/src/primitives/grid/types.ts)
  - columnCount: enum (1, 2, 3, 4, 12); Number of equal-width columns, drawn as `repeat(N, minmax(0, 1fr))`: a track may shrink below the minimum width of its content. (components[] · packages/ui/src/primitives/grid/types.ts)
  - gap: enum (0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 14, 16, 20, 24); Token-key gap between rows and between columns. (components[] · packages/ui/src/primitives/grid/types.ts)
- GridItem (components[] · packages/ui/src/primitives/grid/types.ts): Places one child of a Grid by column span and row span, with a zero minimum width so long content cannot widen its track.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
  - asChild: boolean; Merge the placement onto its single child element through Slot instead of rendering a div. (components[] · packages/ui/src/primitives/grid/types.ts)
  - rowSpan: enum (1, 2, 3, 4); Number of rows the item spans in the automatic flow. When omitted the item takes one row. (components[] · packages/ui/src/primitives/grid/types.ts)
  - span: enum (1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12); Number of columns the item spans. Keep it at or below the grid's `columnCount`: a larger span adds implicit columns. When omitted the item takes one column. (components[] · packages/ui/src/primitives/grid/types.ts)
### Label
catalog[] · docs/catalog.json · @egdev/ui · primitive · Label
- Label (components[] · packages/ui/src/primitives/label/types.ts): Native label with token-backed typography for field and choice pairings.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - labelVariants base: font-sans → --font-sans
    - labelVariants base: text-label-default → --text-label-default
    - labelVariants variant=choice: font-[var(--text-body-default--font-weight)] → --text-body-default--font-weight
  - children: ReactNode; Required visible label text. (components[] · packages/ui/src/primitives/label/types.ts)
  - variant: enum (choice, field); Visual treatment: field pairs with form controls, choice precedes checkbox-like controls. (components[] · packages/ui/src/primitives/label/types.ts)
### Portal
catalog[] · docs/catalog.json · @egdev/ui · primitive · Portal
- Portal (components[] · packages/ui/src/primitives/portal/types.ts): Renders an unstyled div outside the DOM tree without changing React context or events.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
  - children: ReactNode; Layered content to render out of tree. The property is required, but ReactNode may be empty. (components[] · packages/ui/src/primitives/portal/types.ts)
  - container: Element \| DocumentFragment \| null; Ready client-side mount node. Absent or null uses document.body after mounting. To wait for a node, render Portal conditionally; null does not defer mounting. Do not supply a DOM container during server rendering. (components[] · packages/ui/src/primitives/portal/types.ts)
### Pressable
catalog[] · docs/catalog.json · @egdev/ui · primitive · native button / Slot
- Pressable (components[] · packages/ui/src/primitives/pressable/types.ts): Content-sized native action or slotted host with a required name and no surface paint.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - pressableVariants base: p-0 → --spacing-0
    - pressableVariants base: shadow-none → unresolved
    - pressableVariants base: text-inherit → unresolved
    - pressableVariants base: focus-visible:[box-shadow:var(--shadow-focus)] → --shadow-focus
    - pressableVariants base: forced-colors:focus-visible:outline-solid →
    - pressableVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - pressableVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - pressableVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - pressableVariants radius=md: rounded-md → --radius-md
    - pressableVariants radius=full: rounded-full → --radius-full
  - asChild: boolean; Merge onto one compatible host through Radix Slot instead of rendering a native button. (components[] · packages/ui/src/primitives/pressable/types.ts)
  - children: ReactNode \| ReactElement<unknown, string \| JSXElementConstructor<any>>; Phrasing content without nested controls or tab stops; sizes the button. One keyboard-operable host, such as a button or link, that spreads props and forwards its ref. (components[] · packages/ui/src/primitives/pressable/types.ts)
  - label: string; Meaningful, non-blank accessible name. A non-blank native aria-label overrides it; aria-labelledby keeps its standard precedence. (components[] · packages/ui/src/primitives/pressable/types.ts)
  - radius: enum (full, md); Corner radius only. Full gives a circle around square content and a pill otherwise. (components[] · packages/ui/src/primitives/pressable/types.ts)
### Prose
catalog[] · docs/catalog.json · @egdev/ui · primitive · —
- Prose (components[] · packages/ui/src/primitives/prose/types.ts): Passive reading column for converted, sanitized long-form content: one div that gives bare semantic children a token-backed presentation with a built-in reading measure.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - proseVariants base: font-sans → --font-sans
    - proseVariants base: text-pretty → unresolved
    - proseVariants base: [&_h2]:font-display → --font-display
    - proseVariants base: [&_h2]:text-balance → unresolved
    - proseVariants base: [&_h2]:text-heading-section → --text-heading-section
    - proseVariants base: [&_h3]:font-sans → --font-sans
    - proseVariants base: [&_h3]:text-balance → unresolved
    - proseVariants base: [&_h3]:text-heading-small → --text-heading-small
    - proseVariants base: [&_h4]:font-sans → --font-sans
    - proseVariants base: [&_h4]:text-balance → unresolved
    - proseVariants base: [&_h4]:text-body-large → --text-body-large
    - proseVariants base: [&_h4]:[font-weight:var(--text-heading-small--font-weight)] → --text-heading-small--font-weight
    - proseVariants base: [&_a:focus-visible]:rounded-sm → --radius-sm
    - proseVariants base: [&_a:focus-visible]:[box-shadow:var(--shadow-focus)] → --shadow-focus
    - proseVariants base: [&_strong]:[font-weight:var(--text-heading-small--font-weight)] → --text-heading-small--font-weight
    - proseVariants base: [&_ul]:ps-7 → --spacing-7
    - proseVariants base: [&_ol]:ps-7 → --spacing-7
    - proseVariants base: [&_blockquote]:ps-4.5 → --spacing
    - proseVariants base: [&_code]:font-mono → --font-mono
    - proseVariants base: [&_code]:text-code → --text-code
    - proseVariants base: [&_pre]:rounded-md → --radius-md
    - proseVariants base: [&_pre]:p-4 → --spacing-4
    - proseVariants base: [&_pre]:shadow-[var(--shadow-well)] → --shadow-well
    - proseVariants base: [&_pre]:font-mono → --font-mono
    - proseVariants base: [&_pre]:text-code → --text-code
    - proseVariants base: [&_pre:focus-visible]:[box-shadow:var(--shadow-focus)] → --shadow-focus
    - proseVariants base: [&_img]:rounded-md → --radius-md
    - proseVariants base: [&_figcaption]:text-body-default → --text-body-default
    - proseVariants base: [&_th]:px-4 → --spacing-4
    - proseVariants base: [&_th]:py-2.5 → --spacing
    - proseVariants base: [&_th]:text-start → unresolved
    - proseVariants base: [&_th]:font-display → --font-display
    - proseVariants base: [&_th]:text-label-eyebrow → --text-label-eyebrow
    - proseVariants base: [&_td]:px-4 → --spacing-4
    - proseVariants base: [&_td]:py-3 → --spacing-3
    - proseVariants base: [&_td]:text-start → unresolved
    - proseVariants base: [&_td]:text-body-default → --text-body-default
    - proseVariants size=sm: text-body-default → --text-body-default
    - proseVariants size=md: text-body-large → --text-body-large
  - children: ReactNode; Converted and sanitized flow content as React nodes. Write links as bare `a` elements, which Prose styles at the body size; do not render `Link` inside it, because its label step is smaller. (components[] · packages/ui/src/primitives/prose/types.ts)
  - size: enum (md, sm); Root body step and unit of the ch measure: md is the 16px reading size, sm the compact 12.8px step. (components[] · packages/ui/src/primitives/prose/types.ts)
  - tone: enum (canvas, raised); Surface family hosting the prose: canvas for surface-0 and the grafito register, raised for surface-1 to surface-3 hosts. It only selects the brand colour of inline code and never paints a background. (components[] · packages/ui/src/primitives/prose/types.ts)
### Skeleton
catalog[] · docs/catalog.json · @egdev/ui · primitive · —
- Skeleton (components[] · packages/ui/src/primitives/skeleton/types.ts): Renders only an empty decorative placeholder; unsupported decorative overrides are dropped.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - skeletonVariants base: p-0 → --spacing-0
    - skeletonVariants variant=line: rounded-sm → --radius-sm
    - skeletonVariants variant=block: rounded-md → --radius-md
    - skeletonVariants variant=circle: rounded-full → --radius-full
  - pulse: boolean; Plays a decorative opacity pulse while the placeholder is shown. Reduced-motion preferences always render it static. (components[] · packages/ui/src/primitives/skeleton/types.ts)
  - size: enum (lg, md, sm); Token-backed, variant-specific dimensions. Numeric sizes are not supported. (components[] · packages/ui/src/primitives/skeleton/types.ts)
  - variant: enum (block, circle, line); Presentation silhouette, not a loading state or semantic role. (components[] · packages/ui/src/primitives/skeleton/types.ts)
### Slot
catalog[] · docs/catalog.json · @egdev/ui · primitive · Slot
- Slot (components[] · packages/ui/src/index.ts)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - surfaceVariants({ tone: 'surface-1', elevation: 0, radius: 'md', padding: 'none' }) · packages/ui/src/atoms/app-icon/useAppIcon.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'xl' }) · packages/ui/src/atoms/embed/useEmbed.ts; see Surface anatomy
    - surfaceVariants({         tone: frame === 'framed' ? 'surface-0' : 'surface-1',         elevation: frame === 'framed' ? 2 : 1,         padding: 'none',         radius: 'xl'       }) · packages/ui/src/atoms/photo-frame/usePhotoFrame.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'md' }) · packages/ui/src/atoms/photo-frame/usePhotoFrame.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/atoms/search-trigger/useSearchTrigger.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'md', radius: 'xl' }) · packages/ui/src/molecules/article-feature/useArticleFeature.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'none' }) · packages/ui/src/molecules/article-feature/useArticleFeature.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/community-card/useCommunityCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/community-card/useCommunityCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'full' }) · packages/ui/src/molecules/menu/types.ts; see Surface anatomy
    - surfaceVariants({ tone: 'overlay', padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/menu/useMenu.ts; see Surface anatomy
    - surfaceVariants({             tone: effectiveTone === 'overlay' ? 'surface-1' : 'surface-0',             elevation: 0,             padding: 'none',             radius: 'none'           }) · packages/ui/src/molecules/module-card/useModuleCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'overlay', padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/module-card/useModuleCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/module-card/useModuleCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/module-card/useModuleCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-3', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/module-card/useModuleCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'md' }) · packages/ui/src/molecules/nav-list/useNavList.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/notice/types.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-0', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/now-card/useNowCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/now-card/useNowCard.ts; see Surface anatomy
    - surfaceVariants({ tone: bandTone, elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/panel/usePanel.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'md', radius: 'xl' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'sm', radius: 'md' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/section-panel/useSectionPanel.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/section-panel/useSectionPanel.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/select-tile/useSelectTile.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/molecules/select-tile/useSelectTile.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/table/useTable.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'none' }) · packages/ui/src/molecules/table/useTable.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/molecules/tabs/useTabs.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/terminal-card/useTerminalCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/terminal-card/useTerminalCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'full' }) · packages/ui/src/molecules/timeline/useTimeline.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'sm', radius: 'xl' }) · packages/ui/src/molecules/tip-card/useTipCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/tip-card/useTipCard.ts; see Surface anatomy
    - surfaceVariants({ padding: 'none' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ padding: 'none' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'full' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'md' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'lg' }) · packages/ui/src/organisms/preview-frame/usePreviewFrame.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-0', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/sidebar/useSidebar.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/sidebar/useSidebar.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/tab-bar/useTabBar.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/top-bar/useTopBar.ts; see Surface anatomy
    - surfaceVariants({ tone, elevation: raised ? (elevation ?? 1) : null, padding, radius }) · packages/ui/src/primitives/surface/useSurface.ts; see Surface anatomy
### Stack / Cluster
catalog[] · docs/catalog.json · @egdev/ui · primitive · Slot
- Cluster (components[] · packages/ui/src/primitives/stack/types.ts): Horizontal wrapping flex row with token gaps and no paint.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
  - alignItems: enum (baseline, center, end, start, stretch); Cross-axis alignment within each wrapping row. (components[] · packages/ui/src/primitives/stack/types.ts)
  - asChild: boolean; Merge the layout onto one child element through Slot instead of rendering a div. (components[] · packages/ui/src/primitives/stack/types.ts)
  - gap: enum (0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 14, 16, 20, 24); Token-key gap between children on both axes. (components[] · packages/ui/src/primitives/stack/types.ts)
  - justifyContent: enum (between, center, end, start); Main-axis distribution when free space is available. (components[] · packages/ui/src/primitives/stack/types.ts)
- Stack (components[] · packages/ui/src/primitives/stack/types.ts): Vertical flex flow with token gaps, no wrapping and no paint.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
  - alignItems: enum (baseline, center, end, start, stretch); Cross-axis alignment across the vertical stack. (components[] · packages/ui/src/primitives/stack/types.ts)
  - asChild: boolean; Merge the layout onto one child element through Slot instead of rendering a div. (components[] · packages/ui/src/primitives/stack/types.ts)
  - gap: enum (0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 14, 16, 20, 24); Token-key gap between children on both axes. (components[] · packages/ui/src/primitives/stack/types.ts)
  - justifyContent: enum (between, center, end, start); Main-axis distribution when free space is available. (components[] · packages/ui/src/primitives/stack/types.ts)
### Surface
catalog[] · docs/catalog.json · @egdev/ui · primitive · Slot
- Surface (components[] · packages/ui/src/primitives/surface/types.ts): Static Material v2 box with tonal level, light edge, two-layer shadow and hairline border.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - surfaceVariants tone=surface-1: `bg-surface-1 ${sheen}` → unresolved
    - surfaceVariants tone=surface-2: `bg-surface-2 ${sheen}` → unresolved
    - surfaceVariants tone=surface-3: `bg-surface-3 ${sheen}` → unresolved
    - surfaceVariants tone=well: shadow-[var(--shadow-well)] → --shadow-well
    - surfaceVariants tone=overlay: shadow-[var(--shadow-edge-strong),var(--shadow-elev-3)] → --shadow-edge-strong, --shadow-elev-3
    - surfaceVariants padding=none: p-0 → --spacing-0
    - surfaceVariants padding=sm: p-3 → --spacing-3
    - surfaceVariants padding=md: p-6 → --spacing-6
    - surfaceVariants padding=lg: p-8 → --spacing-8
    - surfaceVariants radius=none: rounded-none → --radius-none
    - surfaceVariants radius=md: rounded-md → --radius-md
    - surfaceVariants radius=lg: rounded-lg → --radius-lg
    - surfaceVariants radius=xl: rounded-xl → --radius-xl
    - surfaceVariants radius=full: rounded-full → --radius-full
    - surfaceVariants {"tone":"raisedTones","elevation":"0"}: shadow-edge → --shadow-edge
    - surfaceVariants {"tone":"raisedTones","elevation":"1"}: shadow-[var(--shadow-edge),var(--shadow-elev-1)] → --shadow-edge, --shadow-elev-1
    - surfaceVariants {"tone":"raisedTones","elevation":"2"}: shadow-[var(--shadow-edge-strong),var(--shadow-elev-2)] → --shadow-edge-strong, --shadow-elev-2
    - surfaceVariants {"tone":"raisedTones","elevation":"3"}: shadow-[var(--shadow-edge-strong),var(--shadow-elev-3)] → --shadow-edge-strong, --shadow-elev-3
    - surfaceVariants({ tone, elevation: raised ? (elevation ?? 1) : null, padding, radius }) · packages/ui/src/primitives/surface/useSurface.ts; see Surface anatomy
  - asChild: boolean; Merge the material onto one HTMLElement-backed child through Slot instead of a div. (components[] · packages/ui/src/primitives/surface/types.ts)
  - elevation: enum (0, 1, 2, 3); Light edge and two-layer shadow of a raised tone; well and overlay reject it. (components[] · packages/ui/src/primitives/surface/types.ts)
  - padding: enum (lg, md, none, sm); Inner spacing between the edge and the content. (components[] · packages/ui/src/primitives/surface/types.ts)
  - radius: enum (full, lg, md, none, xl); Corner radius; none serves bands stacked inside a panel. (components[] · packages/ui/src/primitives/surface/types.ts)
  - tone: enum (overlay, surface-0, surface-1, surface-2, surface-3, well); Material level. Raised tones accept an elevation; well is recessed and overlay floats. (components[] · packages/ui/src/primitives/surface/types.ts)
### Text / Heading
catalog[] · docs/catalog.json · @egdev/ui · primitive · Slot
- Heading (components[] · packages/ui/src/primitives/text/types.ts): Native h1–h6 display heading whose level is independent of its visual recipe, with an optional trailing accent.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - headingVariants base: font-display → --font-display
    - headingVariants variant=section: text-title-section → --text-title-section
    - headingVariants variant=hero: text-title-hero → --text-title-hero
    - headingVariants variant=show: text-title-show → --text-title-show
    - headingVariants variant=display: text-title-display → --text-title-display
    - headingVariants variant=inverse: text-title-display → --text-title-display
    - headingVariants variant=compact: text-heading-small → --text-heading-small
  - accent: string; One optional trailing highlighted run of the phrase. Empty or whitespace-only text renders no accent; non-empty text is preserved exactly. No separator is inserted: supply whitespace in children. Compact headings use their children rather than a trailing accent. (components[] · packages/ui/src/primitives/text/types.ts)
  - accentBreak: boolean; Whether the accent starts on its own line (block) or continues inline. No effect without an accent. Accent layout is unavailable on compact headings. (components[] · packages/ui/src/primitives/text/types.ts)
  - children: ReactNode; Heading text; its full visible copy, including the accent, is the accessible name. (components[] · packages/ui/src/primitives/text/types.ts)
  - foreground: enum (danger, default, inherit, muted, on-flood, secondary, warning); Semantic foreground is available only on the compact recipe. Semantic foreground for compact headings. Inherit follows the host. Explicit default, secondary, muted, warning and danger are for solid surface-0…3; on flood use inherit or on-flood, and on deep use inherit or default. Check actual pixels on translucent hosts. Supply meaningful words and a non-color cue for status colors. (components[] · packages/ui/src/primitives/text/types.ts)
  - level: enum (1, 2, 3, 4, 5, 6); Native heading rank for the document outline; does not change the typography. (components[] · packages/ui/src/primitives/text/types.ts)
  - tone: enum (canvas, raised); Accent Material context: canvas (surface-0) neon or raised brand on surface-1…3 and overlays. Consumers choose it; the host background is never inspected. The canvas hero accent glows. Not available on inverse: root and accent always use the on-flood foreground. Accent Material context is unavailable on compact headings. (components[] · packages/ui/src/primitives/text/types.ts)
  - variant: enum (compact, display, hero, inverse, section, show); Named visual recipe, independent of the heading level. Compact uppercase display-family heading, independent of native rank. (components[] · packages/ui/src/primitives/text/types.ts)
- Text (components[] · packages/ui/src/primitives/text/types.ts): Non-heading body copy, display copy or a diamond-prefixed eyebrow.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - textBodyVariants base: font-sans → --font-sans
    - textBodyVariants base: [&_strong]:[font-weight:var(--text-heading-small--font-weight)] → --text-heading-small--font-weight
    - textBodyVariants variant=body: text-body-default → --text-body-default
    - textBodyVariants variant=body-large: text-body-large → --text-body-large
    - textBodyVariants variant=lede: text-body-muted → --text-body-muted
    - textVariants base: font-display → --font-display
  - accent: string; Not available on the eyebrow: it is one short phrase with a decorative diamond. One optional trailing highlighted run of the phrase. Empty or whitespace-only text renders no accent; non-empty text is preserved exactly. No separator is inserted: supply whitespace in children. Use semantic strong content instead of a trailing accent on body recipes. (components[] · packages/ui/src/primitives/text/types.ts)
  - accentBreak: boolean; Not available on the eyebrow. Whether the accent starts on its own line (block) or continues inline. No effect without an accent. Accent layout is unavailable on body recipes. (components[] · packages/ui/src/primitives/text/types.ts)
  - asChild: boolean; Render onto one non-heading child element through Slot instead of a paragraph. (components[] · packages/ui/src/primitives/text/types.ts)
  - children: ReactNode; Main copy. With asChild, exactly one prop-spreading non-heading element with normal children. (components[] · packages/ui/src/primitives/text/types.ts)
  - foreground: enum (danger, default, inherit, muted, on-flood, secondary, warning); Semantic foreground is only available on body recipes. Foreground for body copy. Inherit follows the host; use on-flood or inherit on flood, and provide meaningful words and a non-color cue for status colors. (components[] · packages/ui/src/primitives/text/types.ts)
  - tone: enum (canvas, flood, raised); Use flood on an explicit or default eyebrow over a solid flood host. Both the label and its decorative diamond use on-flood ink. Omit tone to keep the secondary label and neon diamond. For these title recipes, the accent defaults to canvas (surface-0) neon, or use raised brand on surface-1…3 and overlays. The host background is never inspected. The canvas hero accent glows. Not available on inverse: root and accent always use the on-flood foreground. Accent Material context is unavailable on body recipes. (components[] · packages/ui/src/primitives/text/types.ts)
  - truncate: boolean; Visually elide overflowing copy to one line without removing its content. The host must bound the width, make every shrinking flex/grid ancestor and grid track shrinkable, and provide a visible keyboard- and touch-operable route to the complete text; title is supplementary only. A slotted child must be passive and block-compatible; it becomes block rather than inline. Do not place focusable descendants, hard breaks or nested block boxes in the clipping root. (components[] · packages/ui/src/primitives/text/types.ts)
  - variant: enum (body, body-large, display, eyebrow, hero, inverse, lede, section, show); Named visual recipe. Text excludes headings: use Heading for document hierarchy. Body or lede typography; use Heading for document hierarchy. (components[] · packages/ui/src/primitives/text/types.ts)
### VisuallyHidden
catalog[] · docs/catalog.json · @egdev/ui · primitive · VisuallyHidden
- VisuallyHidden (components[] · packages/ui/src/primitives/visually-hidden/types.ts): Hide content visually without removing it from the accessibility tree.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
  - asChild: boolean; Apply hiding geometry to one non-focusable HTML child instead of a span. A custom child must forward props and its ref to one HTML host. (components[] · packages/ui/src/primitives/visually-hidden/types.ts)
  - children: ReactNode; Content read by assistive technology. With asChild, supply one non-focusable HTML element or a component forwarding props/ref to that host; no SVG or Fragment. No focusable descendants, skip links, or automatic live announcements. (components[] · packages/ui/src/primitives/visually-hidden/types.ts)
### AlertDialogAction
- AlertDialogAction (components[] · packages/ui/src/molecules/alert-dialog/types.ts · @egdev/ui): Decision action.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
### AlertDialogCancel
- AlertDialogCancel (components[] · packages/ui/src/molecules/alert-dialog/types.ts · @egdev/ui): Least-destructive decision; receives initial focus.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
### AlertDialogContent
- AlertDialogContent (components[] · packages/ui/src/molecules/alert-dialog/types.ts · @egdev/ui): Labelled modal with required consequence and actions.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - alertDialogHeadVariants base: gap-[var(--space-2)] → --space-2
    - alertDialogHeadVariants base: px-[var(--space-6)] → --space-6
    - alertDialogHeadVariants base: pt-[var(--space-6)] → --space-6
    - alertDialogHeadVariants base: pb-[var(--space-4)] → --space-4
    - alertDialogIconVariants base: text-[var(--color-status-danger)] → --color-status-danger
    - alertDialogTitleRowVariants base: gap-[var(--space-3)] → --space-3
### AlertDialogTrigger
- AlertDialogTrigger (components[] · packages/ui/src/molecules/alert-dialog/types.ts · @egdev/ui): Optional disclosure control.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
### ArticleFeatureCover
- ArticleFeatureCover (components[] · packages/ui/src/molecules/article-feature/types.ts · @egdev/ui): Reserved 16:8 cover region: the recessed plate with the aria-hidden word and optional mark, or the supplied `PhotoFrame ratio="auto"` filling the reservation.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - articleFeatureBadgeVariants base: forced-colors:[:root[data-eg-register=pulso]_&]:text-[color:CanvasText] → unresolved
    - articleFeaturePlateVariants base: [:root[data-eg-register=pulso]_&]:shadow-none → unresolved
    - articleFeaturePlateVariants marked=true: gap-2 → --spacing-2
    - articleFeaturePlateVariants marked=true: px-4 → --spacing-4
    - articleFeatureWordVariants base: px-4 → --spacing-4
    - articleFeatureWordVariants base: text-title-display → --text-title-display
    - articleFeatureWordVariants marked=true: px-0 → --spacing-0
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'md', radius: 'xl' }) · packages/ui/src/molecules/article-feature/useArticleFeature.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'none' }) · packages/ui/src/molecules/article-feature/useArticleFeature.ts; see Surface anatomy
### BlogGridArchive
- BlogGridArchive (components[] · packages/ui/src/organisms/blog-grid/types.ts · @egdev/ui): Wrap the independent archive link.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
### BlogGridFeature
- BlogGridFeature (components[] · packages/ui/src/organisms/blog-grid/types.ts · @egdev/ui): Wrap one ArticleFeature whole-card link.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
### BlogGridRow
- BlogGridRow (components[] · packages/ui/src/organisms/blog-grid/types.ts · @egdev/ui): Wrap one editorial anchor in a native list item.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - blogGridRowVariants base: [:root[data-eg-register=pulso]_&>a[data-variant=editorial][data-state=default]]:shadow-none → unresolved
    - blogGridRowVariants base: [:root[data-eg-register=pulso]_&>a[data-variant=editorial][data-state=default]:focus-visible]:shadow-focus → --shadow-focus
    - blogGridRowVariants base: forced-colors:[:root[data-eg-register=pulso]_&>a[data-variant=editorial][data-state=default]]:text-[color:LinkText] → unresolved
    - blogGridRowVariants base: forced-colors:[:root[data-eg-register=pulso]_&>a[data-variant=editorial][data-state=default]:focus-visible]:shadow-none → unresolved
### BlogGridRows
- BlogGridRows (components[] · packages/ui/src/organisms/blog-grid/types.ts · @egdev/ui): Render a semantic list only when rows are present.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - blogGridRowsVariants base: gap-3 → --spacing-3
    - blogGridRowsVariants base: p-0 → --spacing-0
### CollapsibleContent
- CollapsibleContent (components[] · packages/ui/src/molecules/collapsible/types.ts · @egdev/ui): Native presence boundary with an optional retained, closed-hidden subtree.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - collapsibleContentVariants base: p-4 → --spacing-4
    - collapsibleContentVariants base: font-sans → --font-sans
    - collapsibleContentVariants base: text-body-default → --text-body-default
    - collapsibleContentVariants padding=sm: p-2 → --spacing-2
### CollapsibleHeader
- CollapsibleHeader (components[] · packages/ui/src/molecules/collapsible/types.ts · @egdev/ui): Optional row placing independently owned actions outside the Trigger.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - collapsibleActionsVariants base: gap-5 → --spacing-5
    - collapsibleHeaderVariants base: gap-3 → --spacing-3
### CollapsibleTrigger
- CollapsibleTrigger (components[] · packages/ui/src/molecules/collapsible/types.ts · @egdev/ui): Native button; the React 18-compatible bridge connects only this public part's ref.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - collapsibleTriggerVariants base: text-start → unresolved
    - collapsibleTriggerVariants base: data-[state=open]:rounded-b-none → --radius-none
### CommunityCardAction
- CommunityCardAction (components[] · packages/ui/src/molecules/community-card/types.ts · @egdev/ui): Bottom-edge zone for the card's single supplied action; the card itself stays passive.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/community-card/useCommunityCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/community-card/useCommunityCard.ts; see Surface anatomy
### CommunityCardMark
- CommunityCardMark (components[] · packages/ui/src/molecules/community-card/types.ts · @egdev/ui): Decorative consumer mark slot on the trailing edge of the header band's top row.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/community-card/useCommunityCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/community-card/useCommunityCard.ts; see Surface anatomy
### CommunityCardMarkImage
- CommunityCardMarkImage (components[] · packages/ui/src/molecules/community-card/types.ts · @egdev/ui): Fits a native image inside `CommunityCardMark` using `object-contain`, the existing token-backed height and width caps, and the space available in the row.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/community-card/useCommunityCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/community-card/useCommunityCard.ts; see Surface anatomy
### DialogClose
- DialogClose (components[] · packages/ui/src/molecules/dialog/types.ts · @egdev/ui): Explicit close action.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
### DialogContent
- DialogContent (components[] · packages/ui/src/molecules/dialog/types.ts · @egdev/ui): Modal panel with an owned title and optional description.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - dialogBodyVariants bodyPadding=default: p-[var(--space-6)] → --space-6
    - dialogBodyVariants bodyPadding=compact: p-[var(--space-3)] → --space-3
    - dialogDescriptionVariants base: text-body-default → --text-body-default
    - dialogFootVariants base: px-[var(--space-6)] → --space-6
    - dialogFootVariants base: py-[var(--space-4)] → --space-4
    - dialogFootVariants base: gap-[var(--space-3)] → --space-3
    - dialogHeadVariants base: py-[var(--space-4)] → --space-4
    - dialogHeadVariants base: ps-[var(--space-6)] → --space-6
    - dialogHeadVariants base: pe-[calc(var(--space-4)+var(--space-12))] → --space-4, --space-12
    - dialogHeadVariants base: gap-[var(--space-2)] → --space-2
    - dialogHeaderActionsVariants base: gap-[var(--space-7)] → --space-7
    - dialogOverlayLayout base: p-[var(--space-6)] → --space-6
    - dialogOverlayLayout flush=true: p-0 → --spacing-0
    - dialogSheetHeadVariants base: p-0 → --spacing-0
    - dialogSheetHeadVariants base: gap-0 → --spacing-0
    - dialogStatusVariants base: text-label-default → --text-label-default
    - dialogTitleRowVariants base: gap-[var(--space-3)] → --space-3
    - dialogTitleVariants base: font-display → --font-display
    - dialogTitleVariants base: text-heading-small → --text-heading-small
### DialogTrigger
- DialogTrigger (components[] · packages/ui/src/molecules/dialog/types.ts · @egdev/ui): Optional native or slotted disclosure button.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
### FooterBrand
- FooterBrand (components[] · packages/ui/src/organisms/footer/types.ts · @egdev/ui): Consumer-owned brand and optional tagline.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
### FooterLegal
- FooterLegal (components[] · packages/ui/src/organisms/footer/types.ts · @egdev/ui): Consumer legal and credit row.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - footerLegalVariants base: gap-4 → --spacing-4
    - footerLegalVariants base: pt-4 → --spacing-4
    - footerLegalVariants base: text-body-default → --text-body-default
### FooterMotto
- FooterMotto (components[] · packages/ui/src/organisms/footer/types.ts · @egdev/ui): Non-interactive motto stage.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - footerMottoVariants base: px-0 → --spacing-0
    - footerMottoVariants base: pt-10 → --spacing-10
    - footerMottoVariants base: pb-8 → --spacing-8
### FooterNavigation
- FooterNavigation (components[] · packages/ui/src/organisms/footer/types.ts · @egdev/ui): Named section navigation with the Footer-local link target exception.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - footerHeadingVariants base: font-display → --font-display
    - footerHeadingVariants base: text-label-eyebrow → --text-label-eyebrow
    - footerListVariants base: p-0 → --spacing-0
### FooterSocial
- FooterSocial (components[] · packages/ui/src/organisms/footer/types.ts · @egdev/ui): Social heading and separately named list supplied by the consumer.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
### ListItemActions
- ListItemActions (components[] · packages/ui/src/molecules/list-item/types.ts · @egdev/ui): Independent trailing controls; no item-wide activation or primary navigation region.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - listItemPartVariants part=body: gap-3 → --spacing-3
    - listItemPartVariants part=body: group-data-[variant=editorial]/list-item:gap-2 → --spacing-2
    - listItemPartVariants part=body: group-data-[variant=editorial-divided]/list-item:gap-2 → --spacing-2
    - listItemPartVariants part=leading: [&_time]:font-display → --font-display
    - listItemPartVariants part=leading: [&_time]:text-display-stat → --text-display-stat
    - listItemPartVariants part=leading: group-data-[size=sm]/list-item:[&_time]:text-display-stat-sm → --text-display-stat-sm
    - listItemPartVariants part=leading: [&_time>small]:font-display → --font-display
    - listItemPartVariants part=leading: [&_time>small]:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=title: font-sans → --font-sans
    - listItemPartVariants part=title: text-body-large → --text-body-large
    - listItemPartVariants part=title: group-data-[size=sm]/list-item:text-body-default → --text-body-default
    - listItemPartVariants part=trailing: gap-2 → --spacing-2
    - listItemPartVariants part=trailing: font-display → --font-display
    - listItemPartVariants part=trailing: text-display-stat-sm → --text-display-stat-sm
    - listItemPartVariants part=content: font-sans → --font-sans
    - listItemPartVariants part=content: text-body-default → --text-body-default
    - listItemPartVariants part=content: group-data-[variant=compact]/list-item:text-label-default → --text-label-default
    - listItemPartVariants part=footer: pt-3 → --spacing-3
    - listItemPartVariants part=footer: gap-2 → --spacing-2
    - listItemPartVariants part=meta: gap-2 → --spacing-2
    - listItemPartVariants part=meta: font-sans → --font-sans
    - listItemPartVariants part=meta: text-label-default → --text-label-default
    - listItemPartVariants part=meta: group-data-[variant=editorial]/list-item:font-display → --font-display
    - listItemPartVariants part=meta: group-data-[variant=editorial]/list-item:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=meta: group-data-[variant=editorial-divided]/list-item:font-display → --font-display
    - listItemPartVariants part=meta: group-data-[variant=editorial-divided]/list-item:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=actions: gap-5 → --spacing-5
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
### ListItemBody
- ListItemBody (components[] · packages/ui/src/molecules/list-item/types.ts · @egdev/ui): Leading content, optional host handle and passive media grouping.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - listItemPartVariants part=body: gap-3 → --spacing-3
    - listItemPartVariants part=body: group-data-[variant=editorial]/list-item:gap-2 → --spacing-2
    - listItemPartVariants part=body: group-data-[variant=editorial-divided]/list-item:gap-2 → --spacing-2
    - listItemPartVariants part=leading: [&_time]:font-display → --font-display
    - listItemPartVariants part=leading: [&_time]:text-display-stat → --text-display-stat
    - listItemPartVariants part=leading: group-data-[size=sm]/list-item:[&_time]:text-display-stat-sm → --text-display-stat-sm
    - listItemPartVariants part=leading: [&_time>small]:font-display → --font-display
    - listItemPartVariants part=leading: [&_time>small]:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=title: font-sans → --font-sans
    - listItemPartVariants part=title: text-body-large → --text-body-large
    - listItemPartVariants part=title: group-data-[size=sm]/list-item:text-body-default → --text-body-default
    - listItemPartVariants part=trailing: gap-2 → --spacing-2
    - listItemPartVariants part=trailing: font-display → --font-display
    - listItemPartVariants part=trailing: text-display-stat-sm → --text-display-stat-sm
    - listItemPartVariants part=content: font-sans → --font-sans
    - listItemPartVariants part=content: text-body-default → --text-body-default
    - listItemPartVariants part=content: group-data-[variant=compact]/list-item:text-label-default → --text-label-default
    - listItemPartVariants part=footer: pt-3 → --spacing-3
    - listItemPartVariants part=footer: gap-2 → --spacing-2
    - listItemPartVariants part=meta: gap-2 → --spacing-2
    - listItemPartVariants part=meta: font-sans → --font-sans
    - listItemPartVariants part=meta: text-label-default → --text-label-default
    - listItemPartVariants part=meta: group-data-[variant=editorial]/list-item:font-display → --font-display
    - listItemPartVariants part=meta: group-data-[variant=editorial]/list-item:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=meta: group-data-[variant=editorial-divided]/list-item:font-display → --font-display
    - listItemPartVariants part=meta: group-data-[variant=editorial-divided]/list-item:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=actions: gap-5 → --spacing-5
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
### ListItemContent
- ListItemContent (components[] · packages/ui/src/molecules/list-item/types.ts · @egdev/ui): Flexible readable content; never automatically clamped or hidden.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - listItemPartVariants part=body: gap-3 → --spacing-3
    - listItemPartVariants part=body: group-data-[variant=editorial]/list-item:gap-2 → --spacing-2
    - listItemPartVariants part=body: group-data-[variant=editorial-divided]/list-item:gap-2 → --spacing-2
    - listItemPartVariants part=leading: [&_time]:font-display → --font-display
    - listItemPartVariants part=leading: [&_time]:text-display-stat → --text-display-stat
    - listItemPartVariants part=leading: group-data-[size=sm]/list-item:[&_time]:text-display-stat-sm → --text-display-stat-sm
    - listItemPartVariants part=leading: [&_time>small]:font-display → --font-display
    - listItemPartVariants part=leading: [&_time>small]:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=title: font-sans → --font-sans
    - listItemPartVariants part=title: text-body-large → --text-body-large
    - listItemPartVariants part=title: group-data-[size=sm]/list-item:text-body-default → --text-body-default
    - listItemPartVariants part=trailing: gap-2 → --spacing-2
    - listItemPartVariants part=trailing: font-display → --font-display
    - listItemPartVariants part=trailing: text-display-stat-sm → --text-display-stat-sm
    - listItemPartVariants part=content: font-sans → --font-sans
    - listItemPartVariants part=content: text-body-default → --text-body-default
    - listItemPartVariants part=content: group-data-[variant=compact]/list-item:text-label-default → --text-label-default
    - listItemPartVariants part=footer: pt-3 → --spacing-3
    - listItemPartVariants part=footer: gap-2 → --spacing-2
    - listItemPartVariants part=meta: gap-2 → --spacing-2
    - listItemPartVariants part=meta: font-sans → --font-sans
    - listItemPartVariants part=meta: text-label-default → --text-label-default
    - listItemPartVariants part=meta: group-data-[variant=editorial]/list-item:font-display → --font-display
    - listItemPartVariants part=meta: group-data-[variant=editorial]/list-item:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=meta: group-data-[variant=editorial-divided]/list-item:font-display → --font-display
    - listItemPartVariants part=meta: group-data-[variant=editorial-divided]/list-item:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=actions: gap-5 → --spacing-5
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
### ListItemFooter
- ListItemFooter (components[] · packages/ui/src/molecules/list-item/types.ts · @egdev/ui): Wrapping metadata/action band for card and compact compositions.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - listItemPartVariants part=body: gap-3 → --spacing-3
    - listItemPartVariants part=body: group-data-[variant=editorial]/list-item:gap-2 → --spacing-2
    - listItemPartVariants part=body: group-data-[variant=editorial-divided]/list-item:gap-2 → --spacing-2
    - listItemPartVariants part=leading: [&_time]:font-display → --font-display
    - listItemPartVariants part=leading: [&_time]:text-display-stat → --text-display-stat
    - listItemPartVariants part=leading: group-data-[size=sm]/list-item:[&_time]:text-display-stat-sm → --text-display-stat-sm
    - listItemPartVariants part=leading: [&_time>small]:font-display → --font-display
    - listItemPartVariants part=leading: [&_time>small]:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=title: font-sans → --font-sans
    - listItemPartVariants part=title: text-body-large → --text-body-large
    - listItemPartVariants part=title: group-data-[size=sm]/list-item:text-body-default → --text-body-default
    - listItemPartVariants part=trailing: gap-2 → --spacing-2
    - listItemPartVariants part=trailing: font-display → --font-display
    - listItemPartVariants part=trailing: text-display-stat-sm → --text-display-stat-sm
    - listItemPartVariants part=content: font-sans → --font-sans
    - listItemPartVariants part=content: text-body-default → --text-body-default
    - listItemPartVariants part=content: group-data-[variant=compact]/list-item:text-label-default → --text-label-default
    - listItemPartVariants part=footer: pt-3 → --spacing-3
    - listItemPartVariants part=footer: gap-2 → --spacing-2
    - listItemPartVariants part=meta: gap-2 → --spacing-2
    - listItemPartVariants part=meta: font-sans → --font-sans
    - listItemPartVariants part=meta: text-label-default → --text-label-default
    - listItemPartVariants part=meta: group-data-[variant=editorial]/list-item:font-display → --font-display
    - listItemPartVariants part=meta: group-data-[variant=editorial]/list-item:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=meta: group-data-[variant=editorial-divided]/list-item:font-display → --font-display
    - listItemPartVariants part=meta: group-data-[variant=editorial-divided]/list-item:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=actions: gap-5 → --spacing-5
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
### ListItemLeading
- ListItemLeading (components[] · packages/ui/src/molecules/list-item/types.ts · @egdev/ui): Optional editorial leading zone: a dated time stamp, index or short label; no controls.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - listItemPartVariants part=body: gap-3 → --spacing-3
    - listItemPartVariants part=body: group-data-[variant=editorial]/list-item:gap-2 → --spacing-2
    - listItemPartVariants part=body: group-data-[variant=editorial-divided]/list-item:gap-2 → --spacing-2
    - listItemPartVariants part=leading: [&_time]:font-display → --font-display
    - listItemPartVariants part=leading: [&_time]:text-display-stat → --text-display-stat
    - listItemPartVariants part=leading: group-data-[size=sm]/list-item:[&_time]:text-display-stat-sm → --text-display-stat-sm
    - listItemPartVariants part=leading: [&_time>small]:font-display → --font-display
    - listItemPartVariants part=leading: [&_time>small]:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=title: font-sans → --font-sans
    - listItemPartVariants part=title: text-body-large → --text-body-large
    - listItemPartVariants part=title: group-data-[size=sm]/list-item:text-body-default → --text-body-default
    - listItemPartVariants part=trailing: gap-2 → --spacing-2
    - listItemPartVariants part=trailing: font-display → --font-display
    - listItemPartVariants part=trailing: text-display-stat-sm → --text-display-stat-sm
    - listItemPartVariants part=content: font-sans → --font-sans
    - listItemPartVariants part=content: text-body-default → --text-body-default
    - listItemPartVariants part=content: group-data-[variant=compact]/list-item:text-label-default → --text-label-default
    - listItemPartVariants part=footer: pt-3 → --spacing-3
    - listItemPartVariants part=footer: gap-2 → --spacing-2
    - listItemPartVariants part=meta: gap-2 → --spacing-2
    - listItemPartVariants part=meta: font-sans → --font-sans
    - listItemPartVariants part=meta: text-label-default → --text-label-default
    - listItemPartVariants part=meta: group-data-[variant=editorial]/list-item:font-display → --font-display
    - listItemPartVariants part=meta: group-data-[variant=editorial]/list-item:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=meta: group-data-[variant=editorial-divided]/list-item:font-display → --font-display
    - listItemPartVariants part=meta: group-data-[variant=editorial-divided]/list-item:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=actions: gap-5 → --spacing-5
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
### ListItemMedia
- ListItemMedia (components[] · packages/ui/src/molecules/list-item/types.ts · @egdev/ui): Passive square thumbnail well; consumers own image alt and poster content.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - listItemPartVariants part=body: gap-3 → --spacing-3
    - listItemPartVariants part=body: group-data-[variant=editorial]/list-item:gap-2 → --spacing-2
    - listItemPartVariants part=body: group-data-[variant=editorial-divided]/list-item:gap-2 → --spacing-2
    - listItemPartVariants part=leading: [&_time]:font-display → --font-display
    - listItemPartVariants part=leading: [&_time]:text-display-stat → --text-display-stat
    - listItemPartVariants part=leading: group-data-[size=sm]/list-item:[&_time]:text-display-stat-sm → --text-display-stat-sm
    - listItemPartVariants part=leading: [&_time>small]:font-display → --font-display
    - listItemPartVariants part=leading: [&_time>small]:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=title: font-sans → --font-sans
    - listItemPartVariants part=title: text-body-large → --text-body-large
    - listItemPartVariants part=title: group-data-[size=sm]/list-item:text-body-default → --text-body-default
    - listItemPartVariants part=trailing: gap-2 → --spacing-2
    - listItemPartVariants part=trailing: font-display → --font-display
    - listItemPartVariants part=trailing: text-display-stat-sm → --text-display-stat-sm
    - listItemPartVariants part=content: font-sans → --font-sans
    - listItemPartVariants part=content: text-body-default → --text-body-default
    - listItemPartVariants part=content: group-data-[variant=compact]/list-item:text-label-default → --text-label-default
    - listItemPartVariants part=footer: pt-3 → --spacing-3
    - listItemPartVariants part=footer: gap-2 → --spacing-2
    - listItemPartVariants part=meta: gap-2 → --spacing-2
    - listItemPartVariants part=meta: font-sans → --font-sans
    - listItemPartVariants part=meta: text-label-default → --text-label-default
    - listItemPartVariants part=meta: group-data-[variant=editorial]/list-item:font-display → --font-display
    - listItemPartVariants part=meta: group-data-[variant=editorial]/list-item:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=meta: group-data-[variant=editorial-divided]/list-item:font-display → --font-display
    - listItemPartVariants part=meta: group-data-[variant=editorial-divided]/list-item:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=actions: gap-5 → --spacing-5
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
### ListItemMeta
- ListItemMeta (components[] · packages/ui/src/molecules/list-item/types.ts · @egdev/ui): Non-interactive context and visible status text.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - listItemPartVariants part=body: gap-3 → --spacing-3
    - listItemPartVariants part=body: group-data-[variant=editorial]/list-item:gap-2 → --spacing-2
    - listItemPartVariants part=body: group-data-[variant=editorial-divided]/list-item:gap-2 → --spacing-2
    - listItemPartVariants part=leading: [&_time]:font-display → --font-display
    - listItemPartVariants part=leading: [&_time]:text-display-stat → --text-display-stat
    - listItemPartVariants part=leading: group-data-[size=sm]/list-item:[&_time]:text-display-stat-sm → --text-display-stat-sm
    - listItemPartVariants part=leading: [&_time>small]:font-display → --font-display
    - listItemPartVariants part=leading: [&_time>small]:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=title: font-sans → --font-sans
    - listItemPartVariants part=title: text-body-large → --text-body-large
    - listItemPartVariants part=title: group-data-[size=sm]/list-item:text-body-default → --text-body-default
    - listItemPartVariants part=trailing: gap-2 → --spacing-2
    - listItemPartVariants part=trailing: font-display → --font-display
    - listItemPartVariants part=trailing: text-display-stat-sm → --text-display-stat-sm
    - listItemPartVariants part=content: font-sans → --font-sans
    - listItemPartVariants part=content: text-body-default → --text-body-default
    - listItemPartVariants part=content: group-data-[variant=compact]/list-item:text-label-default → --text-label-default
    - listItemPartVariants part=footer: pt-3 → --spacing-3
    - listItemPartVariants part=footer: gap-2 → --spacing-2
    - listItemPartVariants part=meta: gap-2 → --spacing-2
    - listItemPartVariants part=meta: font-sans → --font-sans
    - listItemPartVariants part=meta: text-label-default → --text-label-default
    - listItemPartVariants part=meta: group-data-[variant=editorial]/list-item:font-display → --font-display
    - listItemPartVariants part=meta: group-data-[variant=editorial]/list-item:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=meta: group-data-[variant=editorial-divided]/list-item:font-display → --font-display
    - listItemPartVariants part=meta: group-data-[variant=editorial-divided]/list-item:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=actions: gap-5 → --spacing-5
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
### ListItemTitle
- ListItemTitle (components[] · packages/ui/src/molecules/list-item/types.ts · @egdev/ui): Editorial row title; level picks the native heading rank h2–h6 independently of typography.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - listItemPartVariants part=body: gap-3 → --spacing-3
    - listItemPartVariants part=body: group-data-[variant=editorial]/list-item:gap-2 → --spacing-2
    - listItemPartVariants part=body: group-data-[variant=editorial-divided]/list-item:gap-2 → --spacing-2
    - listItemPartVariants part=leading: [&_time]:font-display → --font-display
    - listItemPartVariants part=leading: [&_time]:text-display-stat → --text-display-stat
    - listItemPartVariants part=leading: group-data-[size=sm]/list-item:[&_time]:text-display-stat-sm → --text-display-stat-sm
    - listItemPartVariants part=leading: [&_time>small]:font-display → --font-display
    - listItemPartVariants part=leading: [&_time>small]:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=title: font-sans → --font-sans
    - listItemPartVariants part=title: text-body-large → --text-body-large
    - listItemPartVariants part=title: group-data-[size=sm]/list-item:text-body-default → --text-body-default
    - listItemPartVariants part=trailing: gap-2 → --spacing-2
    - listItemPartVariants part=trailing: font-display → --font-display
    - listItemPartVariants part=trailing: text-display-stat-sm → --text-display-stat-sm
    - listItemPartVariants part=content: font-sans → --font-sans
    - listItemPartVariants part=content: text-body-default → --text-body-default
    - listItemPartVariants part=content: group-data-[variant=compact]/list-item:text-label-default → --text-label-default
    - listItemPartVariants part=footer: pt-3 → --spacing-3
    - listItemPartVariants part=footer: gap-2 → --spacing-2
    - listItemPartVariants part=meta: gap-2 → --spacing-2
    - listItemPartVariants part=meta: font-sans → --font-sans
    - listItemPartVariants part=meta: text-label-default → --text-label-default
    - listItemPartVariants part=meta: group-data-[variant=editorial]/list-item:font-display → --font-display
    - listItemPartVariants part=meta: group-data-[variant=editorial]/list-item:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=meta: group-data-[variant=editorial-divided]/list-item:font-display → --font-display
    - listItemPartVariants part=meta: group-data-[variant=editorial-divided]/list-item:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=actions: gap-5 → --spacing-5
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
### ListItemTrailing
- ListItemTrailing (components[] · packages/ui/src/molecules/list-item/types.ts · @egdev/ui): Optional editorial trailing zone: a decorative icon or readable text such as a duration.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - listItemPartVariants part=body: gap-3 → --spacing-3
    - listItemPartVariants part=body: group-data-[variant=editorial]/list-item:gap-2 → --spacing-2
    - listItemPartVariants part=body: group-data-[variant=editorial-divided]/list-item:gap-2 → --spacing-2
    - listItemPartVariants part=leading: [&_time]:font-display → --font-display
    - listItemPartVariants part=leading: [&_time]:text-display-stat → --text-display-stat
    - listItemPartVariants part=leading: group-data-[size=sm]/list-item:[&_time]:text-display-stat-sm → --text-display-stat-sm
    - listItemPartVariants part=leading: [&_time>small]:font-display → --font-display
    - listItemPartVariants part=leading: [&_time>small]:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=title: font-sans → --font-sans
    - listItemPartVariants part=title: text-body-large → --text-body-large
    - listItemPartVariants part=title: group-data-[size=sm]/list-item:text-body-default → --text-body-default
    - listItemPartVariants part=trailing: gap-2 → --spacing-2
    - listItemPartVariants part=trailing: font-display → --font-display
    - listItemPartVariants part=trailing: text-display-stat-sm → --text-display-stat-sm
    - listItemPartVariants part=content: font-sans → --font-sans
    - listItemPartVariants part=content: text-body-default → --text-body-default
    - listItemPartVariants part=content: group-data-[variant=compact]/list-item:text-label-default → --text-label-default
    - listItemPartVariants part=footer: pt-3 → --spacing-3
    - listItemPartVariants part=footer: gap-2 → --spacing-2
    - listItemPartVariants part=meta: gap-2 → --spacing-2
    - listItemPartVariants part=meta: font-sans → --font-sans
    - listItemPartVariants part=meta: text-label-default → --text-label-default
    - listItemPartVariants part=meta: group-data-[variant=editorial]/list-item:font-display → --font-display
    - listItemPartVariants part=meta: group-data-[variant=editorial]/list-item:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=meta: group-data-[variant=editorial-divided]/list-item:font-display → --font-display
    - listItemPartVariants part=meta: group-data-[variant=editorial-divided]/list-item:text-label-eyebrow → --text-label-eyebrow
    - listItemPartVariants part=actions: gap-5 → --spacing-5
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
### LiveBandField
- LiveBandField (components[] · packages/ui/src/organisms/live-band/types.ts · @egdev/ui): Unpainted field for host-supplied event content.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - liveBandFieldVariants base: gap-10 → --spacing-10
    - surfaceVariants({ padding: 'none' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ padding: 'none' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'full' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'md' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
### LiveBandList
- LiveBandList (components[] · packages/ui/src/organisms/live-band/types.ts · @egdev/ui): Passive column preserving consumer order.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - surfaceVariants({ padding: 'none' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ padding: 'none' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'full' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'md' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
### LiveBandRow
- LiveBandRow (components[] · packages/ui/src/organisms/live-band/types.ts · @egdev/ui): One semantic recording row.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - surfaceVariants({ padding: 'none' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ padding: 'none' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'full' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'md' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
### LiveBandRows
- LiveBandRows (components[] · packages/ui/src/organisms/live-band/types.ts · @egdev/ui): Semantic list omitted when empty.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - liveBandRowsVariants base: p-0 → --spacing-0
    - surfaceVariants({ padding: 'none' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ padding: 'none' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'full' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'md' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
### LiveBandStreams
- LiveBandStreams (components[] · packages/ui/src/organisms/live-band/types.ts · @egdev/ui): Independent recording and archive grid.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - liveBandStreamsVariants base: gap-7 → --spacing-7
    - surfaceVariants({ padding: 'none' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ padding: 'none' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'full' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'md' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
### LiveBandVod
- LiveBandVod (components[] · packages/ui/src/organisms/live-band/types.ts · @egdev/ui): Single whole-card recording link with an optional managed preview.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - liveBandVodDurationVariants base: px-2 → --spacing-2
    - liveBandVodDurationVariants base: py-1 → --spacing-1
    - liveBandVodDurationVariants base: font-display → --font-display
    - liveBandVodDurationVariants base: text-meta → --text-meta
    - liveBandVodDurationVariants base: forced-colors:text-[color:CanvasText] → unresolved
    - liveBandVodPlayVariants base: forced-colors:text-[color:CanvasText] → unresolved
    - liveBandVodVariants base: focus-visible:shadow-focus → --shadow-focus
    - liveBandVodVariants base: [:root[data-eg-register=pulso]_&:not(:focus-visible)]:[box-shadow:none] → unresolved
    - liveBandVodVariants managed=true: forced-colors:focus-visible:outline-solid →
    - liveBandVodVariants managed=true: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - liveBandVodVariants managed=true: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - liveBandVodVariants managed=true: forced-colors:focus-visible:outline-[color:Highlight] →
    - surfaceVariants({ padding: 'none' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ padding: 'none' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'full' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'md' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
### NotesBoardList
- NotesBoardList (components[] · packages/ui/src/organisms/notes-board/types.ts · @egdev/ui): Consumer-ordered list of linked notes.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - notesBoardListVariants base: p-0 → --spacing-0
    - notesBoardListVariants base: gap-2 → --spacing-2
### NotesBoardSide
- NotesBoardSide (components[] · packages/ui/src/organisms/notes-board/types.ts · @egdev/ui): Introduction and optional static topics.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - notesBoardSideVariants base: gap-4 → --spacing-4
### NowCardBody
- NowCardBody (components[] · packages/ui/src/molecules/now-card/types.ts · @egdev/ui): Padded growing zone for the consumer-supplied copy.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - nowCardBodyVariants base: gap-2 → --spacing-2
    - nowCardBodyVariants base: p-6 → --spacing-6
    - nowCardBodyVariants base: text-body-large → --text-body-large
    - nowCardBodyVariants size=sm: p-4 → --spacing-4
    - nowCardBodyVariants size=sm: text-body-default → --text-body-default
    - surfaceVariants({ tone: 'surface-0', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/now-card/useNowCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/now-card/useNowCard.ts; see Surface anatomy
### NowCardDetail
- NowCardDetail (components[] · packages/ui/src/molecules/now-card/types.ts · @egdev/ui): Supporting date or context line with the consumer-marked emphasized value.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - nowCardDetailValueVariants base: [&_b]:font-(weight:--text-title-section--font-weight) → --text-title-section--font-weight
    - nowCardDetailVariants base: font-display → --font-display
    - nowCardDetailVariants base: text-meta → --text-meta
    - surfaceVariants({ tone: 'surface-0', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/now-card/useNowCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/now-card/useNowCard.ts; see Surface anatomy
### NowCardFooter
- NowCardFooter (components[] · packages/ui/src/molecules/now-card/types.ts · @egdev/ui): Lower band for one supporting detail and/or one action.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - nowCardFootVariants base: gap-2 → --spacing-2
    - nowCardFootVariants base: shadow-none → unresolved
    - nowCardFootVariants base: rounded-b-xl → --radius-xl
    - nowCardFootVariants base: px-6 → --spacing-6
    - nowCardFootVariants base: py-3 → --spacing-3
    - nowCardFootVariants size=sm: px-5 → --spacing-5
    - nowCardFootVariants size=sm: py-2 → --spacing-2
    - surfaceVariants({ tone: 'surface-0', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/now-card/useNowCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/now-card/useNowCard.ts; see Surface anatomy
### PanelBody
- PanelBody (components[] · packages/ui/src/molecules/panel/types.ts · @egdev/ui): Transparent main-content zone; controls retain their native or Radix behavior.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - panelBodyVariants base: gap-4 → --spacing-4
    - panelBodyVariants base: p-4 → --spacing-4
    - panelBodyVariants base: rounded-none → --radius-none
    - panelBodyVariants fill=true: forced-colors:focus-visible:outline-solid →
    - panelBodyVariants fill=true: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - panelBodyVariants fill=true: forced-colors:focus-visible:-outline-offset-(--focus-width) → --focus-width
    - panelBodyVariants fill=true: forced-colors:focus-visible:outline-[color:Highlight] →
    - surfaceVariants({ tone: bandTone, elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/panel/usePanel.ts; see Surface anatomy
### PanelFooter
- PanelFooter (components[] · packages/ui/src/molecules/panel/types.ts · @egdev/ui): Supplied supplementary metadata/utility zone, not a footer landmark.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - panelFooterVariants base: gap-3 → --spacing-3
    - panelFooterVariants base: p-4 → --spacing-4
    - panelFooterVariants base: rounded-none → --radius-none
    - panelFooterVariants variant=banded: shadow-none → unresolved
    - surfaceVariants({ tone: bandTone, elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/panel/usePanel.ts; see Surface anatomy
### PanelHeader
- PanelHeader (components[] · packages/ui/src/molecules/panel/types.ts · @egdev/ui): Supplied identity/context, without generated heading semantics.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - panelHeaderVariants base: gap-3 → --spacing-3
    - panelHeaderVariants base: p-4 → --spacing-4
    - panelHeaderVariants base: rounded-none → --radius-none
    - surfaceVariants({ tone: bandTone, elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/panel/usePanel.ts; see Surface anatomy
### PopoverClose
- PopoverClose (components[] · packages/ui/src/molecules/popover/types.ts · @egdev/ui): Explicit named dismissal action; optionally compose a button-compatible child.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - popoverButtonVariants base: rounded-md → --radius-md
    - popoverButtonVariants base: focus-visible:shadow-[var(--shadow-focus)] → --shadow-focus
    - popoverButtonVariants base: forced-colors:focus-visible:outline-solid →
    - popoverButtonVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - popoverButtonVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - popoverButtonVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
### PopoverContent
- PopoverContent (components[] · packages/ui/src/molecules/popover/types.ts · @egdev/ui): Internally portalled named dialog on the existing Surface overlay treatment.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - popoverContentVariants base: font-sans → --font-sans
    - popoverContentVariants base: text-body-default → --text-body-default
### PopoverTrigger
- PopoverTrigger (components[] · packages/ui/src/molecules/popover/types.ts · @egdev/ui): Named button that toggles the associated dialog; optionally compose an existing Button.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - popoverButtonVariants base: rounded-md → --radius-md
    - popoverButtonVariants base: focus-visible:shadow-[var(--shadow-focus)] → --shadow-focus
    - popoverButtonVariants base: forced-colors:focus-visible:outline-solid →
    - popoverButtonVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - popoverButtonVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - popoverButtonVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
### ProjectCardBackdrop
- ProjectCardBackdrop (components[] · packages/ui/src/molecules/project-card/types.ts · @egdev/ui): Decorative backdrop; supply a single image with empty alt.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'md', radius: 'xl' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'sm', radius: 'md' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
### ProjectCardCode
- ProjectCardCode (components[] · packages/ui/src/molecules/project-card/types.ts · @egdev/ui): Sample command block in a labelled mono well; passive text, never executable or focusable.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - projectCardCodeVariants base: font-mono → --font-mono
    - projectCardCodeVariants base: text-code → --text-code
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'md', radius: 'xl' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'sm', radius: 'md' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
### ProjectCardFooter
- ProjectCardFooter (components[] · packages/ui/src/molecules/project-card/types.ts · @egdev/ui): Footer zone for one to three supplied Button or Link actions; the card itself stays passive.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - projectCardFootVariants base: gap-3 → --spacing-3
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'md', radius: 'xl' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'sm', radius: 'md' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
### ProjectCardMark
- ProjectCardMark (components[] · packages/ui/src/molecules/project-card/types.ts · @egdev/ui): Trailing non-interactive mark.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'md', radius: 'xl' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'sm', radius: 'md' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
### ProjectCardTags
- ProjectCardTags (components[] · packages/ui/src/molecules/project-card/types.ts · @egdev/ui): Ordered technology labels rendered as one static Chip per list item.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - projectCardTagsVariants base: gap-1.5 → --spacing
    - projectCardTagsVariants base: p-0 → --spacing-0
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'md', radius: 'xl' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'sm', radius: 'md' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
### Slottable
- Slottable (components[] · packages/ui/src/index.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - surfaceVariants({ tone: 'surface-1', elevation: 0, radius: 'md', padding: 'none' }) · packages/ui/src/atoms/app-icon/useAppIcon.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'xl' }) · packages/ui/src/atoms/embed/useEmbed.ts; see Surface anatomy
    - surfaceVariants({         tone: frame === 'framed' ? 'surface-0' : 'surface-1',         elevation: frame === 'framed' ? 2 : 1,         padding: 'none',         radius: 'xl'       }) · packages/ui/src/atoms/photo-frame/usePhotoFrame.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'md' }) · packages/ui/src/atoms/photo-frame/usePhotoFrame.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/atoms/search-trigger/useSearchTrigger.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'md', radius: 'xl' }) · packages/ui/src/molecules/article-feature/useArticleFeature.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'none' }) · packages/ui/src/molecules/article-feature/useArticleFeature.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/community-card/useCommunityCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/community-card/useCommunityCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/molecules/list-item/useListItem.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'full' }) · packages/ui/src/molecules/menu/types.ts; see Surface anatomy
    - surfaceVariants({ tone: 'overlay', padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/menu/useMenu.ts; see Surface anatomy
    - surfaceVariants({             tone: effectiveTone === 'overlay' ? 'surface-1' : 'surface-0',             elevation: 0,             padding: 'none',             radius: 'none'           }) · packages/ui/src/molecules/module-card/useModuleCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'overlay', padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/module-card/useModuleCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/module-card/useModuleCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/module-card/useModuleCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-3', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/module-card/useModuleCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'md' }) · packages/ui/src/molecules/nav-list/useNavList.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/notice/types.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-0', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/now-card/useNowCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/now-card/useNowCard.ts; see Surface anatomy
    - surfaceVariants({ tone: bandTone, elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/panel/usePanel.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'md', radius: 'xl' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'sm', radius: 'md' }) · packages/ui/src/molecules/project-card/useProjectCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/section-panel/useSectionPanel.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/section-panel/useSectionPanel.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/select-tile/useSelectTile.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/molecules/select-tile/useSelectTile.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/table/useTable.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'none' }) · packages/ui/src/molecules/table/useTable.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/molecules/tabs/useTabs.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/terminal-card/useTerminalCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/terminal-card/useTerminalCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'full' }) · packages/ui/src/molecules/timeline/useTimeline.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'sm', radius: 'xl' }) · packages/ui/src/molecules/tip-card/useTipCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/tip-card/useTipCard.ts; see Surface anatomy
    - surfaceVariants({ padding: 'none' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ padding: 'none' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'full' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'md' }) · packages/ui/src/organisms/live-band/useLiveBand.ts; see Surface anatomy
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'lg' }) · packages/ui/src/organisms/preview-frame/usePreviewFrame.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-0', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/sidebar/useSidebar.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/sidebar/useSidebar.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/tab-bar/useTabBar.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/top-bar/useTopBar.ts; see Surface anatomy
    - surfaceVariants({ tone, elevation: raised ? (elevation ?? 1) : null, padding, radius }) · packages/ui/src/primitives/surface/useSurface.ts; see Surface anatomy
### TerminalCardBar
- TerminalCardBar (components[] · packages/ui/src/molecules/terminal-card/types.ts · @egdev/ui): Title bar with the decorative terminal glyph, the supplied path and an optional shell.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - terminalCardBarVariants base: rounded-t-xl → --radius-xl
    - terminalCardBarVariants base: gap-2 → --spacing-2
    - terminalCardBarVariants base: px-4 → --spacing-4
    - terminalCardBarVariants base: py-2.5 → --spacing
    - terminalCardBarVariants base: [:root[data-eg-register=pulso]_.eg-terminal-card_&]:shadow-none → unresolved
    - terminalCardShellVariants base: font-sans → --font-sans
    - terminalCardShellVariants base: text-label-default → --text-label-default
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/terminal-card/useTerminalCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/terminal-card/useTerminalCard.ts; see Surface anatomy
### TerminalCardList
- TerminalCardList (components[] · packages/ui/src/molecules/terminal-card/types.ts · @egdev/ui): Ordered definition pairs as a two-column `dl`; carets stay decorative and unannounced.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - terminalCardListVariants base: gap-x-4 → --spacing-4
    - terminalCardListVariants base: gap-y-1.5 → --spacing
    - terminalCardListVariants base: px-4 → --spacing-4
    - terminalCardListVariants base: py-3 → --spacing-3
    - terminalCardListVariants base: font-mono → --font-mono
    - terminalCardListVariants base: text-body-default → --text-body-default
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/terminal-card/useTerminalCard.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/molecules/terminal-card/useTerminalCard.ts; see Surface anatomy
### ToastProvider
- ToastProvider (components[] · packages/ui/src/molecules/toast/types.ts · @egdev/ui): Mount once near the application root; the system Portal hosts Radix's F8 viewport.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - toastRootVariants base: pe-2 → --spacing-2
    - toastRootVariants base: shadow-[var(--shadow-edge-strong),var(--shadow-elev-3)] → --shadow-edge-strong, --shadow-elev-3
    - toastRootVariants danger=true: before:rounded-[inherit] → unresolved
    - toastViewportVariants base: gap-2 → --spacing-2
    - toastViewportVariants base: p-0 → --spacing-0
    - toastViewportVariants base: focus-visible:shadow-[var(--shadow-focus)] → --shadow-focus
    - toastViewportVariants base: forced-colors:focus-visible:outline-solid →
    - toastViewportVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - toastViewportVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - toastViewportVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - toastViewportVariants base: rounded-lg → --radius-lg
### TopBarBrand
- TopBarBrand (components[] · packages/ui/src/organisms/top-bar/types.ts · @egdev/ui): Consumer-supplied leading identity; a home link is customary but not required.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - surfaceVariants({ tone: 'surface-1', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/top-bar/useTopBar.ts; see Surface anatomy
### TopBarEnd
- TopBarEnd (components[] · packages/ui/src/organisms/top-bar/types.ts · @egdev/ui): Consumer-supplied trailing content, visible in both layouts by default or moved into the compact sheet.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - surfaceVariants({ tone: 'surface-1', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/top-bar/useTopBar.ts; see Surface anatomy
### TopBarMobileTrigger
- TopBarMobileTrigger (components[] · packages/ui/src/organisms/top-bar/types.ts · @egdev/ui): Consumer-supplied mobile dialog trigger.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - surfaceVariants({ tone: 'surface-1', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/top-bar/useTopBar.ts; see Surface anatomy
### TopBarSearchCompact
- TopBarSearchCompact (components[] · packages/ui/src/organisms/top-bar/types.ts · @egdev/ui): Compact search launcher.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - surfaceVariants({ tone: 'surface-1', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/top-bar/useTopBar.ts; see Surface anatomy
### TopBarSearchFull
- TopBarSearchFull (components[] · packages/ui/src/organisms/top-bar/types.ts · @egdev/ui): Full-width search launcher.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - surfaceVariants({ tone: 'surface-1', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/top-bar/useTopBar.ts; see Surface anatomy
### TopBarUserMenu
- TopBarUserMenu (components[] · packages/ui/src/organisms/top-bar/types.ts · @egdev/ui): Consumer-supplied account control.
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - surfaceVariants({ tone: 'surface-1', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/top-bar/useTopBar.ts; see Surface anatomy
### appShellVariants
- appShellVariants (components[] · packages/ui/src/templates/app-shell/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - appShellBodyVariants base: flex →
    - appShellBodyVariants base: flex-1 →
    - appShellBottomVariants base: sticky →
    - appShellBottomVariants base: bottom-0 →
    - appShellMainVariants base: min-w-0 →
    - appShellMainVariants base: flex-1 →
    - appShellRootVariants base: flex →
    - appShellRootVariants base: min-h-dvh →
    - appShellRootVariants base: w-full →
    - appShellRootVariants base: flex-col →
    - appShellRootVariants base: bg-bg-canvas → --color-bg-canvas
    - appShellRootVariants base: font-sans → --font-sans
    - appShellSideVariants base: sticky →
    - appShellSideVariants base: top-0 →
    - appShellSideVariants base: h-dvh →
    - appShellSkipLinkVariants base: m-2 → --spacing-2
    - appShellSkipRowVariants arrangement=switching: hidden →
    - Layout source: `cn(appShellVariants.skipLink())` · packages/ui/src/templates/app-shell/useAppShell.ts
    - Layout packages/ui/src/templates/app-shell/useAppShell.ts: appShellVariants.skipLink() → unresolved
    - Layout source: `cn(appShellVariants.root(), className)` · packages/ui/src/templates/app-shell/useAppShell.ts
    - Layout packages/ui/src/templates/app-shell/useAppShell.ts: appShellVariants.root() → unresolved
    - Layout packages/ui/src/templates/app-shell/useAppShell.ts: className → unresolved
    - Layout source: `cn(appShellVariants.skip({ arrangement }))` · packages/ui/src/templates/app-shell/useAppShell.ts
    - Layout packages/ui/src/templates/app-shell/useAppShell.ts: appShellVariants.skip({ arrangement }) → unresolved
    - Layout source: `cn(appShellVariants.body())` · packages/ui/src/templates/app-shell/useAppShell.ts
    - Layout packages/ui/src/templates/app-shell/useAppShell.ts: appShellVariants.body() → unresolved
    - Layout source: `cn(appShellVariants.side({ arrangement }))` · packages/ui/src/templates/app-shell/useAppShell.ts
    - Layout packages/ui/src/templates/app-shell/useAppShell.ts: appShellVariants.side({ arrangement }) → unresolved
    - Layout source: `cn(appShellVariants.main())` · packages/ui/src/templates/app-shell/useAppShell.ts
    - Layout packages/ui/src/templates/app-shell/useAppShell.ts: appShellVariants.main() → unresolved
    - Layout source: `cn(appShellVariants.bottom({ arrangement }))` · packages/ui/src/templates/app-shell/useAppShell.ts
    - Layout packages/ui/src/templates/app-shell/useAppShell.ts: appShellVariants.bottom({ arrangement }) → unresolved
    - Layout source: `{s.showSkipRow && ( <div className={s.skipRowClass}> <Button variant='secondary' asChild={true} className={s.skipLinkClass}> <a href={s.skipHref} onClick={s.onSkipClick}> {s.skipLabel} </a> </Button> </div> )}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout source: `className={s.skipRowClass}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout packages/ui/src/templates/app-shell/AppShell.tsx: s.skipRowClass → unresolved
    - Layout source: `className={s.skipLinkClass}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout packages/ui/src/templates/app-shell/AppShell.tsx: s.skipLinkClass → unresolved
    - Layout source: `{s.skipLabel}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout source: `className={s.bodyClass}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout packages/ui/src/templates/app-shell/AppShell.tsx: s.bodyClass → unresolved
    - Layout source: `{s.sideNavigation != null && <div className={s.sideClass}>{s.sideNavigation}</div>}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout source: `className={s.sideClass}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout packages/ui/src/templates/app-shell/AppShell.tsx: s.sideClass → unresolved
    - Layout source: `{s.sideNavigation}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout source: `className={s.mainClass}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout packages/ui/src/templates/app-shell/AppShell.tsx: s.mainClass → unresolved
    - Layout source: `{s.children}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout source: `{s.bottomNavigation != null && <div className={s.bottomClass}>{s.bottomNavigation}</div>}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout source: `className={s.bottomClass}` · packages/ui/src/templates/app-shell/AppShell.tsx
    - Layout packages/ui/src/templates/app-shell/AppShell.tsx: s.bottomClass → unresolved
    - Layout source: `{s.bottomNavigation}` · packages/ui/src/templates/app-shell/AppShell.tsx
### badgeVariants
- badgeVariants (components[] · packages/ui/src/atoms/badge/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - badgeVariants base: gap-1.5 → --spacing
    - badgeVariants base: py-1.5 → --spacing
    - badgeVariants base: px-2.5 → --spacing
    - badgeVariants base: rounded-full → --radius-full
    - badgeVariants base: font-sans → --font-sans
    - badgeVariants base: text-label-default → --text-label-default
    - badgeVariants variant=soft: shadow-edge → --shadow-edge
    - badgeVariants variant=solid: shadow-none → unresolved
### calendarGridVariants
- calendarGridVariants (components[] · packages/ui/src/organisms/calendar-grid/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - calendarGridVariants base: font-sans → --font-sans
### chipVariants
- chipVariants (components[] · packages/ui/src/atoms/chip/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - chipVariants base: gap-1.5 → --spacing
    - chipVariants base: px-2.5 → --spacing
    - chipVariants base: py-1.5 → --spacing
    - chipVariants base: rounded-full → --radius-full
    - chipVariants base: shadow-edge → --shadow-edge
    - chipVariants base: font-sans → --font-sans
    - chipVariants base: text-label-default → --text-label-default
    - chipVariants mode=toggle: data-[state=on]:shadow-[var(--shadow-edge-strong),var(--shadow-glow-base)] → --shadow-edge-strong, --shadow-glow-base
    - chipVariants mode=toggle: focus-visible:shadow-focus → --shadow-focus
    - chipVariants mode=toggle: data-[state=on]:focus-visible:shadow-focus → --shadow-focus
    - chipVariants mode=link: focus-visible:shadow-focus → --shadow-focus
    - chipVariants mode=link: aria-[current=page]:shadow-[var(--shadow-edge-strong)] → --shadow-edge-strong
    - chipVariants mode=link: aria-[current=true]:shadow-[var(--shadow-edge-strong)] → --shadow-edge-strong
    - chipVariants mode=link: aria-[current=page]:focus-visible:shadow-focus → --shadow-focus
    - chipVariants mode=link: aria-[current=true]:focus-visible:shadow-focus → --shadow-focus
### cn
- cn (components[] · packages/ui/src/lib/cn.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
### dropzoneVariants
- dropzoneVariants (components[] · packages/ui/src/atoms/dropzone/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - dropzoneVariants base: p-3 → --spacing-3
    - dropzoneVariants base: rounded-md → --radius-md
    - dropzoneVariants base: [box-shadow:none] → unresolved
    - dropzoneVariants base: text-label-default → --text-label-default
    - dropzoneVariants base: font-sans → --font-sans
    - dropzoneVariants base: text-center → unresolved
    - dropzoneVariants base: focus-visible:shadow-focus → --shadow-focus
    - dropzoneVariants base: forced-colors:focus-visible:outline-solid →
    - dropzoneVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - dropzoneVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - dropzoneVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - dropzoneVariants variant=default: gap-1.5 → --spacing
    - dropzoneVariants variant=inline: gap-2.5 → --spacing
### footerHeadingVariants
- footerHeadingVariants (components[] · packages/ui/src/organisms/footer/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - footerHeadingVariants base: font-display → --font-display
    - footerHeadingVariants base: text-label-eyebrow → --text-label-eyebrow
### labelVariants
- labelVariants (components[] · packages/ui/src/primitives/label/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - labelVariants base: font-sans → --font-sans
    - labelVariants base: text-label-default → --text-label-default
    - labelVariants variant=choice: font-[var(--text-body-default--font-weight)] → --text-body-default--font-weight
### menuVariants
- menuVariants (components[] · packages/ui/src/molecules/menu/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - menuVariants base: p-2 → --spacing-2
    - menuVariants base: font-sans → --font-sans
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'full' }) · packages/ui/src/molecules/menu/types.ts; see Surface anatomy
    - surfaceVariants({ tone: 'overlay', padding: 'none', radius: 'xl' }) · packages/ui/src/molecules/menu/useMenu.ts; see Surface anatomy
### navListVariants
- navListVariants (components[] · packages/ui/src/molecules/nav-list/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - navListVariants base: font-sans → --font-sans
    - surfaceVariants({ tone: 'surface-2', elevation: 0, padding: 'none', radius: 'md' }) · packages/ui/src/molecules/nav-list/useNavList.ts; see Surface anatomy
### noticeVariants
- noticeVariants (components[] · packages/ui/src/molecules/notice/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - noticeAppearanceVariants base: gap-3 → --spacing-3
    - noticeAppearanceVariants base: px-4 → --spacing-4
    - noticeAppearanceVariants base: py-3 → --spacing-3
    - noticeAppearanceVariants base: font-sans → --font-sans
    - noticeAppearanceVariants size=md: text-body-default → --text-body-default
    - noticeAppearanceVariants size=sm: gap-2 → --spacing-2
    - noticeAppearanceVariants size=sm: px-3 → --spacing-3
    - noticeAppearanceVariants size=sm: py-2 → --spacing-2
    - noticeAppearanceVariants size=sm: rounded-md → --radius-md
    - noticeAppearanceVariants size=sm: text-label-default → --text-label-default
    - surfaceVariants({ tone: 'surface-1', elevation: 1, padding: 'none', radius: 'lg' }) · packages/ui/src/molecules/notice/types.ts; see Surface anatomy
### progressBarVariants
- progressBarVariants (components[] · packages/ui/src/atoms/progress-bar/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - progressBarVariants size=lg: rounded-full → --radius-full
    - progressBarVariants size=lg: shadow-well → --shadow-well
    - progressBarVariants edge=true: rounded-none → --radius-none
    - progressBarVariants {"size":"sm","edge":"false"}: rounded-[var(--radius-sm)] → --radius-sm
### radioGroupVariants
- radioGroupVariants (components[] · packages/ui/src/atoms/radio-group/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - radioGroupIndicatorVariants base: rounded-full → --radius-full
    - radioGroupItemVariants base: p-0 → --spacing-0
    - radioGroupItemVariants base: rounded-full → --radius-full
    - radioGroupItemVariants base: shadow-[var(--shadow-well)] → --shadow-well
    - radioGroupItemVariants base: data-[state=checked]:shadow-[var(--shadow-state-selected)] → --shadow-state-selected
    - radioGroupItemVariants base: focus-visible:shadow-[var(--shadow-focus)] → --shadow-focus
    - radioGroupItemVariants base: data-[state=checked]:focus-visible:shadow-[var(--shadow-focus)] → --shadow-focus
    - radioGroupItemVariants base: forced-colors:focus-visible:outline-solid →
    - radioGroupItemVariants base: forced-colors:focus-visible:outline-(length:--focus-width) → --focus-width
    - radioGroupItemVariants base: forced-colors:focus-visible:outline-offset-(--focus-offset) → --focus-offset
    - radioGroupItemVariants base: forced-colors:focus-visible:outline-[color:Highlight] →
    - radioGroupRootVariants orientation=vertical: gap-1 → --spacing-1
    - radioGroupRootVariants orientation=horizontal: gap-x-6 → --spacing-6
    - radioGroupRootVariants orientation=horizontal: gap-y-1 → --spacing-1
    - radioGroupRowVariants base: gap-2 → --spacing-2
    - radioGroupRowVariants base: font-sans → --font-sans
    - radioGroupRowVariants base: text-label-default → --text-label-default
### sidebarVariants
- sidebarVariants (components[] · packages/ui/src/organisms/sidebar/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - surfaceVariants({ tone: 'surface-0', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/sidebar/useSidebar.ts; see Surface anatomy
    - surfaceVariants({ tone: 'surface-1', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/sidebar/useSidebar.ts; see Surface anatomy
### sliderVariants
- sliderVariants (components[] · packages/ui/src/atoms/slider/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
### statVariants
- statVariants (components[] · packages/ui/src/atoms/stat/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - statVariants base: rounded-lg → --radius-lg
    - statVariants base: shadow-[var(--shadow-edge),var(--shadow-elev-1)] → --shadow-edge, --shadow-elev-1
    - statVariants base: data-[state=highlighted]:shadow-[var(--shadow-edge),var(--shadow-glow-base)] → --shadow-edge, --shadow-glow-base
    - statVariants size=md: gap-1.5 → --spacing
    - statVariants size=md: px-4 → --spacing-4
    - statVariants size=md: py-3 → --spacing-3
    - statVariants size=sm: gap-1 → --spacing-1
    - statVariants size=sm: px-3 → --spacing-3
    - statVariants size=sm: py-2.5 → --spacing
### statusDotVariants
- statusDotVariants (components[] · packages/ui/src/atoms/status-dot/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - statusDotVariants base: rounded-full → --radius-full
    - statusDotVariants state=live: shadow-glow-hot → --shadow-glow-hot
    - statusDotVariants state=standby: shadow-glow-hot → --shadow-glow-hot
### surfaceVariants
- surfaceVariants (components[] · packages/ui/src/primitives/surface/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - surfaceVariants tone=surface-1: `bg-surface-1 ${sheen}` → unresolved
    - surfaceVariants tone=surface-2: `bg-surface-2 ${sheen}` → unresolved
    - surfaceVariants tone=surface-3: `bg-surface-3 ${sheen}` → unresolved
    - surfaceVariants tone=well: shadow-[var(--shadow-well)] → --shadow-well
    - surfaceVariants tone=overlay: shadow-[var(--shadow-edge-strong),var(--shadow-elev-3)] → --shadow-edge-strong, --shadow-elev-3
    - surfaceVariants padding=none: p-0 → --spacing-0
    - surfaceVariants padding=sm: p-3 → --spacing-3
    - surfaceVariants padding=md: p-6 → --spacing-6
    - surfaceVariants padding=lg: p-8 → --spacing-8
    - surfaceVariants radius=none: rounded-none → --radius-none
    - surfaceVariants radius=md: rounded-md → --radius-md
    - surfaceVariants radius=lg: rounded-lg → --radius-lg
    - surfaceVariants radius=xl: rounded-xl → --radius-xl
    - surfaceVariants radius=full: rounded-full → --radius-full
    - surfaceVariants {"tone":"raisedTones","elevation":"0"}: shadow-edge → --shadow-edge
    - surfaceVariants {"tone":"raisedTones","elevation":"1"}: shadow-[var(--shadow-edge),var(--shadow-elev-1)] → --shadow-edge, --shadow-elev-1
    - surfaceVariants {"tone":"raisedTones","elevation":"2"}: shadow-[var(--shadow-edge-strong),var(--shadow-elev-2)] → --shadow-edge-strong, --shadow-elev-2
    - surfaceVariants {"tone":"raisedTones","elevation":"3"}: shadow-[var(--shadow-edge-strong),var(--shadow-elev-3)] → --shadow-edge-strong, --shadow-elev-3
    - surfaceVariants({ tone, elevation: raised ? (elevation ?? 1) : null, padding, radius }) · packages/ui/src/primitives/surface/useSurface.ts; see Surface anatomy
### tabBarVariants
- tabBarVariants (components[] · packages/ui/src/organisms/tab-bar/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - tabBarVariants base: pt-1.5 → --spacing
    - tabBarVariants base: px-2 → --spacing-2
    - tabBarVariants base: pb-[max(var(--space-5),env(safe-area-inset-bottom))] → --space-5
    - tabBarVariants base: font-sans → --font-sans
    - surfaceVariants({ tone: 'surface-1', elevation: 0, padding: 'none', radius: 'none' }) · packages/ui/src/organisms/tab-bar/useTabBar.ts; see Surface anatomy
### tabsVariants
- tabsVariants (components[] · packages/ui/src/molecules/tabs/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - tabsVariants base: gap-0 → --spacing-0
    - surfaceVariants({ tone: 'well', padding: 'none', radius: 'md' }) · packages/ui/src/molecules/tabs/useTabs.ts; see Surface anatomy
### tooltipVariants
- tooltipVariants (components[] · packages/ui/src/atoms/tooltip/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - tooltipVariants base: px-2 → --spacing-2
    - tooltipVariants base: py-1 → --spacing-1
    - tooltipVariants base: rounded-sm → --radius-sm
    - tooltipVariants base: shadow-[var(--shadow-edge-strong),var(--shadow-elev-3)] → --shadow-edge-strong, --shadow-elev-3
    - tooltipVariants base: text-label-default → --text-label-default
    - tooltipVariants base: font-sans → --font-sans
### useToast
- useToast (components[] · packages/ui/src/molecules/toast/types.ts · @egdev/ui)
  - Visual anatomy (source classes; unresolved is not a guessed value):
    - No statically extracted anatomy.
Not exported:
- LiveBand — family; exported as LiveBandField, LiveBandList, LiveBandRow, LiveBandRows, LiveBandStreams, LiveBandVod (catalog[] · docs/catalog.json)
- ModuleRail — retired; use Sidebar, NavList; record docs/components/module-rail/RETIRED.md (catalog[] · docs/catalog.json)
- GaugeDock — retired; use GaugeGroup, MeterRow; record docs/components/gauge-dock/RETIRED.md; legacy name GaugeStrip (catalog[] · docs/catalog.json)
- HoverCard — retired; use Popover; record docs/components/hover-card/RETIRED.md (catalog[] · docs/catalog.json)
- ListItem row variant — absorbed into ListItem; legacy name NoteItem (catalog[] · docs/catalog.json)
- ListItem row variant — absorbed into ListItem; legacy name ArticleItem (catalog[] · docs/catalog.json)
- ListItem row variant — absorbed into ListItem; legacy name StreamItem (catalog[] · docs/catalog.json)
- Toast — family; exported as ToastProvider, useToast (catalog[] · docs/catalog.json)
- CommunityGrid — composition; compose CommunityCard (catalog[] · docs/catalog.json)
- GalleryLightbox — composition; compose Dialog, Carousel, PhotoFrame (catalog[] · docs/catalog.json)
- MobileMenu — composition; compose NavList, SocialLinks (catalog[] · docs/catalog.json)
- ProjectsGrid — composition; compose ProjectCard (catalog[] · docs/catalog.json)
- TipsSlider — composition; compose Carousel, TipCard (catalog[] · docs/catalog.json)
- UserMenu — composition; compose Avatar, Menu (catalog[] · docs/catalog.json)

## Usage rules

- absolute-deadline-text: deadlineText; approved; Countdown; Human-readable date, time and timezone describing the absolute deadline independently of the changing remaining duration. (propNaming[] · skills/_shared/prop-naming.json)
- accent-line-break: accentBreak; approved; Heading, SectionHeader, Text; Whether the component's trailing text accent begins on a separate visual line. (propNaming[] · skills/_shared/prop-naming.json)
- accepted-file-types: acceptedTypes; approved; AttachmentField; Explicit list of MIME types a file field accepts; files outside it are rejected by the component itself. (propNaming[] · skills/_shared/prop-naming.json)
- accessible-name: label; approved; AppIcon, AttachmentField, Avatar, Breadcrumb, BreadcrumbItem, ButtonGroup, CalendarGrid, Carousel, CarouselItem, ChipGroup, ChipGroupOption, ColorSwatchGroup, ColorSwatchGroupOption, CommandPalette, CommandPaletteItem, Countdown, Dropzone, Embed, Field, FooterNavigation, FooterNavigationItem, Gauge, GaugeGroup, GaugeGroupRing, Icon, IconButton, Kbd, LanguageSwitcher, LanguageSwitcherItem, Logo, MeterRow, NavList, NavListAction, NowStrip, Pagination, PopoverContent, Pressable, ProgressBar, ProjectCardCode, RadioGroup, SearchTrigger, SectionNav, SelectTile, SelectTileOption, Slider, SocialLinkItem, SocialLinks, Spinner, Stat, StepMeter, TabBar, Table, Tabs, TerminalCard, Timeline, ToastProvider, Toggle, TopBar, TopBarMobileNavigation; The accessible name of the control or displayed magnitude. (propNaming[] · skills/_shared/prop-naming.json)
- action-alternative-text: actionAltText; approved; Toast; Text describing how to perform a transient component's action through another, persistent route. (propNaming[] · skills/_shared/prop-naming.json)
- active-row: activeRowId; approved; Table; Id of the consumer-designated current row of a data collection, exposed as aria-current and given a distinct non-color cue; independent of selection. (propNaming[] · skills/_shared/prop-naming.json)
- active-section-id: activeId; approved; SectionNav; The host-designated identity of the current section in an ordered section navigation. (propNaming[] · skills/_shared/prop-naming.json)
- add-request: onAdd; approved; CalendarGrid; Notification that the user activated a component's built-in add control; the consumer performs the creation flow. The payload is component-specific: the originating event or the target position, such as a date. Supplying the handler renders the control. (propNaming[] · skills/_shared/prop-naming.json)
- anchor-corner-position: position; approved; Indicator; Physical corner of a non-floating anchor where a passive supplementary marker is placed. (propNaming[] · skills/_shared/prop-naming.json)
- anchor-zone-binding: zone; approved; ; Bind a rendered HomeTemplateAnchor to its configured zone key. (propNaming[] · skills/_shared/prop-naming.json)
- animation-paused: animationPaused; approved; ; Whether a decorative effect pauses its idle animation at the current pose. (propNaming[] · skills/_shared/prop-naming.json)
- announcement-label: announcementLabel; approved; ToastProvider; Localizable prefix that assistive technology announces before the content of each transient notification. (propNaming[] · skills/_shared/prop-naming.json)
- aspect-ratio: ratio; approved; AspectRatio, Embed, PhotoFrame, PreviewFrame, SelectTile; The width-to-height proportion of a reserved media or content region, independent of its rendered dimensions. (propNaming[] · skills/_shared/prop-naming.json)
- auto-dismiss-duration: duration; approved; Toast; Time in milliseconds a transient component stays visible before dismissing itself; Infinity disables auto-dismissal. (propNaming[] · skills/_shared/prop-naming.json)
- board-sticky-side: sticky; approved; NotesBoard; Whether an editorial board's side column uses sticky positioning when its layout permits. (propNaming[] · skills/_shared/prop-naming.json)
- bottom-navigation: bottomNavigation; approved; AppShell; Consumer-supplied primary navigation region that a layout template docks at the bottom edge of the view below its main content, such as a mobile tab bar organism. (propNaming[] · skills/_shared/prop-naming.json)
- brand-monogram: monogram; approved; AppIcon; The one or two visible characters that identify a product in a compact brand mark. (propNaming[] · skills/_shared/prop-naming.json)
- card-link-action-label: actionLabel; approved; ArticleFeature; Visible text of a whole-card link's action affordance, rendered as paint and text only because the card element is the single link. (propNaming[] · skills/_shared/prop-naming.json)
- carousel-track-layout: trackLayout; approved; Carousel; Layout and scrollbar presentation of a carousel scrolling track. (propNaming[] · skills/_shared/prop-naming.json)
- character-counter: counter; approved; Field; Current length and maximum length of a text control, shown as a visible counter that changes tone when exceeded. (propNaming[] · skills/_shared/prop-naming.json)
- checked-change: onCheckedChange; approved; Checkbox, Switch; Notification of a user-driven change of a binary or mixed checked state, receiving the next checked state. (propNaming[] · skills/_shared/prop-naming.json)
- choice-options: options; approved; ChipGroup, ColorSwatchGroup, RadioGroup, Select, SelectTile; Ordered list of selectable options, each with a value, a visible text label and optional per-option disabled state; item shape is component-specific. (propNaming[] · skills/_shared/prop-naming.json)
- choreography-zone-table: zoneTable; approved; ; Ordered scroll-choreography zone table. (propNaming[] · skills/_shared/prop-naming.json)
- clock-initialization-message: initializingText; approved; Countdown; Readable placeholder while a time-based display has not yet sampled its client clock. (propNaming[] · skills/_shared/prop-naming.json)
- close-auto-focus: onCloseAutoFocus; approved; DialogContent, PopoverContent; Callback invoked before Popover or DialogContent returns focus on close. (propNaming[] · skills/_shared/prop-naming.json)
- collapsed-change: onCollapsedChange; approved; Sidebar; Notification requesting the next boolean rail state after toggle activation. (propNaming[] · skills/_shared/prop-naming.json)
- collapsed-state: collapsed; approved; Sidebar; Controlled boolean state of a panel that switches between full presentation and an icon rail while keeping navigation available. (propNaming[] · skills/_shared/prop-naming.json)
- collection-filtering: filtering; approved; CommandPalette; Whether a searchable collection filters its consumer-supplied entries with its built-in matcher or renders them unchanged because the consumer already filtered them. (propNaming[] · skills/_shared/prop-naming.json)
- collection-items: items; approved; Breadcrumb, CalendarGrid, Carousel, CommandPalette, FooterNavigation, GaugeGroup, LanguageSwitcher, Menu, MenuSubmenuItem, NavList, ProjectCardCode, ProjectCardTags, SectionNav, SocialLinks, TabBar, Tabs, TerminalCardList, Timeline, TopBar; Ordered data describing the entries a composite component renders, such as tabs, menu entries or navigation links; the entry shape is component-specific. (propNaming[] · skills/_shared/prop-naming.json)
- committed-value-change: onValueCommit; approved; Slider; Notification of the final value when the user ends a continuous interaction such as a drag or a keyboard step. (propNaming[] · skills/_shared/prop-naming.json)
- compact-presentation: compact; approved; SearchTrigger; Shows the compact icon-only presentation of a labelled launcher while retaining its accessible name and activation behavior. (propNaming[] · skills/_shared/prop-naming.json)
- condition-description: stateText; approved; Gauge, GaugeGroupRing; Visible non-color text describing the selected condition of a Gauge magnitude or independent GaugeGroup ring. (propNaming[] · skills/_shared/prop-naming.json)
- consumer-selected-condition: state; approved; Gauge, GaugeGroupRing, Pixel, StatusDot; The consumer-selected interpretation of a measurement or position marker; values and domain are component-specific, independent of automatic thresholds. (propNaming[] · skills/_shared/prop-naming.json)
- container-edge-placement: edge; approved; ProgressBar; Pins a thin decorative-or-status strip to the bottom edge of its positioned container, spanning its full width. (propNaming[] · skills/_shared/prop-naming.json)
- content-description: description; approved; AlertDialogContent, ArticleFeature, DialogContent, EmptyState; Optional visible short plain text that explains the content or purpose of its element, rendered next to its title (propNaming[] · skills/_shared/prop-naming.json)
- content-detail: detail; approved; ArticleFeature; Short visible factual detail shown beside a content unit's context label, such as reading time or publication date; never an accessible description and never a control prop. (propNaming[] · skills/_shared/prop-naming.json)
- content-metadata: metadata; approved; DetailHeader; Ordered label/value facts about a content unit, rendered as a description list. (propNaming[] · skills/_shared/prop-naming.json)
- content-tags: tags; approved; DetailHeader; Ordered short classification labels of a content unit, rendered as non-interactive pills. (propNaming[] · skills/_shared/prop-naming.json)
- control-label-wrap: labelWrap; approved; Button, Tabs; Whether a control permits its visible label to wrap, including inside long unbroken words. (propNaming[] · skills/_shared/prop-naming.json)
- corner-badge-icon: badgeIcon; approved; Indicator; System glyph shown in a small decorative badge overlaid on a corner of the component, such as the network of a channel avatar. (propNaming[] · skills/_shared/prop-naming.json)
- corner-radius: radius; approved; Pressable, Surface; Preset corner radius of a container, mapped to radius tokens. (propNaming[] · skills/_shared/prop-naming.json)
- cover-badge: coverBadge; approved; ArticleFeatureCover, TipCard; Short non-interactive category or flag annotation rendered as a Badge over or beside a media cover or poster, outside selectable-option semantics. (propNaming[] · skills/_shared/prop-naming.json)
- cross-axis-alignment: alignItems; approved; Cluster, Grid, Stack; Alignment of a layout container's children along its cross axis. (propNaming[] · skills/_shared/prop-naming.json)
- deadline-expiration: onExpire; approved; Countdown; Notification that the client observed a countdown deadline reached, receiving the expired instant in Unix epoch milliseconds. (propNaming[] · skills/_shared/prop-naming.json)
- deadline-instant: deadline; approved; Countdown; Absolute instant at which a countdown reaches zero, expressed as Unix epoch milliseconds. (propNaming[] · skills/_shared/prop-naming.json)
- decorative-center-content: center; approved; Gauge, GaugeGroup; Optional decorative, non-interactive content inside a Gauge ring or GaugeGroup's shared innermost hole. (propNaming[] · skills/_shared/prop-naming.json)
- decorative-cover-mark: coverMark; approved; ArticleFeatureCover; One noninteractive decorative artwork element beside the generative cover word, never replacement media, a badge or a source of meaning. (propNaming[] · skills/_shared/prop-naming.json)
- decorative-cover-word: coverWord; approved; ArticleFeatureCover; Oversized decorative word rendered as visual identity inside a media cover region and hidden from assistive technology. (propNaming[] · skills/_shared/prop-naming.json)
- decorative-index: index; approved; ProjectCard; Decorative editorial identifier for a content card, not a collection position or selection state. (propNaming[] · skills/_shared/prop-naming.json)
- decorative-separation: decorative; approved; Divider, GaugeGroup; Whether passive visual decoration is hidden from assistive technology rather than exposed as meaningful content, such as a separator beside text or a measurement diagram inside a named action. (propNaming[] · skills/_shared/prop-naming.json)
- dialog-action-placement: actionsPlacement; proposed; DialogContent; Select where a Dialog sheet renders its existing consumer-supplied actions. (propNaming[] · skills/_shared/prop-naming.json)
- dialog-header-layout: headerLayout; approved; AlertDialogContent, DialogContent; The arrangement of the title line and description in DialogContent and AlertDialogContent. (propNaming[] · skills/_shared/prop-naming.json)
- dialog-overlay-scope: overlayScope; approved; AlertDialogContent, DialogContent; The layout boundary of a Dialog or AlertDialog modal overlay grid. (propNaming[] · skills/_shared/prop-naming.json)
- dialog-title-overflow: titleOverflow; proposed; DialogContent; Select whether a Dialog sheet's visible owned title remains unchanged or is limited to two lines without changing its string. (propNaming[] · skills/_shared/prop-naming.json)
- disclosure-motion: motion; approved; CollapsibleTrigger; Opt out of movement on a disclosure trigger and its decorative caret. (propNaming[] · skills/_shared/prop-naming.json)
- disclosure-presence: presence; approved; CollapsibleContent; Lifetime of a disclosed subtree when its disclosure is closed. (propNaming[] · skills/_shared/prop-naming.json)
- dismiss-label: dismissLabel; approved; CommandPalette, DialogContent, Toast, TopBarMobileNavigation; Localizable accessible name of a component's built-in close or dismiss control. (propNaming[] · skills/_shared/prop-naming.json)
- drop-target-label: dropLabel; approved; Dropzone; Visible text a drop target shows while compatible items are dragged over it. (propNaming[] · skills/_shared/prop-naming.json)
- effect-profile: profile; approved; ; A named preset of engine parameters for a decorative effect layer. (propNaming[] · skills/_shared/prop-naming.json)
- effect-progress: progress; approved; ; Consumer-supplied normalized local progress used to evaluate a decorative effect scene. (propNaming[] · skills/_shared/prop-naming.json)
- effect-scene: scene; approved; ; A named pose family of a decorative effect, optionally evaluated at consumer-supplied local progress. (propNaming[] · skills/_shared/prop-naming.json)
- end-items: endItems; approved; ; Ordered secondary entries that a navigation region pins to its end, visually separated from its main collection, with the same entry shape as that region's items. (propNaming[] · skills/_shared/prop-naming.json)
- entrance-delay: delay; approved; ; A finite nonnegative entrance delay in milliseconds. (propNaming[] · skills/_shared/prop-naming.json)
- entry-action-select: onSelect; approved; Menu, NavListAction; per-entry activation callback for an action entry with no destination (propNaming[] · skills/_shared/prop-naming.json)
- expired-deadline-message: expiredText; approved; Countdown; Visible text explaining that a countdown's target instant has been reached. (propNaming[] · skills/_shared/prop-naming.json)
- external-links: links; approved; DetailHeader; Ordered external destinations related to a content unit, each opened in a new browsing context. (propNaming[] · skills/_shared/prop-naming.json)
- field-aside: aside; approved; Field; Consumer-supplied rich secondary description for one form control, independent of validation. (propNaming[] · skills/_shared/prop-naming.json)
- field-error: error; approved; Field, ShortcutRecorder; Consumer-supplied validation message that marks the form control invalid and is linked to it as its description. (propNaming[] · skills/_shared/prop-naming.json)
- field-guidance-tone: hintTone; proposed; Field; Consumer-selected semantic treatment of a Field hint subordinate to the existing error-message precedence and invalidity contract. (propNaming[] · skills/_shared/prop-naming.json)
- field-hint: hint; approved; Field; Muted help text shown with a form control and linked to it as its description. (propNaming[] · skills/_shared/prop-naming.json)
- field-message-content: children; proposed; FieldMessage; Consumer-authored content shown as one form-control annotation: ReactNode for description, plain text for semantic tones. (propNaming[] · skills/_shared/prop-naming.json)
- figure-caption: figureCaption; approved; PreviewFrame; Optional visible plain-text caption of a non-image figure, such as a preview canvas or diagram, rendered as its native figcaption. (propNaming[] · skills/_shared/prop-naming.json)
- files-received: onFiles; approved; Dropzone; Notification carrying the files the user picked, dropped or pasted into a file target. (propNaming[] · skills/_shared/prop-naming.json)
- files-rejected: onFilesRejected; approved; AttachmentField; Notification carrying the files a file field refused to attach, each with the rule it broke. (propNaming[] · skills/_shared/prop-naming.json)
- filled-glyph: filled; approved; Icon; Renders a stroke glyph with a solid currentColor fill in addition to its stroke. (propNaming[] · skills/_shared/prop-naming.json)
- flag-country-code: code; proposed; Flag; Lowercase country code identifying one flag in the component's closed artwork set. (propNaming[] · skills/_shared/prop-naming.json)
- floating-align: align; approved; Menu, PopoverContent; Alignment of floating content along the chosen side of its trigger (start, center or end) before collision handling. (propNaming[] · skills/_shared/prop-naming.json)
- floating-side: side; approved; Menu, PopoverContent, Tooltip; The preferred side of the trigger where floating content is placed before collision handling. (propNaming[] · skills/_shared/prop-naming.json)
- grid-columns: columnCount; approved; Grid; Number of equal-width columns of a grid layout container. (propNaming[] · skills/_shared/prop-naming.json)
- grid-item-row-span: rowSpan; approved; GridItem; Number of implicit grid rows that one item of a grid layout container occupies. (propNaming[] · skills/_shared/prop-naming.json)
- grid-item-span: span; approved; GridItem; Number of grid columns that one item of a grid layout container occupies. (propNaming[] · skills/_shared/prop-naming.json)
- group-caption: caption; approved; SocialLinks; Optional visible contextual text accompanying a grouped collection, distinct from its accessible-name input. (propNaming[] · skills/_shared/prop-naming.json)
- guide-zones: zones; approved; PreviewFrame; Ordered, labelled, non-interactive guide rectangles drawn over a preview canvas in percentages of its size, each showing which area a device or context displays. (propNaming[] · skills/_shared/prop-naming.json)
- header-status-text: statusText; approved; DialogContent; Short visible plain-text note shown beside a panel's heading that reports the current state of its content, such as a saved draft. (propNaming[] · skills/_shared/prop-naming.json)
- heading-eyebrow: eyebrow; approved; ArticleFeature, ChapterBreak, Closing, CommunityCard, DetailHeader, Hero, LabStage, PageHeader, ProjectCard, SectionHeader, SectionPanel; Short contextual text rendered before a component's primary heading. (propNaming[] · skills/_shared/prop-naming.json)
- heading-id: titleId; approved; SectionHeader; Consumer-supplied DOM ID of a composite component's heading, distinct from the composite root's native id. (propNaming[] · skills/_shared/prop-naming.json)
- heading-level: level; approved; ArticleFeature, CalendarGrid, ChapterBreak, Closing, CommunityCard, DetailHeader, EmptyState, FooterNavigation, Heading, Hero, LabStage, ListItemTitle, ModuleCard, NowCard, PageHeader, ProjectCard, SectionHeader, SectionPanel, TipCard; Native semantic rank of a rendered heading, independent of its visual typography. (propNaming[] · skills/_shared/prop-naming.json)
- heading-title: title; approved; AlertDialogContent, ArticleFeature, ChapterBreak, Closing, CommunityCard, DetailHeader, DialogContent, EmptyState, Hero, LabStage, ModuleCard, NowCard, PageHeader, ProjectCard, SectionHeader, SectionPanel, TipCard, TopBarMobileNavigation; Visible primary heading text identifying a page, section or content unit. (propNaming[] · skills/_shared/prop-naming.json)
- heading-title-variant: titleVariant; approved; ChapterBreak, Closing, Hero, LabStage; Display-title typography recipe of the heading slot a composite component owns, chosen from the Heading recipes that component supports. (propNaming[] · skills/_shared/prop-naming.json)
- host-fill: fill; approved; Panel, Tabs; Opt in to filling a definite-height host's block size, with fixed chrome and an internal native scrolling region; absence keeps content-sized height. (propNaming[] · skills/_shared/prop-naming.json)
- icon-glyph-name: name; approved; Icon; Identifier of the glyph that the Icon component draws from the closed system icon set. (propNaming[] · skills/_shared/prop-naming.json)
- icon-placement: iconPosition; approved; Button; Which side of the visible label a component's decorative icon slot is rendered on. (propNaming[] · skills/_shared/prop-naming.json)
- identity-image-source: src; approved; AppIcon; The consumer-supplied source of an image identifying an application or other entity. (propNaming[] · skills/_shared/prop-naming.json)
- image-caption: imageCaption; approved; PhotoFrame; Optional plain-text caption associated with one image figure, providing context or accurately supplied credit separately from the image's alternative text. (propNaming[] · skills/_shared/prop-naming.json)
- image-caption-placement: captionPlacement; approved; PhotoFrame; Placement of the existing native image caption below the media or over its logical lower edge. (propNaming[] · skills/_shared/prop-naming.json)
- image-fit: fit; approved; PhotoFrame; How a replaced image is scaled inside its already-reserved viewport: fill and crop (cover) or show whole and letterbox (contain). (propNaming[] · skills/_shared/prop-naming.json)
- image-focal-point: focalPoint; approved; PhotoFrame, TipCard; A supported alignment preset that selects which area of a cover-cropped image is prioritized within its reserved viewport. (propNaming[] · skills/_shared/prop-naming.json)
- indicator-count: count; approved; Indicator; Supplementary item total represented by a passive marker anchored to consumer content. (propNaming[] · skills/_shared/prop-naming.json)
- indicator-count-cap: max; approved; Indicator; Display overflow threshold for a passive supplementary item-count marker, not a validation limit on the underlying count. (propNaming[] · skills/_shared/prop-naming.json)
- initial-uncontrolled-collapsed: defaultCollapsed; approved; Sidebar; Initial boolean rail state of an uncontrolled collapsible panel, read once. (propNaming[] · skills/_shared/prop-naming.json)
- initial-uncontrolled-open: defaultOpen; approved; AlertDialog, Collapsible, CommandPalette, Dialog, Menu, NavList, Popover, SectionNav; Initial visibility of an uncontrolled disclosure, floating or transient component. (propNaming[] · skills/_shared/prop-naming.json)
- initial-uncontrolled-pressed: defaultPressed; approved; Chip, Toggle; Initial pressed state of an uncontrolled toggle control. (propNaming[] · skills/_shared/prop-naming.json)
- initial-uncontrolled-sort: defaultSort; approved; Table; Initial sort state of a collection that manages its sort internally, or null for the supplied order. (propNaming[] · skills/_shared/prop-naming.json)
- initial-uncontrolled-value: defaultValue; approved; AttachmentField, Carousel, ChipGroup, RadioGroup, Select, SelectTile, ShortcutRecorder, Slider, Table, Tabs; The initial value of an uncontrolled interactive component. (propNaming[] · skills/_shared/prop-naming.json)
- inline-caption-layout: inline; approved; SocialLinks; Whether a collection's visible caption and its content share a wrapping row instead of being stacked vertically. (propNaming[] · skills/_shared/prop-naming.json)
- inner-padding: padding; approved; CollapsibleContent, DialogContent, Surface; Preset inner spacing between a container's edge and its content, mapped to spacing tokens. (propNaming[] · skills/_shared/prop-naming.json)
- interaction-drag-rotate: dragRotate; approved; ; Whether the user may drag a decorative effect to rotate it away from its scene pose before it springs back. (propNaming[] · skills/_shared/prop-naming.json)
- interaction-flip-gesture: flip; approved; ; Whether the user may toggle a decorative effect’s 180° presentation through a flip gesture. (propNaming[] · skills/_shared/prop-naming.json)
- interaction-interactive-mode: interactive; approved; ; Whether a decorative component switches from its decorative posture to a focusable, announced interactive posture. (propNaming[] · skills/_shared/prop-naming.json)
- interaction-modality: modal; approved; Popover; Whether an open floating dialog restricts focus, assistive-technology access and pointer interaction to its own content instead of allowing interaction with the surrounding page. (propNaming[] · skills/_shared/prop-naming.json)
- interaction-pose-change: onPoseChange; approved; ; Notification of a user-driven decorative-effect pose change, reported in component-specific units. (propNaming[] · skills/_shared/prop-naming.json)
- interactive-value-change: onValueChange; approved; AttachmentField, Carousel, ChipGroup, ColorSwatchGroup, RadioGroup, Select, SelectTile, ShortcutRecorder, Slider, Table, Tabs; Notification of a user-driven value change in an interactive component. (propNaming[] · skills/_shared/prop-naming.json)
- isotipo-placement: isotipoPlacement; approved; ; Select whether HomeTemplate travels between measured isotipo slots or keeps the mark in the selected slot with a scroll-independent base pose. (propNaming[] · skills/_shared/prop-naming.json)
- item-presentation-status: status; approved; CalendarGridEntry, ListItem, ModuleCard; Data state of the represented entity, such as lifecycle or availability. (propNaming[] · skills/_shared/prop-naming.json)
- keyboard-shortcut-hint: shortcut; approved; CommandPaletteItem, MenuEntry, SearchTrigger; Display-only text showing a keyboard combination associated with an action; it does not register or parse a binding. (propNaming[] · skills/_shared/prop-naming.json)
- label-layout: layout; approved; Field; Arrangement of a control and its label: label stacked above the control, or the control beside its label in one row. (propNaming[] · skills/_shared/prop-naming.json)
- layer-opacity: opacity; approved; ; The opacity of a decorative effect layer, a number from 0 to 1. (propNaming[] · skills/_shared/prop-naming.json)
- layout-collapse-below: collapseBelow; approved; Grid; Viewport width in CSS pixels at and below which a layout container drops to a single column; above it the container keeps its columns. (propNaming[] · skills/_shared/prop-naming.json)
- layout-gap: gap; approved; Cluster, Grid, SocialLinks, Stack; Token-backed spacing between adjacent children of a layout container, including row and column gaps when it wraps. (propNaming[] · skills/_shared/prop-naming.json)
- layout-orientation: orientation; approved; Divider, RadioGroup; Main axis of a component's items or of a semantic separator; an interactive collection's arrow-key navigation follows that axis. (propNaming[] · skills/_shared/prop-naming.json)
- leading-icon: icon; approved; Badge, Button, Chip, ChipGroupOption, CommandPaletteItem, EmptyState, FieldMessage, IconButton, Input, LanguageSwitcherItem, MenuEntry, ModuleCard, NavList, NavListAction, Notice, SocialLinkItem, TabBarItem, Timeline, Toast, Toggle; Optional decorative icon rendered beside a component's text label (before it by default) and hidden from assistive technology. Button alone may place this icon before or after its label, after it by default. Toggle alone also accepts a required decorative icon as its sole visible content, with a required accessible label. IconButton alone requires one decorative ReactElement icon, named separately by its required label. (propNaming[] · skills/_shared/prop-naming.json)
- leading-status-badge: statusBadge; approved; NowCard, ProjectCard; Optional consumer-supplied non-interactive status node rendered before a component primary heading. (propNaming[] · skills/_shared/prop-naming.json)
- leading-status-presentation: statusPresentation; approved; NowCard; How a heading-owning card presents its leading status slot: the supplied node at its content width, or a full-width status band that the card paints around it. (propNaming[] · skills/_shared/prop-naming.json)
- line-particle-direction: lineDirection; approved; ; Screen-space movement direction of the line particle family. (propNaming[] · skills/_shared/prop-naming.json)
- live-presentation: live; approved; SelectTileOption; Marks the represented option as currently on air, independently of whether it is selected, with a required readable live-state annotation. (propNaming[] · skills/_shared/prop-naming.json)
- localized-messages: messages; approved; AppShell, AttachmentField, CalendarGrid, Carousel, CommandPalette, DetailHeader, MeterRow, ModuleCard, Pagination, ShortcutRecorder, Sidebar, TabBar, Table, Timeline, WebTemplate; Optional, component-specific overrides for localizable built-in text and text formatters. (propNaming[] · skills/_shared/prop-naming.json)
- main-axis-distribution: justifyContent; approved; Cluster, Stack; Distribution of a layout container's children along its main axis when free space is available. (propNaming[] · skills/_shared/prop-naming.json)
- max-file-bytes: maxFileBytes; approved; AttachmentField; Largest allowed size, in bytes, of one file accepted by a file field; a file of exactly this size is accepted. (propNaming[] · skills/_shared/prop-naming.json)
- max-file-count: maxFiles; approved; AttachmentField; Largest number of files a file field holds at once, counting those already attached; further files are rejected. (propNaming[] · skills/_shared/prop-naming.json)
- measurement-text-equivalent: valueText; approved; Gauge, GaugeGroupRing, MeterRow, ProgressBar, Slider; A contextual text equivalent of a normalized displayed magnitude or determinate task-progress value. (propNaming[] · skills/_shared/prop-naming.json)
- menu-entry-kind: kind; approved; MenuEntry, NavList; The kind of a data-driven menu or navigation entry: action, destination link, separator, group label or submenu. (propNaming[] · skills/_shared/prop-naming.json)
- message-summary: summary; approved; Notice, Toast; Short required lead sentence of a status message, shown first and emphasized, that states the situation in words. (propNaming[] · skills/_shared/prop-naming.json)
- modal-action-pending: pending; approved; AlertDialog, Dialog; A consumer-declared action is in flight for a modal, temporarily locking its owned dismissal controls. (propNaming[] · skills/_shared/prop-naming.json)
- move-intent: onMove; approved; CalendarGrid; Notification that the user asked to relocate an existing item to another position, such as another calendar date, receiving the item and the target position; the consumer applies or rejects the move and re-renders. (propNaming[] · skills/_shared/prop-naming.json)
- native-scrollbar-visibility: hideScrollbar; proposed; Carousel; Visually hide a native scrollbar without removing the scroll container or its scrolling behavior. (propNaming[] · skills/_shared/prop-naming.json)
- navigation-intent: onNavigate; approved; Breadcrumb, CalendarGrid, Menu, NavList, Pagination, SectionNav, TabBar, TopBar; Notification that the user activated a link entry rendered by the component, with the entry and the originating event; preventing the event's default lets a client-side router handle the navigation. (propNaming[] · skills/_shared/prop-naming.json)
- new-tab-navigation: external; approved; Chip, Link, SocialLinkItem; The link opens its destination in a new browsing context with safe rel values and an external cue. (propNaming[] · skills/_shared/prop-naming.json)
- new-tab-notice: newTabText; approved; Chip, DetailHeader, Link, SocialLinks; Readable text announcing that a link opens in a new tab, rendered for assistive technology. (propNaming[] · skills/_shared/prop-naming.json)
- numeric-display-help: help; approved; MeterRow; Persistent plain-text guidance or context describing a non-interactive numeric display, linked to its semantic indicator when one is present. (propNaming[] · skills/_shared/prop-naming.json)
- open-change: onOpenChange; approved; AlertDialog, Collapsible, CommandPalette, Dialog, Menu, NavList, Popover, SectionNav; Notification requesting the next boolean open state after a supported user interaction or component-owned timer. (propNaming[] · skills/_shared/prop-naming.json)
- open-state: open; approved; AlertDialog, Collapsible, CommandPalette, Dialog, Menu, NavList, Popover, SectionNav; Controlled visibility of a component's disclosed, floating or transient content, such as a collapsible group, panel or notification. (propNaming[] · skills/_shared/prop-naming.json)
- option-metadata: meta; approved; SelectTileOption; Short visible supplementary detail about an option, rendered below its label and available as its accessible description. (propNaming[] · skills/_shared/prop-naming.json)
- page-count: pageCount; approved; Pagination; Total number of pages of a paginated collection, supplied by the consumer. (propNaming[] · skills/_shared/prop-naming.json)
- page-href: getHref; approved; Pagination; Function that returns the native destination URL of one page of a paginated collection; called during render with an integer page and expected to be pure. (propNaming[] · skills/_shared/prop-naming.json)
- page-top-bar-slot: topBar; approved; WebTemplate; Consumer-supplied page header region. (propNaming[] · skills/_shared/prop-naming.json)
- panel-accent-edge: accentEdge; proposed; Panel; opt in to a passive, inherited-color logical-start Panel edge (propNaming[] · skills/_shared/prop-naming.json)
- panel-footer: footer; approved; ModuleCard, PreviewFrame, Sidebar, WebTemplate; Consumer-supplied content following a component's main content. (propNaming[] · skills/_shared/prop-naming.json)
- panel-header: header; approved; Menu, WebSection; Consumer-supplied introductory content at the start of a panel or neutral section. (propNaming[] · skills/_shared/prop-naming.json)
- paused-presentation: paused; approved; Avatar; Shows the represented entity as paused or inactive with visual de-emphasis and data-state="paused". (propNaming[] · skills/_shared/prop-naming.json)
- pending-activity: loading; approved; Button, Input; The control has started an operation that is still pending; it stays focusable but cannot be activated again. (propNaming[] · skills/_shared/prop-naming.json)
- pointer-tilt: pointerTilt; approved; ; Whether a decorative effect may apply a bounded pointer-relative tilt when its motion and input policy permits it. (propNaming[] · skills/_shared/prop-naming.json)
- portal-container: container; approved; AlertDialogContent, DialogContent, Portal; The DOM node that a component's portalled content is rendered into instead of the document body. (propNaming[] · skills/_shared/prop-naming.json)
- preset-dimensions: size; approved; AppIcon, Avatar, Button, ColorSwatchGroup, Countdown, DialogContent, Gauge, GaugeGroup, Icon, IconButton, Indicator, Input, Kbd, ListItem, Logo, Notice, NowCard, ProgressBar, ProjectCard, Prose, Select, ShortcutRecorder, Skeleton, SocialLinks, Spinner, Stat, Switch, Table, Tabs, Timeline, Toggle; Component-specific dimensions from the shared SizeScale preset scale: 'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'. (propNaming[] · skills/_shared/prop-naming.json)
- pressed-change: onPressedChange; approved; Chip, Toggle; Notification of a user-driven change of a toggle control's pressed state, with the next boolean. (propNaming[] · skills/_shared/prop-naming.json)
- pressed-state: pressed; approved; Chip, Toggle; Controlled on/off pressed state of a toggle control, exposed as aria-pressed. (propNaming[] · skills/_shared/prop-naming.json)
- preview-thumbnail: thumb; approved; SelectTileOption; Decorative preview image data for a selectable option whose identity is already supplied by its visible label. (propNaming[] · skills/_shared/prop-naming.json)
- primary-value: value; approved; AttachmentField, Carousel, CarouselItem, ChipGroup, ChipGroupOption, ColorSwatchGroup, ColorSwatchGroupOption, Gauge, GaugeGroupRing, MeterRow, Pagination, ProgressBar, RadioGroup, SectionNav, Select, SelectTile, SelectTileOption, ShortcutRecorder, Slider, Stat, StepMeter, Table, Tabs; The selected value or displayed measurement; domain and type are component-specific. (propNaming[] · skills/_shared/prop-naming.json)
- product-identity: product; approved; Sidebar; Identity of a product or application presented by a structural region: a consumer-supplied node, its visible and accessible name, and an optional home destination. (propNaming[] · skills/_shared/prop-naming.json)
- progress-fill-color: color; proposed; GaugeGroupRing, ProgressBar; Overrides only the filled portion of a progress bar or independent measurement arc with a validated opaque six-digit sRGB hex series color. (propNaming[] · skills/_shared/prop-naming.json)
- quotation-source: source; approved; PullQuote; Visible attribution or contextual source caption accompanying a quotation, outside the quoted passage. (propNaming[] · skills/_shared/prop-naming.json)
- quotation-text: text; approved; PullQuote; Main plain-text passage reproduced as a quotation, excluding separate attribution and optional trailing accent text. (propNaming[] · skills/_shared/prop-naming.json)
- recording-duration-text: durationText; approved; LiveBandVod; Optional localized display text giving the total length of a recording. (propNaming[] · skills/_shared/prop-naming.json)
- recording-thumbnail: thumbnail; approved; LiveBandVod; Image descriptor for the preview of a linked recording. (propNaming[] · skills/_shared/prop-naming.json)
- render-mode: mode; approved; Chip; The semantic role and rendered element of a component whose behavior differs per role, when the role is not a visual treatment. (propNaming[] · skills/_shared/prop-naming.json)
- results-busy: busy; approved; CommandPalette; The consumer is refreshing a collection's results; the component shows its loading message, marks the collection aria-busy and announces the pending state. (propNaming[] · skills/_shared/prop-naming.json)
- ring-density: density; proposed; GaugeGroup; Selects the radial spacing between concentric measurement rings without changing the diagram diameter or stroke. (propNaming[] · skills/_shared/prop-naming.json)
- root-element-ref: ref; approved; ; React 19 ref prop attached to a component's root element. (propNaming[] · skills/_shared/prop-naming.json)
- row-selection: selectable; approved; Table; Enables the component-owned multiple row selection controls of a data collection, including a select-all control. (propNaming[] · skills/_shared/prop-naming.json)
- rule-reference: rule; approved; ; Short code or letter of the review rule that flagged a piece of content, shown next to it. (propNaming[] · skills/_shared/prop-naming.json)
- safe-area-guide: safeArea; approved; PreviewFrame; Whether a fixed-ratio preview canvas shows a decorative inset rectangle marking the area safe from edge cropping on output devices. (propNaming[] · skills/_shared/prop-naming.json)
- scene-media: media; approved; ChapterBreak, Closing, Hero, LabStage, WebSection; Consumer-supplied media content in a component, including scene media and neutral section media. (propNaming[] · skills/_shared/prop-naming.json)
- scene-social: social; approved; Hero, WebSection; Consumer-supplied social content in a scene or neutral section. (propNaming[] · skills/_shared/prop-naming.json)
- scroll-track-coverflow: coverflow; proposed; Carousel; Opt into a rail's scroll-linked 3D presentation of neighboring items around its flat current item. (propNaming[] · skills/_shared/prop-naming.json)
- scroll-track-edge-fade: fadeEdges; proposed; Carousel; Opt in to a decorative alpha fade at both horizontal edges of a native scrolling track. (propNaming[] · skills/_shared/prop-naming.json)
- search-query-change: onQueryChange; approved; CommandPalette; Notification carrying the next search text after each user edit of a component's built-in search field. (propNaming[] · skills/_shared/prop-naming.json)
- section-content-wrap: wrap; approved; Footer, SectionShell; Whether a section frame or the site footer supplies its own centered content wrapper. (propNaming[] · skills/_shared/prop-naming.json)
- section-height: height; approved; SectionShell; A finite policy for reserving a viewport minimum or sizing a section to its content. (propNaming[] · skills/_shared/prop-naming.json)
- section-lede: lede; approved; ChapterBreak, Closing, DetailHeader, Hero, LabStage, PageHeader, SectionHeader; Optional introductory paragraph accompanying a section heading. (propNaming[] · skills/_shared/prop-naming.json)
- section-register: register; approved; Footer, SectionShell; The combined visual register selected for a section frame or for the site footer; values and recipes are component-specific. (propNaming[] · skills/_shared/prop-naming.json)
- selection-cardinality: type; approved; ChipGroup, SelectTile; Whether a value-selection group allows at most one selected option or multiple selected options. (propNaming[] · skills/_shared/prop-naming.json)
- selection-placeholder: placeholder; approved; Select; Hint text shown in a choice control while no value is selected; not the accessible name or a default value. (propNaming[] · skills/_shared/prop-naming.json)
- shell-label: shell; approved; TerminalCardBar; Optional supplied shell-name label in terminal-card header chrome. (propNaming[] · skills/_shared/prop-naming.json)
- side-navigation: sideNavigation; approved; AppShell; Consumer-supplied primary navigation region that a layout template docks beside its main content, such as a sidebar or compact rail organism. (propNaming[] · skills/_shared/prop-naming.json)
- signal-pulse: pulse; approved; Skeleton, StatusDot; Whether a decorative signal indicator or placeholder plays its pulse animation; reduced-motion preferences always stop it. (propNaming[] · skills/_shared/prop-naming.json)
- single-line-text-truncation: truncate; approved; Text; Opt in to visually eliding overflowing text to one line without removing its underlying content. (propNaming[] · skills/_shared/prop-naming.json)
- slot-composition: asChild; approved; AlertDialogAction, AlertDialogCancel, AlertDialogTrigger, ArticleFeature, Button, Cluster, DialogClose, DialogTrigger, Grid, GridItem, IconButton, Link, ListItem, PopoverClose, PopoverTrigger, Pressable, Stack, Surface, Text, VisuallyHidden; Render the component's behavior and styling onto its single child element through Radix Slot instead of its default element. (propNaming[] · skills/_shared/prop-naming.json)
- sort-change: onSortChange; approved; Table; Notification that the user requested a different sort column or direction, receiving the next sort state. (propNaming[] · skills/_shared/prop-naming.json)
- square-particle-direction: squareDirection; approved; ; Screen-space movement direction of the square particle family. (propNaming[] · skills/_shared/prop-naming.json)
- step-count: steps; approved; StepMeter; Total number of discrete steps of a stepped scale. (propNaming[] · skills/_shared/prop-naming.json)
- surface-elevation: elevation; approved; Surface; The elevation treatment of a material surface. (propNaming[] · skills/_shared/prop-naming.json)
- surface-material-tone: tone; approved; AlertDialogContent, Badge, Countdown, FieldMessage, Heading, Indicator, MenuEntry, ModuleCard, NavList, Notice, Panel, PreviewFrame, Prose, PullQuote, SectionHeader, Surface, Tabs, TerminalCardRow, Text, Timeline, Toast; A component's color role; supported colors are component-specific. (propNaming[] · skills/_shared/prop-naming.json)
- tab-list-full-width: fullWidth; approved; Tabs; Whether a segmented tab list fills available width and distributes triggers equally. (propNaming[] · skills/_shared/prop-naming.json)
- table-cell-vertical-alignment: verticalAlign; proposed; Table; Vertical position of content within native table body cells. (propNaming[] · skills/_shared/prop-naming.json)
- table-columns: columns; approved; Table; Ordered column definitions of a data table, each with a stable id, header text and an accessor that renders the cell for a consumer-defined row; the column shape is component-specific. (propNaming[] · skills/_shared/prop-naming.json)
- table-rows: rows; approved; Table; Consumer-defined row records of a data table, each identified by a stable unique id; the component reads only the id and the column accessors, never the product schema. (propNaming[] · skills/_shared/prop-naming.json)
- table-sort: sort; approved; Table; Controlled sort state of a collection: the sorted column id and direction, or null for the supplied order. (propNaming[] · skills/_shared/prop-naming.json)
- terminal-caret: caret; approved; TerminalCardRow; Whether a terminal display row renders a decorative cursor after its value. (propNaming[] · skills/_shared/prop-naming.json)
- thumbnail-badge: badge; approved; SelectTileOption; Short non-interactive text annotation over a thumbnail, rendered as a Badge and included in the option's accessible description. (propNaming[] · skills/_shared/prop-naming.json)
- time-unit-labels: units; approved; Countdown; Ordered localized labels for the day, hour, minute and second columns of a remaining-time display. (propNaming[] · skills/_shared/prop-naming.json)
- tooltip-content: content; approved; Tooltip, WebTemplate; Consumer-supplied content for a component's owned content region. (propNaming[] · skills/_shared/prop-naming.json)
- top-bar-content-width: contentWidth; approved; TopBar; A constrained or full-width inner row that retains gutters in both modes. (propNaming[] · skills/_shared/prop-naming.json)
- top-bar-end-mobile-placement: endPlacement; approved; TopBarMobileNavigation; Placement of TopBar's existing End content in the compact branch. (propNaming[] · skills/_shared/prop-naming.json)
- top-bar-initial-background: initialBackground; approved; TopBar; The initial transparent or solid backing before scrolling, overridden by scroll or explicit state. (propNaming[] · skills/_shared/prop-naming.json)
- top-bar-mobile-navigation: mobileNavigation; approved; TopBar; Opt-in configuration for TopBar's own compact destination navigation. (propNaming[] · skills/_shared/prop-naming.json)
- trailing-actions: actions; approved; AlertDialogContent, Carousel, CollapsibleHeader, Countdown, DialogContent, EmptyState, ModuleCard, Notice, PageHeader, PreviewFrame, Tabs, Toast, WebSection; Consumer-supplied action content in a component or neutral section. (propNaming[] · skills/_shared/prop-naming.json)
- trailing-arrow: arrow; approved; Link; Whether a link shows its trailing decorative direction arrow; the glyph is derived by the component. (propNaming[] · skills/_shared/prop-naming.json)
- trailing-text-accent: accent; approved; ChapterBreak, Closing, Heading, Hero, LabStage, PullQuote, SectionHeader, Text; One optional trailing text run visually emphasized within a display phrase while remaining part of its readable content. (propNaming[] · skills/_shared/prop-naming.json)
- transient-feedback-reset-key: resetKey; approved; AttachmentField; Consumer token changes reset component-defined transient feedback without changing its value or remounting. (propNaming[] · skills/_shared/prop-naming.json)
- transient-highlight: highlighted; approved; Stat, Timeline; Consumer-controlled, temporary emphasis that draws attention to a component after its content changed. (propNaming[] · skills/_shared/prop-naming.json)
- unavailable-content-fallback: fallback; approved; Embed; Consumer-supplied content a component shows in place of its primary content while that content is unavailable or deliberately withheld. (propNaming[] · skills/_shared/prop-naming.json)
- unavailable-measurement-message: unavailableText; approved; Countdown, Gauge, GaugeGroupRing, Stat; Readable fallback when a numeric or remaining-time display is unavailable and exposes no value. (propNaming[] · skills/_shared/prop-naming.json)
- value-context: delta; approved; Stat; Short secondary text that gives context to a displayed figure, such as its latest change or why it is unavailable. (propNaming[] · skills/_shared/prop-naming.json)
- value-readout: readout; approved; Field; Visible text of a control's current value shown next to its label in an output element linked to the control. (propNaming[] · skills/_shared/prop-naming.json)
- viewport-max-height: maxHeight; approved; Table; Preset maximum block size of a component's own scroll viewport; content beyond it scrolls inside the component, and absence means no cap. (propNaming[] · skills/_shared/prop-naming.json)
- visual-treatment: variant; approved; Badge, Button, ButtonGroup, Carousel, DialogContent, Dropzone, Heading, IconButton, Indicator, Input, Label, Link, ListItem, Logo, MeterRow, ModuleCard, Panel, PhotoFrame, PreviewFrame, ProgressBar, ProjectCard, PullQuote, SectionHeader, SectionPanel, SelectTile, Skeleton, SocialLinks, Table, Tabs, Text, Textarea, Timeline, TipCard; A structural alternative within a component's responsibility. (propNaming[] · skills/_shared/prop-naming.json)
- visually-hidden-label: hideLabel; approved; Field, LanguageSwitcher, Table; Hides a required visible label visually while keeping it in the accessibility tree as the control's name. (propNaming[] · skills/_shared/prop-naming.json)
- visually-hidden-list: hideList; approved; GaugeGroup; Visually hides a passive reading list while preserving it and its per-reading semantics in the accessibility tree. (propNaming[] · skills/_shared/prop-naming.json)
- visually-hidden-value: hideValue; proposed; ColorSwatchGroup; Visually hides a current-value output while preserving it and its live announcement in the accessibility tree. (propNaming[] · skills/_shared/prop-naming.json)
- web-section-body-slot: body; approved; WebSection; Consumer-supplied body content of a neutral section. (propNaming[] · skills/_shared/prop-naming.json)
- zone-change: onZoneChange; approved; ; Notify initial/current active-zone identity changes, not per-frame progress. (propNaming[] · skills/_shared/prop-naming.json)

## Other tokens

| Name | Value | Group | Usage | Source |
| --- | --- | --- | --- | --- |
| --ambient-angle | 315 | root |  | tokens[] · packages/tokens/src/theme.css |
| --ambient-cycle | 10s | root |  | tokens[] · packages/tokens/src/theme.css |
| --ambient-glow-opacity | 0.1 | root |  | tokens[] · packages/tokens/src/theme.css |
| --ambient-line-count | 70 | root |  | tokens[] · packages/tokens/src/theme.css |
| --ambient-speed | 1 | root |  | tokens[] · packages/tokens/src/theme.css |
| --ambient-square-count | 90 | root |  | tokens[] · packages/tokens/src/theme.css |
| --ambient-square-size-max | 28px | root |  | tokens[] · packages/tokens/src/theme.css |
| --ambient-square-size-min | 6px | root |  | tokens[] · packages/tokens/src/theme.css |
| --animate-pulse | pulse 2s var(--ease-snappy) infinite | theme |  | tokens[] · packages/tokens/src/theme.css |
| --animate-spin | spin 1s linear infinite | theme |  | tokens[] · packages/tokens/src/theme.css |
| --border-width | 1px | root |  | tokens[] · packages/tokens/src/theme.css |
| --border-width-invalid | 2px | root |  | tokens[] · packages/tokens/src/theme.css |
| --bp-lg | 1260px | root |  | tokens[] · packages/tokens/src/theme.css |
| --bp-md | 960px | root |  | tokens[] · packages/tokens/src/theme.css |
| --bp-sm | 520px | root |  | tokens[] · packages/tokens/src/theme.css |
| --breakpoint-section-header-split | 860px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --container-calendar-grid-stack | 960px | theme |  | tokens[] · packages/tokens/src/theme.css |
| --container-prose | 65ch | theme |  | tokens[] · packages/tokens/src/theme.css |
| --container-quote-pull | 40ch | theme |  | tokens[] · packages/tokens/src/theme.css |
| --content-max | 1024px | root |  | tokens[] · packages/tokens/src/theme.css |
| --delay-popover | 2s | root |  | tokens[] · packages/tokens/src/theme.css |
| --effect-grid-opacity | 0.025 | root |  | tokens[] · packages/tokens/src/theme.css |
| --effect-grid-size | 32px | root |  | tokens[] · packages/tokens/src/theme.css |
| --focus-offset | 2px | root |  | tokens[] · packages/tokens/src/theme.css |
| --focus-width | 2px | root |  | tokens[] · packages/tokens/src/theme.css |
| --gutter | clamp(12.8px, 3.2vw, 32px) | root |  | tokens[] · packages/tokens/src/theme.css |
| --icon-size | 16px | root |  | tokens[] · packages/tokens/src/theme.css |
| --icon-stroke | 1.75 | root |  | tokens[] · packages/tokens/src/theme.css |
| --logo-red | #E91B35 | root |  | tokens[] · packages/tokens/src/theme.css |
| --logo-red-shade | #800C1D | root |  | tokens[] · packages/tokens/src/theme.css |
| --mask-scroll-fade-inline | linear-gradient(to right, transparent, #000), linear-gradient(#000, #000), linear-gradient(to left, transparent, #000) | root |  | tokens[] · packages/tokens/src/theme.css |
| --mask-section-fade-both | linear-gradient(180deg, transparent, #000 clamp(96px, 14vh, 180px), #000 calc(100% - clamp(96px, 14vh, 180px)), transparent) | root |  | tokens[] · packages/tokens/src/theme.css |
| --mask-section-fade-bottom | linear-gradient(0deg, transparent, #000 clamp(96px, 14vh, 180px)) | root |  | tokens[] · packages/tokens/src/theme.css |
| --mask-section-fade-top | linear-gradient(180deg, transparent, #000 clamp(96px, 14vh, 180px)) | root |  | tokens[] · packages/tokens/src/theme.css |
| --nav-height | 54.4px | root |  | tokens[] · packages/tokens/src/theme.css |
| --section-min-height | 100dvh | root |  | tokens[] · packages/tokens/src/theme.css |
| --space-0 | 0px | root |  | tokens[] · packages/tokens/src/theme.css |
| --space-1 | 3.2px | root |  | tokens[] · packages/tokens/src/theme.css |
| --space-10 | 32px | root |  | tokens[] · packages/tokens/src/theme.css |
| --space-12 | 38.4px | root |  | tokens[] · packages/tokens/src/theme.css |
| --space-14 | 44.8px | root |  | tokens[] · packages/tokens/src/theme.css |
| --space-16 | 51.2px | root |  | tokens[] · packages/tokens/src/theme.css |
| --space-2 | 6.4px | root |  | tokens[] · packages/tokens/src/theme.css |
| --space-20 | 64px | root |  | tokens[] · packages/tokens/src/theme.css |
| --space-24 | 76.8px | root |  | tokens[] · packages/tokens/src/theme.css |
| --space-3 | 9.6px | root |  | tokens[] · packages/tokens/src/theme.css |
| --space-4 | 12.8px | root |  | tokens[] · packages/tokens/src/theme.css |
| --space-5 | 16px | root |  | tokens[] · packages/tokens/src/theme.css |
| --space-6 | 19.2px | root |  | tokens[] · packages/tokens/src/theme.css |
| --space-7 | 22.4px | root |  | tokens[] · packages/tokens/src/theme.css |
| --space-8 | 25.6px | root |  | tokens[] · packages/tokens/src/theme.css |
| --spacing | var(--space-1) | inline |  | tokens[] · packages/tokens/src/theme.css |
| --tilt-max | 6deg | root |  | tokens[] · packages/tokens/src/theme.css |
