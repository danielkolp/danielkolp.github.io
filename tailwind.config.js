/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      // Two typefaces, not three. `sans` and `serif` both resolve to Source
      // Serif 4 — the site sets its body copy in the same family it sets its
      // display in, and the aliases only exist so Tailwind's defaults do not
      // leak a system stack in. IBM Plex Mono carries every label, folio, and
      // caption.
      fontFamily: {
        sans: ['var(--font-body)', 'Georgia', 'serif'],
        serif: ['var(--font-display)', 'Georgia', 'serif'],
        mono: ['var(--font-mono)', 'Courier', 'monospace'],
      },
      // One radius scale, shared with the `--r-*` custom properties in
      // index.css. There used to be two that disagreed: these utilities said
      // 1–2px while the CSS variables said 14–28px.
      borderRadius: {
        edge: 'var(--r-edge)',
        pill: 'var(--r-pill)',
      },
      colors: {
        // Every colour here resolves to a theme token. `bone` used to sit at
        // the top of this list as one fixed ink for the resume viewer's own
        // dark chrome; the viewer follows the theme like the rest of the site
        // now, so it has no consumers left.
        site: 'rgb(var(--color-bg) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        raised: 'rgb(var(--color-raised) / <alpha-value>)',
        primary: 'rgb(var(--color-text-primary) / <alpha-value>)',
        secondary: 'rgb(var(--color-text-secondary) / <alpha-value>)',
        muted: 'rgb(var(--color-text-muted) / <alpha-value>)',
        line: 'rgb(var(--color-border) / <alpha-value>)',
        'line-strong': 'rgb(var(--color-border-strong) / <alpha-value>)',
        accent: 'rgb(var(--color-accent) / <alpha-value>)',
        ionline: 'rgb(var(--color-accent-secondary) / <alpha-value>)',
        'accent-contrast': 'rgb(var(--color-accent-contrast) / <alpha-value>)',
      },
      keyframes: {
        gradientFlow: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'gradient-flow': 'gradientFlow 4s ease infinite',
        marquee: 'marquee 42s linear infinite',
      },
    },
  },
  plugins: [],
}
