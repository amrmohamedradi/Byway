/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Primary: a confident cobalt. Used for actions & focus only, never as decoration.
        brand: {
          50: '#eef3ff',
          100: '#dde7ff',
          200: '#bccfff',
          300: '#8eadff',
          400: '#5f84fb',
          500: '#3b63f3',
          600: '#2648d8',
          700: '#1f39ae',
          800: '#1e348a',
          900: '#1d306d',
        },
        // Neutral surfaces/text (cool, slightly blue to sit with the brand).
        ink: {
          50: '#f7f8fb',
          100: '#eef1f6',
          200: '#e2e6ee',
          300: '#c8cfdc',
          400: '#98a2b6',
          500: '#667087',
          600: '#4a5468',
          700: '#343d50',
          800: '#1f2638',
          900: '#121829',
          950: '#0b1020',
        },
        // Ratings / highlights.
        star: { 400: '#f6b23c', 500: '#ee9a12' },
        // Kept for existing admin screens.
        'brand-legacy': { blue: '#3b82f6', dark: '#0f172a', purple: '#aa3bff' },
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.125rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,40,.04), 0 1px 3px rgba(16,24,40,.06)',
        lift: '0 12px 32px -12px rgba(16,24,40,.18), 0 2px 6px rgba(16,24,40,.05)',
        focus: '0 0 0 4px rgba(59,99,243,.18)',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.23, 1, 0.32, 1)',
        'in-out': 'cubic-bezier(0.77, 0, 0.175, 1)',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'pop-in': {
          from: { opacity: '0', transform: 'scale(0.92)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'zoom-in': {
          from: { opacity: '0', transform: 'scale(0.96) translateY(4px)' },
          to: { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        shimmer: {
          from: { backgroundPosition: '-400px 0' },
          to: { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 420ms cubic-bezier(0.23, 1, 0.32, 1) both',
        'pop-in': 'pop-in 360ms cubic-bezier(0.23, 1, 0.32, 1) both',
        shimmer: 'shimmer 1.4s linear infinite',
        'fade-in': 'fade-in 180ms ease-out both',
        'zoom-in': 'zoom-in 220ms cubic-bezier(0.23, 1, 0.32, 1) both',
        'scale-up': 'pop-in 420ms cubic-bezier(0.23, 1, 0.32, 1) both',
      },
    },
  },
  plugins: [],
};
