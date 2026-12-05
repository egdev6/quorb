// Drawer kicker of `Section` (issue #355): the drawer branch composes the kicker from the
// public DS `Text variant="eyebrow"` primitive instead of a hand-written `eg-eyebrow` <p>.
// Rendered on the server (renderToStaticMarkup, no fake DOM), like the Settings i18n cuts.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { InDrawer, Section } from './ui';

const drawerHtml = () =>
  renderToStaticMarkup(
    <InDrawer.Provider value={true}>
      <Section title="Cuenta" kicker="Suscripción">
        <span>contenido</span>
      </Section>
    </InDrawer.Provider>,
  );

describe('Section drawer kicker', () => {
  it('shows the kicker inside the drawer', () => {
    expect(drawerHtml()).toContain('Suscripción');
  });

  it('does not hand-write eg-* eyebrow classes', () => {
    expect(drawerHtml()).not.toContain('eg-eyebrow');
  });

  it('keeps the drawer section structure', () => {
    expect(drawerHtml()).toContain('q-drawer__section');
  });

  it('composes the kicker from the DS Text eyebrow recipe', () => {
    const html = drawerHtml();
    expect(html).toContain('eg-text');
    expect(html).toContain('text-label-eyebrow');
  });

  it('still renders the SectionPanel card outside the drawer', () => {
    const html = renderToStaticMarkup(
      <Section title="Cuenta" kicker="Suscripción">
        <span>contenido</span>
      </Section>,
    );
    expect(html).not.toContain('q-drawer__section');
  });
});
