import stripTools from '../components/StripTools.tsx?raw';
import detail from '../DetailPanel.tsx?raw';
import main from '../main.tsx?raw';
import widget from '../Widget.tsx?raw';
import { describe, expect, it, vi } from 'vitest';

// Vitest stubs CSS imports; read the stylesheet rather than asserting against that stub.
const { existsSync, readdirSync, readFileSync } = await vi.importActual<{
  existsSync(path: URL): boolean;
  readdirSync(path: URL): string[];
  readFileSync(path: URL, encoding: string): string;
}>('node:fs');
const theme = readFileSync(new URL('../theme/theme.css', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

const ruleIn = (css: string, selector: string) => {
  const start = css.indexOf(`\n${selector} {`);
  if (start < 0) throw new Error(`Missing rule: ${selector}`);
  const body = css.indexOf('{', start) + 1;
  return css.slice(body, css.indexOf('}', body));
};
const rule = (selector: string) => ruleIn(theme, selector);

describe('settings sidebar icons', () => {
  it('leaves the current icon colour to NavList, so Quorb does not paint the old menu markup', () => {
    // Settings uses @egdev/ui NavList (#605): the DS paints the active item and its icon.
    expect(theme).not.toContain('.eg-menu--nav .eg-menu__item[aria-current]');
  });
});

describe('auto-hide handle contrast', () => {
  it('enlarges only the arrow and keeps its pulse stationary', () => {
    expect(theme).toMatch(/\.q-peek svg\s*\{[^}]*width: 24px; height: 24px;/);
    expect(styles).not.toContain('transform: translateY(1px)');
    expect(styles).not.toContain('transform: translateY(-1px)');
  });

  it('does not paint the handle while the native viewport is preparing or settling', () => {
    expect(styles).toContain(".dock[data-reveal='settling'] [data-peek]");
    expect(styles).toContain(".dock[data-reveal='leaving-handle'] [data-peek]");
    expect(styles).toContain('.dock[data-placement-failed]:is(');
    expect(styles).not.toMatch(/\.dock\[data-placement-failed\]\s+\[data-peek\]\s*\{/);
  });
  it('does not override the dark semicircle with the obsolete red peek stripe', () => {
    expect(theme).not.toMatch(/\.peek\s*\{[^}]*linear-gradient/);
  });
});

describe('compact banked reset placement', () => {
  it('anchors the white reset count at bottom-right without overriding the shared reset color', () => {
    const reset = rule(".q-validity--compact[data-kind='resets']");
    for (const declaration of ['top: auto;', 'left: auto;', 'right: -2px;', 'bottom: -2px;']) {
      expect(reset).toContain(declaration);
    }
    expect(reset).not.toMatch(/\bcolor\s*:/);
    expect(rule(".q-validity[data-kind='resets']").trim()).toBe('color: var(--color-primitive-white);');
    expect(rule('.q-validity')).toContain('color: var(--color-primitive-red-200);');
  });

  it('bounds only compact reset icons while preserving the expanded icon size', () => {
    const icon = rule(".q-validity--compact[data-kind='resets'] svg");
    expect(icon).toContain('width: clamp(9px, calc(var(--size) * 0.18), 12px);');
    expect(icon).toContain('height: clamp(9px, calc(var(--size) * 0.18), 12px);');
    expect(icon).toContain('flex: none;');
    expect(icon).not.toContain('100%');
    expect(rule('.q-validity svg')).toContain('width: 14px; height: 14px;');
    expect(rule('.q-validity svg')).toContain('stroke: currentColor;');
  });

  it('always anchors account numbers at top-right, even without reset credits', () => {
    const account = rule('.orb__acct');
    for (const declaration of ['right: -2px;', 'top: -2px;', 'bottom: auto;']) {
      expect(account).toContain(declaration);
    }
    expect(theme).not.toContain(".orb > .q-validity--compact[data-kind='resets'] ~ .orb__acct");
  });

  it('gives account numbers and compact resets one shared chip style', () => {
    const shared = rule(".orb__acct, .q-validity--compact[data-kind='resets']");
    for (const declaration of [
      'background: var(--color-surface-2);',
      'border: 1px solid var(--color-border-hairline-strong);',
      'color: var(--color-primitive-white);',
      'border-radius: 6px;',
      'height: clamp(14px, calc(var(--size) * 0.3), 22px);',
      'font-size: clamp(8px, calc(var(--size) * 0.18), 11px);',
      'font-weight: 700;',
      'padding: 1px 2px;',
      'box-shadow: var(--shadow-edge);',
    ])
      expect(shared).toContain(declaration);
    expect(rule('.orb__acct')).not.toMatch(/\b(?:background|border|font|font-size|height|padding)\s*:/);
  });
});

describe('consumption palette (#96)', () => {
  it('preserves the selected palette for normal rings and bars across providers', () => {
    // Los anillos del orbe y el relleno de la barra ya no se pintan por CSS:
    // van por la prop `color` (hex) del DS, resuelta en JS desde la paleta viva.
    expect(theme).not.toMatch(/\.eg-gauge__ring/);
    expect(theme).not.toMatch(/\.q-meter\[data-ring=.*\] \.eg-progress-fill/);
    // Lo que queda en CSS: las llaves de la leyenda del medidor.
    expect(rule('.q-meter__key')).toContain('var(--ring-1)');
    for (const ring of [2, 3]) {
      expect(rule(`.q-meter__key--${ring}`)).toContain(`var(--ring-${ring})`);
    }
    expect(rule('.q-meter[data-colored] .q-meter__key')).toContain('var(--meter-color)');
    expect(theme).not.toMatch(/\.eg-gauge\.is-warning\s*\{/); // foundation's amber signal stays intact
  });
});

describe('settings disclosures', () => {
  it('replaces native markers with a right-aligned chevron that rotates when open', () => {
    const summary = rule('.q-details summary');
    expect(summary).toContain('display: flex;');
    expect(summary).toContain('align-items: center;');
    expect(summary).toContain('justify-content: space-between;');
    expect(summary).toContain('gap: 12px;');
    expect(summary).toContain('list-style: none;');
    expect(rule('.q-details summary::-webkit-details-marker')).toContain('display: none;');
    const chevron = rule('.q-details summary::after');
    expect(chevron).toContain("content: '';");
    expect(chevron).toContain('width: 8px;');
    expect(chevron).toContain('height: 8px;');
    expect(chevron).toContain('flex: none;');
    expect(chevron).toContain('border-right: 2px solid currentColor;');
    expect(chevron).toContain('border-bottom: 2px solid currentColor;');
    expect(chevron).toContain('transform: rotate(45deg);');
    expect(chevron).toContain('transition: transform 200ms ease;');
    expect(rule('.q-details[open] > summary::after')).toContain('transform: rotate(225deg);');
  });

  it('provides hover feedback and a visible keyboard focus outline', () => {
    expect(rule('.q-details summary:hover')).toContain('color: var(--color-fg-default);');
    const focus = rule('.q-details summary:focus-visible');
    expect(focus).toContain('outline: 2px solid var(--color-fg-brand-hover);');
    expect(focus).toContain('outline-offset: 4px;');
  });

  it('disables chevron animation under reduced motion', () => {
    expect(theme).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*\.q-details summary::after\s*\{\s*transition:\s*none;\s*\}\s*\}/);
  });
});

// Structural guards complement computed-style checks in the browser fixture.
describe('detail panel surface (#95)', () => {
  it('invalidates cached detail geometry before an in-flight native move', () => {
    const begin = detail.indexOf('enqueue(async (current) =>');
    const invalidate = detail.indexOf('lastAppliedRef.current = null', begin);
    const move = detail.indexOf('await api.setDetailBounds(', begin);
    expect(invalidate).toBeGreaterThan(begin);
    expect(invalidate).toBeLessThan(move);
  });

  it('does not publish a detail popup until reveal reaches the open phase', () => {
    expect(widget).toMatch(/const state: DetailState \| null =\s+active[^?]*phase === 'open'/);
  });
  it('applies popup position and size atomically so its old height never covers the strip', () => {
    expect(detail).toContain('await api.setDetailBounds(physical)');
    expect(detail).not.toContain('await win.setPosition(');
    expect(detail).not.toContain('await win.setSize(');
  });
  it('uses a light foreground blur without overriding the user opacity', () => {
    for (const selector of ['.strip', '.q-panel']) {
      expect(rule(selector)).toContain('backdrop-filter: blur(6px) saturate(150%);');
      expect(rule(selector)).toContain('background-color: color-mix(in srgb, var(--color-surface-2) calc(var(--panel-alpha) * 100%), transparent);');
    }
  });
  it('overrides clipped native-popup elevation while retaining its inset edge', () => {
    expect(rule('.q-panel')).toContain('box-shadow: var(--shadow-edge-strong);');
    expect(rule('.q-panel:hover, .q-panel.is-hover')).toContain('box-shadow: var(--shadow-edge-strong);');
  });

  it('keeps the painted bands aligned with the rounded outer frame', () => {
    expect(rule('.q-panel > .q-card')).toMatch(/border-radius:\s*inherit/);
    const head = rule('.q-panel > .q-card > .q-card__head');
    expect(head).toMatch(/border-top-left-radius:\s*inherit/);
    expect(head).toMatch(/border-top-right-radius:\s*inherit/);
    const foot = rule('.q-panel .panel__foot');
    expect(foot).toMatch(/border-bottom-left-radius:\s*inherit/);
    expect(foot).toMatch(/border-bottom-right-radius:\s*inherit/);
  });

  it('clips the surface boundary without capping natural-height measurement', () => {
    expect(detail).toContain("overflow: 'hidden'");
    expect(rule('.q-panel')).toMatch(/overflow:\s*hidden/);
    expect(rule('.strip')).toMatch(/overflow:\s*hidden/);
    expect(detail).toContain('borderBoxSize');
    for (const selector of ['.q-panel', '.q-panel > .q-card > .q-card__head', '.q-panel .panel__foot']) {
      expect(rule(selector)).not.toMatch(/(?:height|max-height|clip-path)\s*:/);
    }
  });

  it('retains CSS foreground curves independently of the masked native backdrop', () => {
    expect(theme).not.toContain('data-native-rounded');
    expect(rule('.q-panel')).not.toMatch(/border-radius:\s*0/);
  });

  it('clips the native backdrop after resizing and before showing the popup', () => {
    const resize = detail.indexOf('await api.setDetailBounds(');
    const clip = detail.indexOf('await clipSurfaceSafely(');
    const show = detail.indexOf('await api.showDetail(');
    expect(resize).toBeGreaterThan(0);
    expect(clip).toBeGreaterThan(resize);
    expect(show).toBeGreaterThan(clip);
    expect(widget).toContain('usesPeekWindow(phase) ? peekRect(s, edge, textScale) : s');
    expect(widget).toContain("api.setSurfaceClip(c, !autoHide && phase === 'open')");
  });
});

// Read lazily, so a missing file fails its own test instead of the whole suite.
const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');

/** Custom properties declared in `css`; the last declaration of a name wins, as in the cascade. */
const declarations = (css: string) => {
  const out = new Map<string, string>();
  for (const [, name, value] of stripComments(css).matchAll(/(--[\w-]+)\s*:\s*([^;{}]+);/g)) out.set(name, value.trim().replace(/\s+/g, ' '));
  return out;
};

/** Class names used in the selectors of `css`; declarations, strings and at-rule preludes are skipped. */
const selectorClasses = (css: string) => {
  const names = new Set<string>();
  const source = stripComments(css)
    .replace(/url\([^)]*\)/g, '')
    .replace(/"[^"]*"|'[^']*'/g, '');
  for (const [, prelude] of source.matchAll(/([^{}]+)\{/g)) {
    if (prelude.trim().startsWith('@')) continue;
    for (const [, name] of prelude.matchAll(/\.((?:\\.|[\w-])+)/g)) names.add(name.replace(/\\(.)/g, '$1'));
  }
  return names;
};

describe('design system packages (#322)', () => {
  it('opens styles.css with the vendored tokens and component styles, before any rule', () => {
    expect(styles).toMatch(/^(?:\s*\/\*[\s\S]*?\*\/)*\s*@import "@egdev\/tokens\/tokens\.css";\s*@import "@egdev\/ui\/styles\.css";/);
  });

  it('loads styles.css first and the theme layer after it, with no copy of the foundation', () => {
    const imports = [...main.matchAll(/^import '(\.\/[^']+\.css)';$/gm)].map(([, path]) => path);
    expect(imports).toEqual(['./styles.css', './theme/theme.css']);
  });

  it('no longer ships the temporary copy in src/ds', () => {
    expect(existsSync(new URL('../ds', import.meta.url))).toBe(false);
  });
});

// The packages ship their rules in `@layer components`. Unlayered rules beat layered ones whatever their
// specificity, so Quorb's CSS now always wins over the DS: the old copy let a more specific DS rule win.
describe('cascade against the layered DS (#322)', () => {
  it('keeps the generic element rules in the base layer, below the DS components', () => {
    const start = styles.indexOf('@layer base {');
    expect(start).toBeGreaterThan(-1);
    const end = styles.indexOf('\n}', start);
    const base = styles.slice(start, end);
    const outside = styles.slice(0, start) + styles.slice(end);
    for (const generic of [
      '* { box-sizing: border-box; }',
      'html, body, #root { margin: 0; }',
      'button, input, select { font: inherit; color: inherit; }',
      'code { font-family: var(--font-mono); font-size: 0.92em; color: var(--pink); }',
      'a { color: var(--red-hover); }',
    ]) {
      expect(base, `${generic} must sit in @layer base`).toContain(generic);
      expect(outside, `${generic} must not stay unlayered`).not.toContain(generic);
    }
  });

  it('leaves the sidebar items and their counts to NavList, which styles them with the DS', () => {
    expect(theme).not.toContain('.q-settings__nav .eg-menu__count');
    expect(theme).not.toContain('.q-settings__nav .eg-menu__item');
  });

  it('leaves the Sidebar toggle styling to the DS', () => {
    expect(theme).not.toContain('.q-nav-toggle');
  });

  it('lets the DS hover border show on the detail panel instead of pinning it with a border shorthand', () => {
    // A `border` shorthand would reset border-color too, and beat .eg-module-card:hover on every state.
    expect(styles).not.toMatch(/\n\.panel \{[^}]*\bborder:/);
    expect(styles).toMatch(/\n\.panel \{[^}]*border-width: 1px;\s*border-style: solid;/);
    expect(styles).toContain('.panel:not(:hover, .is-hover) { border-color: var(--color-alpha-white-08); }');
  });
});

// The 26 tokens whose value @egdev/tokens 0.7.0 changed against the foundation copy Quorb was designed on.
// Since #323 Quorb takes all of them from the package; kept here to prove nothing redeclares them.
const QUORB_SCALE: Record<string, string> = {
  '--color-fg-brand-raised': 'var(--color-primitive-red-300)',
  '--space-1': '4px',
  '--space-2': '8px',
  '--space-3': '12px',
  '--space-4': '16px',
  '--space-5': '20px',
  '--space-6': '24px',
  '--space-7': '28px',
  '--space-8': '32px',
  '--space-10': '40px',
  '--space-12': '48px',
  '--space-14': '56px',
  '--space-16': '64px',
  '--space-20': '80px',
  '--space-24': '96px',
  '--radius-sm': '4px',
  '--radius-md': '12px',
  '--radius-lg': '16px',
  '--radius-xl': '22px',
  '--radius-2xl': '24px',
  '--effect-grid-size': '40px',
  '--icon-size': '20px',
  '--content-max': '1280px',
  '--gutter': 'clamp(16px, 4vw, 40px)',
  '--nav-height': '68px',
  '--gradient-hot':
    'radial-gradient(120% 80% at 85% -10%, rgba(255, 0, 54, 0.26), transparent 55%), linear-gradient(180deg, rgba(255, 255, 255, 0.07), rgba(255, 255, 255, 0) 40%), #0E0709',
};

describe('design-system scale (#323)', () => {
  const themeCss = () => {
    const dir = new URL('../theme/', import.meta.url);
    return readdirSync(dir)
      .filter((file) => file.endsWith('.css'))
      .map((file) => readFileSync(new URL(file, dir), 'utf8'))
      .join('\n');
  };

  it('no longer ships the temporary scale override', () => {
    expect(existsSync(new URL('../theme/scale.css', import.meta.url))).toBe(false);
  });

  it('redeclares none of the scale tokens that @egdev/tokens owns, anywhere in the theme layer or in styles.css', () => {
    const local = new Map([...declarations(themeCss()), ...declarations(styles)]);
    for (const name of Object.keys(QUORB_SCALE)) {
      expect(local.has(name), `${name} must come from @egdev/tokens`).toBe(false);
    }
  });

  it('takes the scale from the vendored @egdev/tokens, which still differs from the old foundation values', () => {
    // Only the default register: blocks scoped to another register (e.g. Pulso) redeclare the scale.
    const defaultRegister = read('../../node_modules/@egdev/tokens/dist/tokens.css').replace(/[^{}]*\[data-eg-register=[^\]]*\][^{}]*\{[^{}]*\}/g, '');
    const packageTokens = declarations(defaultRegister);
    for (const [name, oldValue] of Object.entries(QUORB_SCALE)) {
      expect(packageTokens.has(name), `${name} is no longer declared by @egdev/tokens`).toBe(true);
      expect(packageTokens.get(name)).not.toBe(oldValue);
    }
  });
});

describe('Tailwind utilities shipped by @egdev/ui (#322)', () => {
  it('share no class name with the classes Quorb defines', () => {
    const packageCss = read('../../node_modules/@egdev/ui/dist/styles.css');
    const from = packageCss.indexOf('\n@layer utilities {');
    const utilities = selectorClasses(packageCss.slice(from, packageCss.indexOf('\n}\n', from)));
    // Guard against a vacuous pass if the package changes how it lays out its utilities layer.
    expect(utilities.size).toBeGreaterThan(500);
    for (const known of ['hidden', 'flex']) expect(utilities.has(known)).toBe(true);
    const clashes = [...selectorClasses(`${styles}\n${theme}`)].filter((name) => !name.startsWith('eg-') && utilities.has(name));
    expect(clashes).toEqual([]);
  });
});

describe('DS046 guard: a DS element is placement-only from outside', () => {
  const hooks = ['[data-peek]', '[data-strip-tool]'];
  const paintOrSize =
    /^(background|border|box-shadow|color|fill|stroke|backdrop-filter|-webkit-backdrop-filter|outline|width|height|min-|max-|padding|font-size|gap|opacity|transform|filter)/;

  const declarationsOn = (css: string, hook: string) =>
    [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter(([, prelude]) =>
        prelude.split(',').some((selector) =>
          (
            selector
              .trim()
              .split(/[\s>+~]+/)
              .slice(-1)[0] ?? ''
          ).includes(hook),
        ),
      )
      .flatMap(([, body]) => body.split(';'))
      .map((declaration) => declaration.trim())
      .filter((declaration) => declaration.includes(':'))
      .map((declaration) => (declaration.split(':', 1)[0] ?? '').trim().toLowerCase());

  // Excepción aceptada por el mantenedor (#388): la opacidad del asa vive en el
  // propio Pressable porque `onTransitionEnd` espera esa transición en él. Es la
  // única pintura tolerada sobre un elemento del DS vía data-*; la regla vieja
  // con `opacity: 0.55` no puede volver.
  const allowed = new Map<string, string[]>([['[data-peek]', ['opacity']]]);

  it('never paints or sizes a DS element through a data-* hook', () => {
    for (const hook of hooks) {
      for (const css of [styles, theme]) {
        expect(declarationsOn(css, hook).filter((property) => paintOrSize.test(property) && !(allowed.get(hook) ?? []).includes(property))).toEqual([]);
      }
    }
  });

  it('derives the app-alpha fill from the opaque DS surface token', () => {
    // docs/MATERIAL.md · App-controlled surface opacity: nivel 2 opaco a alfa de la
    // app; sin custom property de Quorb y sin RGB escrito a mano (DS#750 resuelta).
    expect(theme).not.toContain('q-surface-graphite');
    for (const selector of ['.strip', '.q-peek', '.q-panel']) {
      expect(ruleIn(theme, selector)).toContain('background-color: color-mix(in srgb, var(--color-surface-2) calc(var(--panel-alpha) * 100%), transparent);');
    }
    expect(theme).not.toMatch(/rgb\(\s*35\s+36\s+40/);
  });

  it('restores solid level 2 for reduced transparency and forced colors', () => {
    for (const query of ['prefers-reduced-transparency: reduce', 'forced-colors: active']) {
      const block = theme.slice(theme.indexOf(`@media (${query})`));
      expect(block).toMatch(/\.strip, \.q-peek, \.q-panel \{\s*background-color: var\(--color-surface-2\);/);
    }
  });

  it('keeps the handle artwork inside our own span, not on the DS element', () => {
    expect(widget).toMatch(/<span className="q-peek">[\s\S]*<\/span>\s*<\/Pressable>/);
  });
});

describe('strip tools: update signal on our own markup (#326)', () => {
  it('keeps the pulsing dot in a span sibling of the IconButton, never inside it', () => {
    // El envoltorio `q-strip-tool` posiciona; el punto es hermano del botón del DS.
    expect(stripTools).toMatch(
      /<span className="q-strip-tool">[\s\S]*data-strip-tool="update"[\s\S]*\/>\s*\{update\.phase === 'available' && <span className="q-strip-tool__dot" \/>}/,
    );
  });

  it('marks availability with the primary variant and keeps installing on ghost', () => {
    expect(stripTools).toContain("variant={update.phase === 'available' ? 'primary' : 'ghost'}");
  });

  it('moves data-spin to our own icon span instead of the DS button', () => {
    expect(stripTools).toMatch(/<span className="q-strip-tool__icon" data-spin=\{/);
    // Todos los data-spin del componente viven en el span propio, ninguno en el DS.
    const spins = stripTools.match(/data-spin=\{/g) ?? [];
    const ownSpins = stripTools.match(/q-strip-tool__icon" data-spin=\{/g) ?? [];
    expect(spins.length).toBeGreaterThan(0);
    expect(ownSpins.length).toBe(spins.length);
  });

  it('keeps the original dot colour and corner position from main', () => {
    const dot = rule('.q-strip-tool__dot');
    for (const declaration of ['top: 2px;', 'right: 2px;', 'width: 5px;', 'height: 5px;', 'background: var(--ring-1, var(--red));']) {
      expect(dot).toContain(declaration);
    }
  });

  it('stops the dot pulse and the icon spin under reduced motion', () => {
    expect(theme).toMatch(/@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.q-strip-tool__dot, \.q-strip-tool__icon\[data-spin\] \{\s*animation: none;\s*\}/);
  });

  it('spins its own span, not the DS element', () => {
    expect(rule('.q-strip-tool__icon[data-spin]')).toContain('animation: spin 0.9s linear infinite;');
  });

  it('routes every tool icon through our span so its paint is ours (DS leaves consumer svg unstyled)', () => {
    // El DS no aplica `fill:none/stroke:currentColor` a un svg ajeno: sin el
    // span, el icono cae en el relleno negro por defecto (defecto visto en
    // after-open: engranaje negro). Las tres herramientas van por el span.
    for (const tool of ['update', 'refresh', 'settings']) {
      expect(stripTools).toMatch(new RegExp(`icon=\\{\\s*<span className="q-strip-tool__icon"[^>]*>\\s*\\{icons\\.${tool === 'settings' ? 'gear' : tool}}`));
    }
  });
});
