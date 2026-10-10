/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        warm: {
          50: '#FDFBF7',
          100: '#F9F6EE',
          200: '#F2ECE1',
          300: '#E5DDCF',
          400: '#C9BEAD',
          800: '#3D3831',
          900: '#23201C',
        },
        forest: {
          50: '#EDF7F2',
          100: '#D7EFE2',
          200: '#AFDFC6',
          300: '#7DC8A3',
          400: '#4FAA80',
          500: '#2D8A61',
          600: '#206D4C',
          700: '#19553B',
          800: '#14432F',
          900: '#0F3324',
        },
        heat: {
          low: '#10B981',       // High shade / low heat
          moderate: '#F59E0B',  // Moderate heat
          amber: '#D97706',     // High heat exposure
          high: '#EF4444',      // Critical heat
          extreme: '#B91C1C',   // Extreme hazard
        },
        charcoal: {
          50: '#F8F9FA',
          100: '#F1F3F5',
          200: '#E9ECEF',
          300: '#DEE2E6',
          400: '#CED4DA',
          500: '#ADB5BD',
          600: '#6C757D',
          700: '#495057',
          800: '#343A40',
          900: '#1A202C',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'subtle': '0 2px 8px -2px rgba(26, 32, 44, 0.05), 0 1px 4px -1px rgba(26, 32, 44, 0.03)',
        'card': '0 4px 20px -2px rgba(20, 40, 30, 0.06), 0 2px 6px -1px rgba(20, 40, 30, 0.03)',
        'elevation': '0 10px 30px -5px rgba(20, 40, 30, 0.08), 0 4px 12px -2px rgba(20, 40, 30, 0.04)',
      }
    },
  },
  plugins: [],
}
