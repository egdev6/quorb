// @vitest-environment jsdom
// Corte visible de i18n (T2b-U2 R7/R8): etiquetas exactas en español e inglés.
// La navegación se comprueba por su landmark, nombres y estados ARIA.
import type { ComponentProps } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { Locale } from '../lib/types';
import { SettingsHeadTitles, SettingsNav } from '../Settings';

function renderNav(locale: Locale, overrides: Partial<ComponentProps<typeof SettingsNav>> = {}) {
  const html = renderToStaticMarkup(
    <SettingsNav
      appName="Quorb"
      section="look"
      locale={locale}
      collapsed={false}
      onSelectSection={() => {}}
      onCollapsedChange={() => {}}
      pendingProviders={0}
      shortcutErrors={[]}
      shortcutWarnings={[]}
      {...overrides}
    />,
  );
  return new DOMParser().parseFromString(html, 'text/html');
}

function actions(doc: Document, label: string) {
  const landmark = doc.querySelector(`nav[aria-label="${label}"]`);
  if (!landmark) throw new Error(`Missing navigation landmark: ${label}`);
  return [...landmark.querySelectorAll('button')];
}

function nameOf(button: Element) {
  const copy = button.cloneNode(true) as Element;
  for (const hidden of copy.querySelectorAll('[aria-hidden="true"], [hidden]')) hidden.remove();
  return (copy.getAttribute('aria-label') ?? copy.textContent ?? '').trim().replace(/\s+/g, ' ');
}

describe('SettingsNav (SSR)', () => {
  it('renders the Spanish nav labels and Quorb identity', () => {
    const doc = renderNav('es');
    expect(doc.body.textContent).toContain('Quorb');
    expect(actions(doc, 'Secciones de ajustes').map(nameOf)).toEqual(['Proveedores', 'Apariencia', 'Alertas', 'Atajos', 'Actualizaciones']);
  });

  it('renders the English nav labels when the locale is en', () => {
    expect(actions(renderNav('en'), 'Settings sections').map(nameOf)).toEqual(['Providers', 'Appearance', 'Alerts', 'Shortcuts', 'Updates']);
  });

  it('keeps section names and both counts readable in the collapsed rail', () => {
    const doc = renderNav('en', { collapsed: true, pendingProviders: 2, shortcutErrors: ['one error'], shortcutWarnings: ['one warning', 'another warning'] });
    expect(actions(doc, 'Settings sections').map(nameOf)).toEqual([
      expect.stringMatching(/^Providers\D*2$/),
      'Appearance',
      'Alerts',
      expect.stringMatching(/^Shortcuts\D*3$/),
      'Updates',
    ]);
  });

  // #181 (punto 1): los avisos de Wayland cuentan junto a los errores de registro.
  it('counts shortcut warnings together with errors in the shortcuts nav badge', () => {
    const doc = renderNav('es', {
      shortcutErrors: ['Ctrl+Alt+U: no se pudo registrar'],
      shortcutWarnings: ['Mostrar / ocultar (Ctrl+Alt+H): vía X11/XWayland'],
    });
    expect(actions(doc, 'Secciones de ajustes').map(nameOf)).toContainEqual(expect.stringMatching(/^Atajos\D*2$/));
  });

  it('shows a badge for warnings alone when there are no errors', () => {
    const doc = renderNav('es', { shortcutWarnings: ['a', 'b', 'c'] });
    expect(actions(doc, 'Secciones de ajustes').map(nameOf)).toContainEqual(expect.stringMatching(/^Atajos\D*3$/));
  });

  it('hides the shortcuts badge when there are neither errors nor warnings', () => {
    expect(actions(renderNav('es'), 'Secciones de ajustes').map(nameOf)).toContain('Atajos');
  });

  it.each([
    ['look', 'Apariencia', false],
    ['providers', 'Proveedores', true],
  ] as const)('marks only %s as the current section', (section, name, collapsed) => {
    const buttons = actions(renderNav('es', { section, collapsed }), 'Secciones de ajustes');
    expect(buttons.filter((button) => button.getAttribute('aria-current') === 'true').map(nameOf)).toEqual([name]);
  });

  it.each([
    ['es', 'Contraer el menú', 'Expandir el menú'],
    ['en', 'Collapse the menu', 'Expand the menu'],
  ] as const)('localizes the built-in toggle in %s', (locale, collapse, expand) => {
    expect([...renderNav(locale).querySelectorAll('button[aria-expanded="true"]')].map(nameOf)).toEqual([collapse]);
    expect([...renderNav(locale, { collapsed: true }).querySelectorAll('button[aria-expanded="false"]')].map(nameOf)).toEqual([expand]);
  });
});

describe('SettingsHeadTitles (SSR)', () => {
  it('renders the Spanish header (eyebrow, title, desc) for a section', () => {
    const html = renderToStaticMarkup(<SettingsHeadTitles locale="es" section="look" />);
    expect(html).toContain('Ajustes');
    expect(html).toContain('<h1>Apariencia</h1>');
    expect(html).toContain('Tamaño y color de los anillos, y dónde vive la tira.');
  });

  it('renders the English header for a section', () => {
    const html = renderToStaticMarkup(<SettingsHeadTitles locale="en" section="look" />);
    expect(html).toContain('<h1>Appearance</h1>');
    expect(html).toContain('Ring size and color, and where the strip sits.');
    expect(html).not.toContain('Apariencia');
  });

  it('renders every section header in both locales', () => {
    const titles = [
      ['providers', 'Suscripciones y APIs', 'Subscriptions &amp; APIs'],
      ['look', 'Apariencia', 'Appearance'],
      ['alerts', 'Alertas', 'Alerts'],
      ['shortcuts', 'Atajos', 'Shortcuts'],
      ['updates', 'Actualizaciones', 'Updates'],
    ] as const;
    for (const [section, esTitle, enTitle] of titles) {
      expect(renderToStaticMarkup(<SettingsHeadTitles locale="es" section={section} />), section).toContain(esTitle);
      expect(renderToStaticMarkup(<SettingsHeadTitles locale="en" section={section} />), section).toContain(enTitle);
    }
  });

  it('renders the section descriptions in both locales', () => {
    expect(renderToStaticMarkup(<SettingsHeadTitles locale="es" section="providers" />)).toContain('Qué se consulta y cómo se conecta cada proveedor.');
    expect(renderToStaticMarkup(<SettingsHeadTitles locale="en" section="providers" />)).toContain('What gets checked and how each provider connects.');
  });
});
