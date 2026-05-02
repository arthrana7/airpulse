/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html","./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"','system-ui','sans-serif'],
        mono: ['"JetBrains Mono"','monospace'],
        display: ['"Plus Jakarta Sans"','sans-serif'],
      },
      colors: {
        aqi: {
          good:      '#22c55e',
          moderate:  '#eab308',
          usg:       '#f97316',
          unhealthy: '#ef4444',
          very:      '#a855f7',
          hazardous: '#991b1b',
        }
      },
      animation: {
        'fade-in':    'fadeIn 0.25s ease-out',
        'slide-up':   'slideUp 0.3s ease-out',
        'pop':        'pop 0.3s cubic-bezier(0.34,1.56,0.64,1)',
        'pulse-ring': 'pulseRing 2s ease-in-out infinite',
        'shimmer':    'shimmer 1.6s linear infinite',
        'spin-slow':  'spin 2s linear infinite',
      },
      keyframes: {
        fadeIn:    { from:{opacity:0}, to:{opacity:1} },
        slideUp:   { from:{opacity:0,transform:'translateY(10px)'}, to:{opacity:1,transform:'translateY(0)'} },
        pop:       { '0%':{transform:'scale(0.94)',opacity:0},'100%':{transform:'scale(1)',opacity:1} },
        pulseRing: { '0%,100%':{boxShadow:'0 0 0 0 currentColor'},'50%':{boxShadow:'0 0 0 8px transparent'} },
        shimmer:   { '0%':{backgroundPosition:'-1000px 0'},'100%':{backgroundPosition:'1000px 0'} },
      },
    },
  },
  plugins: [],
}
