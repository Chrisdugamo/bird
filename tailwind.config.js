/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Sora", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      colors: {
        // bird brand palette
        ink: {
          950: "#05070a",
          900: "#0a0e13",
          850: "#0e141b",
          800: "#131a23",
          700: "#1b242f",
          600: "#28323f",
        },
        bird: {
          50: "#e7fff5",
          100: "#c4fde6",
          200: "#8ff8cf",
          300: "#52edb4",
          400: "#23d99a",
          500: "#0fbf85", // primary
          600: "#06a472",
          700: "#08815c",
          800: "#0a664b",
          900: "#0a543f",
        },
      },
      boxShadow: {
        glow: "0 0 40px -8px rgba(35, 217, 154, 0.45)",
        "glow-sm": "0 0 24px -10px rgba(35, 217, 154, 0.55)",
        card: "0 24px 60px -20px rgba(0,0,0,0.65)",
      },
      backgroundImage: {
        "bird-gradient": "linear-gradient(135deg, #52edb4 0%, #0fbf85 45%, #08815c 100%)",
        "ink-radial":
          "radial-gradient(120% 120% at 80% -10%, rgba(15,191,133,0.16) 0%, rgba(5,7,10,0) 50%)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.6)", opacity: "0.6" },
          "100%": { transform: "scale(2.4)", opacity: "0" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s cubic-bezier(0.16,1,0.3,1) both",
        shimmer: "shimmer 2s infinite",
        "pulse-ring": "pulse-ring 2.4s cubic-bezier(0.4,0,0.2,1) infinite",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
