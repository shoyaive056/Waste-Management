/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Manrope', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        canvas: '#0B0F0E',
        sidebar: '#101614',
        card: '#151D19',
        elevated: '#1B2520',
        border: '#26352D',
        ink: '#F3F7F4',
        muted: '#9CAFA4',
        brand: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
          950: '#022c22',
          DEFAULT: '#10B981',
        },
        danger: '#EF4444',
        warning: '#F59E0B',
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgb(0 0 0 / 0.25)',
        card: '0 1px 3px 0 rgb(0 0 0 / 0.3), 0 1px 2px -1px rgb(0 0 0 / 0.25)',
        'card-hover': '0 8px 20px -4px rgb(0 0 0 / 0.45)',
      },
    },
  },
  plugins: [],
};
