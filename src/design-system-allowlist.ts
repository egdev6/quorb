// biome-ignore-all lint/suspicious/noTemplateCurlyInString: Guard patterns quote exact opening tags, including their template syntax.
import type { GuardAllowlistEntry } from '@egdev/cli';

// Migration debt: keep one entry per occurrence, even when opening tags match.
export const designSystemAllowlist: readonly GuardAllowlistEntry[] = [
  {
    file: 'src/styles.css',
    pattern: 'font-size: max(5px, calc(6px * var(--k, 1)))',
    issue: 'quorb#386',
    reason: 'Logo tag size is proportional to the orb diameter (--k); no --text-* token scales with it.',
  },
  {
    file: 'src/styles.css',
    pattern: 'font-size: max(5px, calc(6px * var(--k, 1)))',
    issue: 'quorb#386',
    reason: 'Logo mono caption size is proportional to the orb diameter (--k); no --text-* token scales with it.',
  },
  {
    file: 'src/styles.css',
    pattern: 'font-size: calc(13px * var(--k, 1))',
    issue: 'quorb#386',
    reason: 'Logo monogram size is proportional to the orb diameter (--k); no --text-* token scales with it.',
  },
  {
    file: 'src/styles.css',
    pattern: 'font-size: calc(10.5px * var(--k, 1))',
    issue: 'quorb#386',
    reason: 'Three-letter monogram size is proportional to the orb diameter (--k); no --text-* token scales with it.',
  },
  {
    file: 'src/styles.css',
    pattern: 'font-size: calc(14px * var(--k))',
    issue: 'quorb#386',
    reason: 'Small-strip monogram size is proportional to the orb diameter (--k); no --text-* token scales with it.',
  },
  {
    file: 'src/styles.css',
    pattern: 'font-size: calc(11px * var(--k))',
    issue: 'quorb#386',
    reason: 'Small-strip three-letter monogram size is proportional to the orb diameter (--k); no --text-* token scales with it.',
  },
  {
    file: 'src/styles.css',
    pattern: 'font-size: 10px',
    issue: 'egdev6/egdev-design-system#752',
    reason:
      'Fixed 10px monogram in the detail card (the container scales with --k, the text does not); the smallest --text-* token is 12.8px. Remove when the DS ships a smaller text token.',
  },
  {
    file: 'src/styles.css',
    pattern: 'font-size: 10px',
    issue: 'egdev6/egdev-design-system#752',
    reason: 'Fixed 10px monogram in the settings provider tab; the smallest --text-* token is 12.8px. Remove when the DS ships a smaller text token.',
  },
  {
    file: 'src/styles.css',
    pattern: 'font-size: 8px',
    issue: 'egdev6/egdev-design-system#752',
    reason: 'Fixed 8px three-letter monogram in the detail card; the smallest --text-* token is 12.8px. Remove when the DS ships a smaller text token.',
  },
  {
    file: 'src/styles.css',
    pattern: 'font-size: 8px',
    issue: 'egdev6/egdev-design-system#752',
    reason:
      'Fixed 8px three-letter monogram in the settings provider tab; the smallest --text-* token is 12.8px. Remove when the DS ships a smaller text token.',
  },
];
