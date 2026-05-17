/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      screens: {
        nb: '1440px',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        primary: {
          DEFAULT: 'var(--c-primary)',
          light: 'var(--c-primary-light)',
          dark: 'var(--c-primary-dark)',
          tint: 'var(--c-primary-tint)',
        },
        accent: {
          DEFAULT: 'var(--c-accent)',
          light: 'var(--c-accent-light)',
        },
        surface: 'var(--c-surface)',
        bg: 'var(--c-bg)',
        border: 'var(--c-border)',
        'border-strong': 'var(--c-border-strong)',
        ink: {
          DEFAULT: 'var(--c-text)',
          2: 'var(--c-text-2)',
          3: 'var(--c-text-3)',
        },
        success: {
          DEFAULT: 'var(--c-success)',
          light: 'var(--c-success-light)',
        },
        danger: {
          DEFAULT: 'var(--c-danger)',
          light: 'var(--c-danger-light)',
        },
      },
    },
  },
  plugins: [],
};
