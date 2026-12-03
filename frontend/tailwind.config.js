/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#000000',
          container: '#131b2e',
          'on-container': '#7c839b',
        },
        secondary: {
          DEFAULT: '#9b4500',
          container: '#fd8a42',
          'on-container': '#682c00',
        },
        teal: {
          DEFAULT: '#0c9488',
          light: '#6bd8cb',
          fixed: '#89f5e7',
          'on-fixed': '#00201d',
        },
        surface: {
          DEFAULT: '#f8f9ff',
          bright: '#f8f9ff',
          dim: '#cbdbf5',
          low: '#eff4ff',
          container: '#e5eeff',
          high: '#dce9ff',
          highest: '#d3e4fe',
          white: '#ffffff',
        },
        'on-surface': '#0b1c30',
        'on-surface-variant': '#45464d',
        outline: '#76777d',
        'outline-variant': '#c6c6cd',
        error: '#ba1a1a',
      },
      fontFamily: {
        headline: ['Montserrat', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      fontSize: {
        'headline-xl':  ['48px', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '700' }],
        'headline-lg':  ['32px', { lineHeight: '1.3', letterSpacing: '-0.01em', fontWeight: '600' }],
        'headline-md':  ['24px', { lineHeight: '1.4', fontWeight: '600' }],
        'body-lg':      ['18px', { lineHeight: '1.6' }],
        'body-md':      ['16px', { lineHeight: '1.5' }],
        'label-md':     ['14px', { lineHeight: '1', letterSpacing: '0.05em', fontWeight: '600' }],
        'label-sm':     ['12px', { lineHeight: '1', fontWeight: '500' }],
      },
      borderRadius: {
        sm:      '0.25rem',
        DEFAULT: '0.5rem',
        md:      '0.75rem',
        lg:      '1rem',
        xl:      '1.5rem',
      },
      maxWidth: {
        container: '1280px',
      },
      spacing: {
        18: '4.5rem',
        22: '5.5rem',
      },
      boxShadow: {
        card:       '0 2px 4px rgba(11,28,48,0.06), 0 8px 24px rgba(11,28,48,0.04)',
        'card-hover':'0 4px 8px rgba(11,28,48,0.1), 0 16px 40px rgba(11,28,48,0.08)',
        input:      '0 0 0 3px rgba(12,148,136,0.15)',
      },
    },
  },
  plugins: [],
};
