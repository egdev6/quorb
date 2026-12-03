// Asociacion accesible del `aside` de `Field` (PR #343, decision del mantenedor del
// 2026-12-02 08:16 punto 6): el DS `Field` solo expone `hint?: string`, y el contenido
// rico (botones, <code>) se renderiza junto al campo. Como el Slot del DS preserva y
// concatena el `aria-describedby` del hijo, el wrapper asocia el aside con el control.
// Renderizado en servidor (renderToStaticMarkup, sin DOM falso), igual que los cortes
// de i18n de Ajustes.
import { Input } from '@egdev/ui';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Field } from './ui';

const asideIdOf = (html: string): string | undefined => html.match(/<small\b[^>]*\bid="([^"]+)"/)?.[1];
const hintIdOf = (html: string): string | undefined => html.match(/<p\b(?=[^>]*eg-field-message)(?=[^>]*\bid="([^"]+)")/)?.[1];
const describedByOf = (html: string): string[] | undefined => html.match(/aria-describedby="([^"]*)"/)?.[1]?.split(/\s+/);

describe('Field aside association', () => {
  it('associates the aside with the control through aria-describedby', () => {
    const html = renderToStaticMarkup(
      <Field label="API key" aside={<button type="button">Restablecer</button>}>
        <Input type="password" />
      </Field>,
    );
    const asideId = asideIdOf(html);
    expect(asideId, 'el aside debe llevar id').toBeDefined();
    expect(describedByOf(html), 'el control debe describirse por el aside').toEqual([asideId]);
  });

  it('keeps the DS hint message associated when both hint and aside are present', () => {
    const html = renderToStaticMarkup(
      <Field label="API key" hint="Solo lectura local" aside={<code>~/.quorb</code>}>
        <Input type="password" />
      </Field>,
    );
    const asideId = asideIdOf(html);
    const describedBy = describedByOf(html);
    const hintId = hintIdOf(html);
    expect(asideId).toBeDefined();
    expect(describedBy, 'hint y aside deben quedar ambos asociados').toContain(asideId);
    expect(describedBy).toHaveLength(2);
    expect(hintId, 'el mensaje del DS debe llevar id').toBeDefined();
    expect(describedBy?.[1], 'el segundo id debe ser el del hint').toBe(hintId);
    expect(describedBy?.[0], 'el primer id debe ser el del aside').toBe(asideId);
  });
});
