/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      screens: {
        'mobile': '1050px',
      },
      colors: {
        // Blue colors 
        blue: {
          100: '#F0F7FE',
          200: '#DDECFC',
          300: '#C3DEFA',
          400: '#9ACAF6',
          500: '#488EE9',
          600: '#3271DD',
          700: '#133083',
          800: '#0A1A49',
          900: '#050D2B',
          light: '#C3DEFA',
          primary: '#3271DD',
          dark: '#050D2B',
        },
        // Neutral colors 
        neutral: {
          100: '#F8F9FA',
          200: '#E9ECEF',
          300: '#DEE2E6',
          400: '#CED4DA',
          500: '#ADB5BD',
          600: '#6C757D',
          700: '#495057',
          800: '#343A40',
          900: '#212529',
          black: '#000000',
          white: '#FFFFFF',
        },
        // Green colors 
        green: {
          100: '#DFF9E5',
          200: '#C0F2CC',
          300: '#8FE6A4',
          400: '#57D175',
          500: '#34C759',
          600: '#22973F',
          700: '#1E7735',
          800: '#1D5E2E',
          900: '#194E28',
        },
        // Red colors 
        red: {
          100: '#FFEBEE',
          200: '#FFCDD2',
          300: '#EF9A9A',
          400: '#E57373',
          500: '#F44336',
          600: '#E53935',
          700: '#D32F2F',
          800: '#C62828',
          900: '#B71C1C',
        },
        // Orange colors 
        orange: {
          100: '#FFE1DF',
          200: '#FFC8C5',
          300: '#FFA29D',
          400: '#FF6C64',
          500: '#FF3B30',
          600: '#ED2015',
          700: '#C8170D',
          800: '#A5170F',
          900: '#881A14',
        },
       
       
        // Default colors
        default: {
          white: '#FFFFFF',
          alert: '#4F46E5',
        },
        // Basic colors
        white: '#FFFFFF',
        black: '#000000',
        // Additional colors
        colors: {
          green: '#34C759',
          red: '#F44336',
          orange: '#FF3B30',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // Typography from tokens
        'heading-1': ['16px', { lineHeight: '16px', letterSpacing: '0px' }],
        'heading-2': ['16px', { lineHeight: '16px', letterSpacing: '0px' }],
        'heading-3': ['16px', { lineHeight: '16px', letterSpacing: '0px' }],
        'subtitle-1': ['16px', { lineHeight: '16px', letterSpacing: '0px' }],
        'subtitle-2': ['16px', { lineHeight: '16px', letterSpacing: '0px' }],
        'body-1-semibold': ['16px', { lineHeight: '16px', letterSpacing: '0px' }],
        'body-1-medium': ['16px', { lineHeight: '16px', letterSpacing: '0px' }],
        'body-2-semibold': ['16px', { fontWeight: '500' }],
        'body-2-medium': ['16px', {  fontWeight: '400' }],
        'body-2-regular': ['16px', { fontWeight: '300' }],
        'button': ['16px', { fontWeight: '500', fontFamily: 'Roboto, sans-serif' }],
        'title-4': ['16px', { lineHeight: '16px', letterSpacing: '0px' }],
        'body-2-14': ['16px', { lineHeight: '16px', letterSpacing: '0px' }],
      },
      fontWeight: {
        // Font weights from tokens
        'heading-1': '400',
        'heading-2': '400',
        'heading-3': '400',
        'subtitle-1': '400',
        'subtitle-2': '400',
        'body-1-semibold': '400',
        'body-1-medium': '400',
        'body-2-semibold': '600',
        'body-2-medium': '500',
        'body-2-regular': '400',
        'button': '400',
        'title-4': '400',
        'body-2-14': '400',
        'button-l': '400',
      },
      boxShadow: {
        // Effects from tokens
        'shadow-1': '0px 0px 0px 0px rgba(0, 0, 0, 0)',
        'shadow-2': '0px 0px 0px 0px rgba(0, 0, 0, 0)',
      },
      gridTemplateColumns: {
        // Grid system from tokens
        'desktop-layout': 'repeat(12, 1fr)',
        'responsive-layout': 'repeat(12, 1fr)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-left': 'slideLeft 0.5s ease-out',
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideLeft: {
          '0%': { transform: 'translateX(20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
}