/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./pages/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        rukolix: {
          primary: "#b40707",
          primaryRed: "#8a0303",
          success: "#22C55E",
          warning: "#F59E0B",
          danger: "#EF4444",
          white: "#FFFFFF",
          black: "#000000",
          text: "#1F2937",
          background: "#F9FAFB",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
