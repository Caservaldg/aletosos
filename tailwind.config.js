/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          900: '#070F1C',
          800: '#0A1929',
          700: '#0F3E5C',
          600: '#2B6A8F',
          400: '#5A8CAE',
          300: '#8BB0CD',
        },
        cream: '#FAFAF7',
        paper: '#F4F2EC',
        line: '#E2E2DC',
        spark: '#E85D3C',
        ember: '#C24323',
        mint: '#2E7D65',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        ui: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
