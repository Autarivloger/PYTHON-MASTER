/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Calm, accessible palette. All text/background pairs used in the UI
        // meet at least WCAG AA contrast.
        ink: {
          50: '#f6f7f9',
          100: '#eceef2',
          200: '#d6dae3',
          300: '#b3bac9',
          400: '#8a94a9',
          500: '#69748c',
          600: '#535d73',
          700: '#434b5d',
          800: '#3a4050',
          900: '#232833',
          950: '#161a22',
        },
        teal: {
          50: '#eefbf7',
          100: '#d5f5eb',
          200: '#aeead8',
          300: '#79d8c0',
          400: '#43bea3',
          500: '#22a389',
          600: '#15836f',
          700: '#12695a',
          800: '#125349',
          900: '#11453e',
        },
      },
      fontFamily: {
        sans: ['"Inter var"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(22, 26, 34, 0.04), 0 8px 24px -12px rgba(22, 26, 34, 0.18)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 220ms ease-out both',
      },
    },
  },
  plugins: [],
};
