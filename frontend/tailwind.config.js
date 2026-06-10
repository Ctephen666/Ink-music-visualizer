/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          50: "#f5f0e6",
          100: "#e8dfcf",
          300: "#bfc7bd",
          500: "#66736d",
          700: "#2d3430",
          900: "#111310",
          950: "#090a08",
        },
        celadon: {
          200: "#c4ded6",
          400: "#84afa4",
          600: "#426b63",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "HarmonyOS Sans SC",
          "Microsoft YaHei",
          "PingFang SC",
          "system-ui",
          "sans-serif",
        ],
        serif: ["Noto Serif SC", "STSong", "SimSun", "serif"],
      },
      boxShadow: {
        ink: "0 18px 48px rgba(0, 0, 0, 0.28)",
      },
    },
  },
  plugins: [],
};
