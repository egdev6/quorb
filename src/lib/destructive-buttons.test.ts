import detailSource from '../DetailPanel.tsx?raw';
import { es } from '../i18n/es';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const settingsSource = Object.values(
  import.meta.glob<string>(['../Settings.tsx', '../settings/**/*.{ts,tsx}'], { eager: true, import: 'default', query: '?raw' }),
).join('\n');

// Guard the action-to-variant wiring in the real JSX, without exporting private
// settings components or pretending Node can verify the rendered CSS cascade.
// Los textos viven en el catálogo: un hijo o atributo `t(locale, 'clave')` se
// resuelve con `es`, así la guarda sigue leyendo el texto que ve el usuario.

/** Valor de una clave punteada del catálogo español. */
function esValue(key: string): string | undefined {
  let node: unknown = es;
  for (const part of key.split('.')) {
    if (typeof node !== 'object' || node === null) return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === 'string' ? node : undefined;
}

/** Texto de un nodo JSX: string plano o `t(locale, 'clave', …)` resuelto con el catálogo. */
function jsxText(source: ts.SourceFile, node: ts.Node | undefined): string | undefined {
  const value = node !== undefined && ts.isJsxExpression(node) ? node.expression : node;
  if (!value) return undefined;
  if (ts.isStringLiteral(value)) return value.text;
  if (ts.isCallExpression(value) && value.expression.getText(source) === 't' && ts.isStringLiteral(value.arguments[1])) {
    return esValue(value.arguments[1].text);
  }
  return undefined;
}

function buttonClasses(text: string): Map<string, string[]> {
  const source = ts.createSourceFile('buttons.tsx', text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const buttons = new Map<string, string[]>();
  const visit = (node: ts.Node) => {
    if (ts.isJsxElement(node)) {
      const tag = node.openingElement.tagName.getText(source);
      if (tag === 'button' || tag === 'Button') {
        const label = node.children
          .map((child) => (ts.isJsxText(child) ? child.text.trim() : (jsxText(source, child) ?? '').trim()))
          .join(' ')
          .trim();
        const props = node.openingElement.attributes.properties;
        const attr = props.find((prop) => ts.isJsxAttribute(prop) && prop.name.getText(source) === 'className');
        const variant = props.find((prop) => ts.isJsxAttribute(prop) && prop.name.getText(source) === 'variant');
        // DS Button renders `eg-btn eg-btn--<variant>`; map the variant prop to that class.
        const variantClass =
          variant && ts.isJsxAttribute(variant) && variant.initializer && ts.isStringLiteral(variant.initializer)
            ? `eg-btn--${variant.initializer.text}`
            : undefined;
        const classes = attr && ts.isJsxAttribute(attr) && attr.initializer && ts.isStringLiteral(attr.initializer) ? attr.initializer.text : variantClass;
        if (classes) {
          const title = props.find((prop) => ts.isJsxAttribute(prop) && prop.name.getText(source) === 'title');
          const key = (title && ts.isJsxAttribute(title) ? jsxText(source, title.initializer) : undefined) ?? label;
          buttons.set(key, [...(buttons.get(key) ?? []), classes]);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return buttons;
}

const settings = buttonClasses(settingsSource);
const detail = buttonClasses(detailSource);

describe('destructive button variants', () => {
  // DS Button has no destructive variant; the migrated secret removal uses the quiet neutral treatment.
  it('uses the DS neutral variant for the migrated key removal', () => {
    const matches = settings.get('Eliminar key');
    expect(matches).toHaveLength(1);
    expect(matches?.[0].split(/\s+/)).toContain('eg-btn--neutral');
    expect(matches?.[0].split(/\s+/)).not.toContain('eg-btn--ghost');
  });

  // DS Button has no destructive variant; the migrated removals use the quiet neutral treatment (precedent: #343).
  it.each(['Desconectar', 'Desconectar 9Router', 'Eliminar esta cuenta'])('uses the DS neutral variant for %s', (label) => {
    const matches = settings.get(label);
    expect(matches).toHaveLength(1);
    expect(matches?.[0].split(/\s+/)).toContain('eg-btn--neutral');
    expect(matches?.[0].split(/\s+/)).not.toContain('eg-btn--ghost');
  });

  it('does not offer a hide action in the detail popup', () => {
    expect(detail.has('Ocultar')).toBe(false);
    expect(detail.has('Se sigue consultando y avisando; recupéralo en Ajustes')).toBe(false);
    expect(detailSource).not.toMatch(/interact\(['"]hide['"]\)/);
  });

  it('does not mark reversible close and preference reset controls as destructive', () => {
    expect(settings.get('Cerrar')).toBeDefined();
    const resets = [...settings].filter(([label]) => label.startsWith('Restablecer'));
    expect(resets).toHaveLength(2);
    // Other “Quitar” actions just clear a shortcut/media selection, not stored secrets.
    // (The shortcut recorder's clear is a `messages.clear` prop, not a JSX button.)
    expect(settings.get('Quitar')).toHaveLength(1);
    const controls = [settings.get('Cerrar'), settings.get('Quitar'), ...resets.map(([, value]) => value)];
    for (const classes of controls.flat()) {
      expect(classes?.split(/\s+/)).not.toContain('eg-btn--destructive');
    }
  });
});
