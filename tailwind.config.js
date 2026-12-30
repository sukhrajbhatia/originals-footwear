/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.js",
    "./public/js/**/*.js",
    "./server.js"
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#F7F5F0",
        surface: "#EFECE4",
        stone: "#E5E0D5",
        ink: "#0E0E10",
        obsidian: "#09090B",
        charcoal: "#3F3F46",
        muted: "#6B6A66",
        accent: "#E03A2F",
        "accent-dark": "#B92B21",
        "accent-soft": "#FBEAE8",
        forest: "#1D4034"
      },
      fontFamily: {
        display: ["'Archivo'", "system-ui", "sans-serif"],
        sans: ["'Plus Jakarta Sans'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"]
      },
      boxShadow: {
        editorial: "0 24px 60px -20px rgba(14, 14, 16, 0.16)",
        card: "0 12px 32px -12px rgba(14, 14, 16, 0.10)",
        glow: "0 14px 40px -10px rgba(224, 58, 47, 0.35)"
      }
    }
  },
  plugins: []
};
