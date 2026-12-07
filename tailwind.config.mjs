/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontSize: {
        base: '16px', // Slightly larger base for better readability
      },
      fontFamily: {
        display: ['var(--font-display)', 'Yeseva One', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'Libron', 'Outfit Variable', 'Outfit', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'Fira Code', 'Menlo', 'monospace'],
        hand: ['var(--font-hand)', 'Kavivanar', 'Libron', 'Georgia', 'serif'],
        'hand-display': ['var(--font-hand-display)', 'Yatra One', 'Yeseva One', 'Georgia', 'serif'],
      },
      colors: {
        // Light mode surface
        cream: {
          50: '#fefdfb',
          100: '#fdf9f1',
          200: '#f5edd8',
          300: '#e8dbc0',
          400: '#d4c4a0',
          500: '#b8a580',
        },
        // Dark mode surface
        night: {
          700: '#2a2438',
          800: '#1e1928',
          900: '#15111e',
          950: '#0d0a14',
        },
        // Terracotta — primary accent (WCAG AA on cream & 10% tint)
        terra: {
          DEFAULT: '#a34824',
          light: '#e07a4f',
          dark: '#873a1b',
        },
        // Gold — secondary accent (haldi/turmeric)
        gold: {
          DEFAULT: '#d4a843',
          light: '#e8c462',
          dark: '#7d5e15',
        },
        // Deep red — rangoli accent
        kumkum: {
          DEFAULT: '#b32d21',
          light: '#f06a5c',
        },
        // Peacock teal — rangoli accent
        mor: {
          DEFAULT: '#116d60',
          light: '#2ec4b6',
        },
        // Text (WCAG AA on cream-100 #fdf9f1 and cream-200 #f5edd8)
        ink: {
          DEFAULT: '#2c2416',
          light: '#524735',
          muted: '#665c4b',
          faint: '#716654',
        },
        // Dark mode text (WCAG AA on night-900 #15111e and night-800 #1e1928)
        silk: {
          DEFAULT: '#e8e0d4',
          muted: '#a89e8e',
          faint: '#968c7e',
        },
      },
      typography: (theme) => ({
        kolam: {
          css: {
            '--tw-prose-body': '#2c2416',
            '--tw-prose-headings': '#1a1408',
            '--tw-prose-lead': '#524735',
            '--tw-prose-links': '#a34824',
            '--tw-prose-bold': '#2c2416',
            '--tw-prose-counters': '#665c4b',
            '--tw-prose-bullets': '#7d5e15',
            '--tw-prose-hr': '#e8dbc0',
            '--tw-prose-quotes': '#524735',
            '--tw-prose-quote-borders': '#a34824',
            '--tw-prose-captions': '#665c4b',
            '--tw-prose-code': '#2c2416',
            '--tw-prose-pre-code': '#e8e0d4',
            '--tw-prose-pre-bg': '#1e1928',
            '--tw-prose-th-borders': '#e8dbc0',
            '--tw-prose-td-borders': '#f5edd8',
            '--tw-prose-invert-body': '#e8e0d4',
            '--tw-prose-invert-headings': '#fefdfb',
            '--tw-prose-invert-lead': '#a89e8e',
            '--tw-prose-invert-links': '#e07a4f',
            '--tw-prose-invert-bold': '#e8e0d4',
            '--tw-prose-invert-counters': '#a89e8e',
            '--tw-prose-invert-bullets': '#e8c462',
            '--tw-prose-invert-hr': '#2a2438',
            '--tw-prose-invert-quotes': '#a89e8e',
            '--tw-prose-invert-quote-borders': '#e07a4f',
            '--tw-prose-invert-captions': '#968c7e',
            '--tw-prose-invert-code': '#e8e0d4',
            '--tw-prose-invert-pre-code': '#e8e0d4',
            '--tw-prose-invert-pre-bg': '#0d0a14',
            '--tw-prose-invert-th-borders': '#2a2438',
            '--tw-prose-invert-td-borders': '#1e1928',
          },
        },
      }),
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
