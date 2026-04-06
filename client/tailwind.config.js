/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cthulhu: {
          bg:       '#0d0d0f',
          surface:  '#141418',
          card:     '#1a1a20',
          border:   '#2a2a35',
          muted:    '#3a3a48',
          accent:   '#7c3aed',
          'accent-dim': '#5b21b6',
          danger:   '#dc2626',
          gold:     '#b45309',
          'gold-light': '#d97706',
          text:     '#e2e0e8',
          'text-dim': '#9d9bad',
          'text-faint': '#5c5a6a',
        },
      },
      fontFamily: {
        serif: ['"Palatino Linotype"', 'Palatino', 'Georgia', 'serif'],
        mono:  ['"Courier New"', 'Courier', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 12px rgba(124,58,237,0.25)',
        'glow-sm': '0 0 6px rgba(124,58,237,0.18)',
      },
    },
  },
  plugins: [],
};
