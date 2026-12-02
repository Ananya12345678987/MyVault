/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        bg: "#F7F7F5",

        surface: "#FFFFFF",
        "surface-alt": "#F0F0ED",

        border: "#E4E4E0",

        text: "#262626",
        "text-muted": "#737373",

        "vault-green": "#5F7F5B",
        "vault-green-hover": "#4D6A4A",

        amber: "#A87420",
        danger: "#E5645F",
      },

      fontFamily: {
        heading: ["Space Grotesk", "sans-serif"],
        body: ["IBM Plex Sans", "sans-serif"],
                mono: ["IBM Plex Mono", "monospace"],
      },

      boxShadow: {
        glow: "0 0 0 1px rgba(45,212,160,0.35), 0 8px 30px -10px rgba(45,212,160,0.3)",
      },
    },
  },

  plugins: [],
};