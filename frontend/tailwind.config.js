/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        dekho: {
          DEFAULT: "#2563eb",
          hover: "#1d4ed8",
          muted: "#eff6ff",
          dark: "#1a1a1a",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 3px rgba(0,0,0,.08), 0 4px 12px rgba(0,0,0,.04)",
        header: "0 2px 8px rgba(0,0,0,.06)",
      },
    },
  },
  plugins: [],
};