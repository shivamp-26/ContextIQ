/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#101120",
          900: "#181A29",
          800: "#232538",
          700: "#2E3148",
          600: "#3E4262",
          400: "#8B8FB0",
          200: "#C7C9DC",
        },
        paper: {
          DEFAULT: "#F5F2EA",
          soft: "#EDE9DD",
          dim: "#DFDACB",
        },
        amber: {
          highlight: "#F2B705",
          deep: "#C98A00",
        },
        route: {
          index: "#5B8DEF",
          search: "#5FB88A",
          general: "#B98FF5",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,17,32,0.06), 0 8px 24px -12px rgba(16,17,32,0.18)",
      },
      borderRadius: {
        xl2: "1.1rem",
      },
      keyframes: {
        blink: {
          "0%, 80%, 100%": { opacity: "0.2" },
          "40%": { opacity: "1" },
        },
        rise: {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        swipe: {
          "0%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
      },
      animation: {
        blink1: "blink 1.4s infinite ease-in-out both",
        blink2: "blink 1.4s infinite ease-in-out both 0.2s",
        blink3: "blink 1.4s infinite ease-in-out both 0.4s",
        rise: "rise 0.25s ease-out both",
        swipe: "swipe 0.5s ease-out both",
      },
    },
  },
  plugins: [],
};
