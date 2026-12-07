import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { RingGauge } from './RingGauge';

// Vitest stubs CSS imports; read the stylesheet rather than asserting against that stub.
const { readFileSync } = await vi.importActual<{ readFileSync(path: URL, encoding: string): string }>('node:fs');
const styles = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

const html = () =>
  renderToStaticMarkup(
    <RingGauge
      rings={[
        { percent: 40, label: '5 h' },
        { percent: 95, label: '7 d' },
      ]}
      size={60}
      stroke={6}
      muted
    />,
  );

describe('RingGauge classes (#322)', () => {
  it('are named after Quorb, so the `ring` utility that @egdev/ui ships through Tailwind never applies', () => {
    const rendered = html();
    expect(rendered).toContain('class="quorb-ring"');
    for (const part of ['track', 'value', 'center']) expect(rendered).toContain(`class="quorb-ring__${part}"`);
    expect(rendered).not.toMatch(/class="(?:[^"]*\s)?ring(?:\s[^"]*)?"/);
    expect(rendered).not.toMatch(/(?<![\w-])ring__/);
  });

  it('keep their previous rules in the stylesheet, only under the new names', () => {
    expect(styles).toContain(`.quorb-ring { position: relative; flex: none; }
.quorb-ring svg { display: block; overflow: visible; }
.quorb-ring__track { fill: none; stroke: var(--color-alpha-white-08); }
.quorb-ring__value { fill: none; stroke-linecap: round; transition: stroke-dasharray 0.6s ease; }
.quorb-ring__value[data-hot] { filter: drop-shadow(0 0 3px currentColor); }
.quorb-ring[data-muted] .quorb-ring__track { stroke-dasharray: 2 3; stroke: color-mix(in srgb, var(--color-primitive-white) 20%, transparent); }
.quorb-ring[data-muted] .logo { opacity: 0.45; filter: grayscale(1); }
.quorb-ring__center { position: absolute; display: grid; place-items: center; border-radius: 50%; }`);
    expect(styles).not.toMatch(/(?<![\w-])\.ring(?![\w-])/);
  });
});
