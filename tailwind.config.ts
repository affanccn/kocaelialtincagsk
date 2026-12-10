import type { Config } from "tailwindcss";

/**
 * Renkler logodan türetildi ve app/globals.css içindeki CSS değişkenlerine bağlı.
 * Paleti değiştirmek için yalnızca globals.css'teki :root değişkenlerini güncelleyin.
 */
const withVar = (name: string) => `rgb(var(${name}) / <alpha-value>)`;

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./sections/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1.25rem", md: "2rem" },
      screens: { "2xl": "1360px" },
    },
    extend: {
      colors: {
        night: withVar("--c-night"), // neredeyse siyah yeşil arka plan
        pitch: {
          950: withVar("--c-pitch-950"),
          900: withVar("--c-pitch-900"), // logo: koyu yeşil zemin
          800: withVar("--c-pitch-800"), // logo: zümrüt yeşil
          700: withVar("--c-pitch-700"),
          500: withVar("--c-pitch-500"),
        },
        gold: {
          DEFAULT: withVar("--c-gold"), // logo: altın
          light: withVar("--c-gold-light"), // logo: parlak altın
          dark: withVar("--c-gold-dark"),
        },
        chalk: withVar("--c-chalk"), // saha çizgisi beyazı
      },
      fontFamily: {
        display: ["var(--font-display)", "Impact", "sans-serif"],
        condensed: ["var(--font-condensed)", "Arial Narrow", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        poster: "-0.01em",
      },
      keyframes: {
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
      },
      animation: {
        marquee: "marquee var(--marquee-duration, 30s) linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
