/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand
        primary: { DEFAULT: '#6C3BFF', hover: '#5A2AE6', pressed: '#481FC2', soft: '#F5F2FF' },
        // Accents
        coral: '#FF6B6B',
        mango: '#FFB938',
        mint: '#42CBA5',
        sky: '#55B9F5',
        berry: '#FF8FBA',
        // Neutrals
        bg: '#FFFCF8',
        surface: '#FFFFFF',
        textPrimary: '#211B2D',
        textSecondary: '#68627A',
        border: '#E8E5EF',
      },
      fontFamily: {
        sans: ['"Host Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '0.875rem' }],
        display: ['2.25rem', { lineHeight: '2.625rem', fontWeight: '800' }],
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
        '4xl': '2.5rem',
      },
      boxShadow: {
        card: '0 1px 3px rgba(33,27,45,0.08), 0 4px 12px rgba(33,27,45,0.06)',
        'card-hover': '0 8px 24px rgba(33,27,45,0.14), 0 2px 8px rgba(33,27,45,0.08)',
        'card-lg': '0 10px 15px -3px rgba(33,27,45,0.1), 0 4px 6px -4px rgba(33,27,45,0.08)',
        feature: '0 20px 40px -8px rgba(108,59,255,0.25)',
        nav: '0 -1px 0 rgba(33,27,45,0.06), 0 -4px 16px rgba(33,27,45,0.06)',
      },
      screens: {
        xs: '390px',
      },
    },
  },
  plugins: [],
}
