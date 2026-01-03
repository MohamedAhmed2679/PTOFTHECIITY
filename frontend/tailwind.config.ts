import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0078d4',
        secondary: '#106ebe',
        success: '#107c10',
        warning: '#f7630c',
        danger: '#d13438',
      },
    },
  },
  plugins: [],
};

export default config;
