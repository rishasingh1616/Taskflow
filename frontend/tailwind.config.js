/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0B1320',
          900: '#101B2D',
          800: '#172642',
          700: '#223457',
          600: '#314873',
        },
        amber: {
          400: '#F2A93B',
          500: '#E8901A',
          600: '#C9760E',
        },
        mist: {
          50: '#F7F8FB',
          100: '#EEF1F7',
          200: '#DFE4ED',
          300: '#C7CEDC',
        },
        flow: {
          todo: '#94A3B8',
          progress: '#E8901A',
          review: '#7C9CF0',
          done: '#34B27B',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 27, 45, 0.06), 0 8px 24px -8px rgba(16, 27, 45, 0.12)',
      },
    },
  },
  plugins: [],
};
