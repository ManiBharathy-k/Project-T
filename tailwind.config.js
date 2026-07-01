/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/**/*.{ts,tsx,html}',
    './electron/**/*.{ts,tsx}'
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Industrial Dark Theme
        bg: {
          base:    '#0d0f14',
          surface: '#161b22',
          elevated:'#1c2128',
          overlay: '#21262d',
        },
        border: {
          DEFAULT: '#21262d',
          subtle:  '#161b22',
          strong:  '#30363d',
        },
        accent: {
          DEFAULT: '#f0a500',
          hover:   '#f5b830',
          muted:   '#f0a50020',
          dim:     '#a06b00',
        },
        text: {
          primary: '#e6edf3',
          secondary:'#8b949e',
          muted:   '#6e7681',
          inverse: '#0d0f14',
        },
        status: {
          success: '#3fb950',
          warning: '#d29922',
          error:   '#f85149',
          info:    '#58a6ff',
          pending: '#8b949e',
        },
        // Template colors
        label: {
          dark:   '#1a1e24',
          navy:   '#0d1b2a',
          amber:  '#f0a500',
          white:  '#f0f0f0',
          steel:  '#2c3e50',
        }
      },
      fontFamily: {
        sans:  ['Inter', 'system-ui', 'sans-serif'],
        mono:  ['Roboto Mono', 'Consolas', 'monospace'],
        label: ['Roboto', 'Arial', 'sans-serif'],
      },
      fontSize: {
        '2xs': '0.625rem',
        xs:    ['0.75rem',  { lineHeight: '1rem' }],
        sm:    ['0.875rem', { lineHeight: '1.25rem' }],
        base:  ['1rem',     { lineHeight: '1.5rem' }],
        lg:    ['1.125rem', { lineHeight: '1.75rem' }],
        xl:    ['1.25rem',  { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem',   { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
      },
      spacing: {
        'panel': '280px',
        'panel-sm': '220px',
        'toolbar': '48px',
        'statusbar': '28px',
      },
      borderRadius: {
        sm:  '3px',
        DEFAULT: '5px',
        md:  '7px',
        lg:  '10px',
        xl:  '14px',
      },
      boxShadow: {
        'panel':   '0 0 0 1px #21262d',
        'card':    '0 2px 8px 0 rgba(0,0,0,0.4)',
        'card-hover': '0 4px 16px 0 rgba(0,0,0,0.5)',
        'accent':  '0 0 0 2px #f0a50050',
        'glow':    '0 0 20px 0 rgba(240,165,0,0.15)',
        'inset':   'inset 0 1px 0 0 rgba(255,255,255,0.05)',
      },
      animation: {
        'fade-in':     'fadeIn 0.15s ease-out',
        'slide-up':    'slideUp 0.2s ease-out',
        'slide-right': 'slideRight 0.2s ease-out',
        'pulse-slow':  'pulse 3s ease-in-out infinite',
        'spin-slow':   'spin 3s linear infinite',
      },
      keyframes: {
        fadeIn:    { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp:   { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideRight:{ from: { opacity: '0', transform: 'translateX(-6px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
      }
    }
  },
  plugins: []
}
