/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
        canvas: '#FAF5FF',
        'canvas-dark': '#120A1C',
        ink: '#0F172A',
        'ink-dark': '#F8F5FF',
        secondary: '#4C4660',
        'secondary-dark': '#D4CCE4',
        line: '#E7DCF8',
        'line-dark': '#3A2A55',
        card: '#FFFFFF',
        'card-dark': '#1C1229',
        violet: {
          DEFAULT: '#7C3AED',
          deep: '#5B21B6',
          pressed: '#4C1D95',
          bright: '#C4B5FD',
          soft: '#EDE9FE',
          'soft-dark': '#2A1B45',
        },
        pink: '#EC4899',
        danger: '#9F1239',
        'danger-dark': '#FECDD3',
        'danger-soft': '#FEF2F2',
        'danger-soft-dark': '#3B1020',
      },
      fontFamily: {
        display: ['PlayfairDisplay_700Bold'],
        'display-italic': ['PlayfairDisplay_600SemiBold_Italic'],
        body: ['SourceSerif4_400Regular'],
        'body-medium': ['SourceSerif4_600SemiBold'],
      },
    },
  },
  plugins: [],
};
