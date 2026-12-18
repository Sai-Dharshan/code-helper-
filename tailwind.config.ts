import type { Config } from 'tailwindcss';
import defaultTheme from 'tailwindcss/defaultTheme';

/** A colour from an RGB-channel CSS variable, with Tailwind's alpha support. */
const v = (name: string) => `rgb(var(${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      // Semantic colours, all from CSS variables in src/index.css (:root and .dark)
      colors: {
        page: v('--bg-page'),
        line: v('--border'),
        overlay: v('--overlay'),
        pick: { gold: '#F59E0B' },
      },
      backgroundColor: {
        card: v('--bg-card'),
        subtle: v('--bg-subtle'),
        muted: v('--bg-muted'),
        track: v('--bg-track'),
        'track-strong': v('--bg-track-strong'),
        'track-hover': v('--bg-track-hover'),
        'track-active': v('--bg-track-active'),
        primary: v('--primary'),
        'primary-hover': v('--primary-hover'),
        'primary-fg': v('--primary-fg'),
        inverse: v('--inverse'),
        'code-inline': 'var(--code-inline)',
      },
      textColor: {
        primary: v('--text-primary'),
        strong: v('--text-strong'),
        body: v('--text-body'),
        secondary: v('--text-secondary'),
        muted: v('--text-muted'),
        /** Decorative only (separators); never for text people need to read. */
        faint: v('--text-faint'),
        placeholder: v('--text-placeholder'),
        ghost: v('--text-ghost'),
        'primary-fg': v('--primary-fg'),
        inverse: v('--inverse-fg'),
        'inverse-muted': v('--inverse-muted'),
        'inverse-faint': v('--inverse-faint'),
      },
      borderColor: {
        'line-strong': v('--border-strong'),
        'line-stronger': v('--border-stronger'),
        'line-subtle': v('--border-subtle'),
        /** Form fields: at least 3:1 against the card in both themes. */
        input: v('--border-input'),
        primary: v('--primary'),
      },
      ringColor: {
        focus: v('--focus-ring'),
        primary: v('--primary'),
        'line-strong': v('--border-strong'),
      },
      fill: { primary: v('--text-primary') },
      ringOffsetColor: { card: v('--bg-card') },
      textDecorationColor: { 'line-strong': v('--border-strong') },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', ...defaultTheme.fontFamily.sans],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', ...defaultTheme.fontFamily.mono],
      },
      letterSpacing: { eyebrow: '0.15em' },
      boxShadow: {
        card: '0 1px 2px 0 rgb(28 25 23 / 0.03)',
        drawer: '-12px 0 32px -8px rgb(28 25 23 / 0.18)',
      },
      keyframes: {
        'slide-in': { from: { transform: 'translateX(100%)' }, to: { transform: 'translateX(0)' } },
        'slide-in-left': { from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(0)' } },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'toast-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'slide-in': 'slide-in 220ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        'slide-in-left': 'slide-in-left 220ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        'fade-in': 'fade-in 160ms ease-out',
        'toast-in': 'toast-in 180ms ease-out',
      },
    },
  },
  plugins: [],
} satisfies Config;
