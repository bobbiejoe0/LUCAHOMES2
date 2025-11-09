/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#667eea',
        primaryDark: '#5a67d8',
        secondary: '#ed8936',
        secondaryLight: '#fbb6ce',
        accent: '#38b2ac',
        textDark: '#1a202c',
        textLight: '#4a5568',
        backgroundLight: '#f7fafc',
        borderColor: '#e2e8f0',
        success: '#48bb78',
        warning: '#ed8936',
        error: '#f56565',
      },
      fontFamily: {
        sans: ['Montserrat', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'Noto Sans'],
        serif: ['Playfair Display', 'ui-serif', 'Georgia', 'Cambria', 'Times New Roman', 'Times'],
      },
      boxShadow: {
        card: '0 5px 20px rgba(0, 0, 0, 0.1)',
      },
      borderRadius: {
        xl2: '1rem',
      },
    },
  },
  plugins: [],
};
