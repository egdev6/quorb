import { Notice, Select } from '@egdev/ui';
import { t } from '../i18n';
import type { Locale } from '../lib/types';
import { Field, Section } from './ui';

/** Sección «Idioma»: selector y aviso de guardado. Extraída igual que
 *  `LookSection` para cubrir el aviso por su interfaz pública en las pruebas
 *  SSR, sin montar la ventana completa ni un DOM falso. */
export function LanguageSection({ locale, error, onChange }: { locale: Locale; error: string | null; onChange: (locale: Locale) => void }) {
  return (
    <Section title={t(locale, 'settings.language.title')}>
      <Field label={t(locale, 'settings.language.label')} hint={t(locale, 'settings.language.hint')}>
        <Select
          value={locale}
          onValueChange={(value) => onChange(value as Locale)}
          // Options are always labelled in their own language.
          options={[
            { value: 'es', label: 'Español' },
            { value: 'en', label: 'English' },
          ]}
        />
      </Field>
      {error && (
        <Notice tone="danger" size="sm" summary={t(locale, 'settings.language.error')}>
          {error}
        </Notice>
      )}
    </Section>
  );
}
