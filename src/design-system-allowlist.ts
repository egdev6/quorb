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
];
