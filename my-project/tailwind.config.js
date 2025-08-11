// tailwind.config.js
module.exports = {
  content: ["./src/**/*.{html,js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        roman: ['"Times New Roman"', 'Georgia', 'serif'],
      },
      fontSize: {
        base: '15px',
        sm: '14px',
        md: '16px',
        lg: '18px',
        xl: '22px',
      },
      colors: {
        primary: '#2563eb', // Tailwind blue-600
        softGray: '#f9fafb',
        lightBorder: '#e5e7eb',
      },
    },
  },
  plugins: [],
};
