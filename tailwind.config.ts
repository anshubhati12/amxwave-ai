/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        amx: {
          bg: 'rgb(var(--amx-bg) / <alpha-value>)',
          surface: 'rgb(var(--amx-surface) / <alpha-value>)',
          elevated: 'rgb(var(--amx-elevated) / <alpha-value>)',
          border: 'rgb(var(--amx-border) / <alpha-value>)',
          text: 'rgb(var(--amx-text) / <alpha-value>)',
          muted: 'rgb(var(--amx-muted) / <alpha-value>)',
          cyan: 'rgb(var(--amx-cyan) / <alpha-value>)',
          indigo: 'rgb(var(--amx-indigo) / <alpha-value>)',
          emerald: 'rgb(var(--amx-emerald) / <alpha-value>)',
          amber: 'rgb(var(--amx-amber) / <alpha-value>)',
          rose: 'rgb(var(--amx-rose) / <alpha-value>)',
        },
      },
      animation: {
        'wave-slow': 'waveDrift 14s ease-in-out infinite',
        'fade-up': 'fadeUp 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite',
      },
      keyframes: {
        waveDrift: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0)' },
          '50%': { transform: 'translate3d(-2%, 8px, 0)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
