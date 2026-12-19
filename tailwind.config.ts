import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0B6B3A',
        accent: '#F2A900',
        ink: '#12211A',
        muted: '#55645C',
        background: '#F7F8F5',
        surface: '#FFFFFF',
        danger: '#B3261E',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      spacing: {
        '4': '4px',
        '8': '8px',
        '16': '16px',
        '24': '24px',
        '32': '32px',
      },
      borderRadius: {
        DEFAULT: '12px',
      },
      fontSize: {
        'xs': '14px',
        'sm': '16px',
        'base': '16px',
        'lg': '22px',
        'xl': '22px',
        '2xl': '40px',
        '3xl': '40px',
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
      },
    },
  },
  plugins: [],
};

export default config;