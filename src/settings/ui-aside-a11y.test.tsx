// @vitest-environment jsdom
import { Input } from '@egdev/ui';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Field } from './ui';

function descriptionsOf(field: ReactElement) {
  const view = new DOMParser().parseFromString(renderToStaticMarkup(field), 'text/html');
  const input = view.querySelector('input');
  expect(input?.labels?.[0]?.textContent).toBe('API key');
  const ids = input?.getAttribute('aria-describedby')?.trim().split(/\s+/) ?? [];
  return ids.map((id) => view.getElementById(id)?.textContent);
}

describe('Field aside association', () => {
  it('associates the aside with the control through aria-describedby', () => {
    const descriptions = descriptionsOf(
      <Field label="API key" aside={<button type="button">Restablecer</button>}>
        <Input type="password" />
      </Field>,
    );
    expect(descriptions).toEqual(['Restablecer']);
  });

  it('keeps the control description first, followed by the hint and secondary aside', () => {
    const descriptions = descriptionsOf(
      <>
        <p id="key-scope">Esta cuenta</p>
        <Field label="API key" hint="Solo lectura local" aside={<code>~/.quorb</code>}>
          <Input type="password" aria-describedby="key-scope" />
        </Field>
      </>,
    );
    expect(descriptions).toEqual(['Esta cuenta', 'Solo lectura local', '~/.quorb']);
  });

  it('still associates the hint when there is no aside', () => {
    const descriptions = descriptionsOf(
      <Field label="API key" hint="Solo lectura local">
        <Input type="password" />
      </Field>,
    );
    expect(descriptions).toEqual(['Solo lectura local']);
  });
});
