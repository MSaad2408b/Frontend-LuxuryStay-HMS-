/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Sora', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          950: '#070B14',
          900: '#0B1220',
          850: '#0F172A',
          800: '#111A2C',
          750: '#162034',
          700: '#1B2740',
          600: '#26344F',
          500: '#3A4A69',
        },
        accent: {
          DEFAULT: '#F59E0B',
          soft: '#FCD34D',
          deep: '#B45309',
        },
        mint: {
          DEFAULT: '#10B981',
          soft: '#6EE7B7',
          deep: '#047857',
        },
        paper: '#FAFAF9',
        sand: {
          50: '#FAF7F2',
          100: '#F4EEE4',
          200: '#E9DFCE',
          300: '#D9C9B0',
        },
        clay: {
          50: '#FBF3EE',
          100: '#F5E4D8',
          200: '#EAC7B2',
          300: '#DCA98A',
          500: '#C2663C',
          600: '#A8552F',
          700: '#8A4425',
        },
        pine: {
          50: '#EEF4F0',
          100: '#DCE8E1',
          300: '#A9C1B2',
          500: '#5C7A68',
          700: '#3C5A48',
        },
      },
      borderRadius: {
        sm: '4px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        '2xl': '24px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(28,25,23,.04), 0 10px 30px -18px rgba(28,25,23,.25)',
        lift: '0 2px 6px rgba(28,25,23,.06), 0 20px 40px -20px rgba(28,25,23,.3)',
        admin: '0 1px 0 rgba(255,255,255,.04) inset',
        pop: '0 24px 60px -24px rgba(7,11,20,.55)',
      },
      fontSize: {
        '2xs': ['11px', '16px'],
      },
      transitionTimingFunction: {
        swift: 'cubic-bezier(.2,.8,.2,1)',
      },
    },
  },
  plugins: [],
}
