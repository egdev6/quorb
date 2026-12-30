import { Select } from '@egdev/ui';
import { t } from '../i18n';
import type { Locale } from '../lib/types';
import { Field, Section } from './ui';

const ZOOM_PERCENTS = [100, 110, 120, 130, 140, 150];

export function SettingsZoom({ locale, zoom = 1, onChange }: { locale: Locale; zoom?: number; onChange: (zoom: number) => void }) {
  const format = new Intl.NumberFormat(locale, { style: 'percent' });
  return (
    <Section title={t(locale, 'settings.look.settingsWindowTitle')}>
      <Field label={t(locale, 'settings.look.settingsZoom')} hint={t(locale, 'settings.look.settingsZoomHint')}>
        <Select
          options={ZOOM_PERCENTS.map((value) => ({ value: String(value / 100), label: format.format(value / 100) }))}
          value={String(zoom)}
          onValueChange={(value) => onChange(Number(value))}
        />
      </Field>
    </Section>
  );
}
