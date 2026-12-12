import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#14201b",
        muted: "#64706a",
        canvas: "#f5f7f2",
        brand: "#246b50",
        "brand-dark": "#173f30",
        "brand-soft": "#e8f3ec",
        lime: "#d9efaa",
        line: "#e3e8e1",
      },
      fontFamily: {
        sans: ["var(--font-cairo)", "Cairo", "Tajawal", "Arial", "sans-serif"],
      },
      boxShadow: {
        soft: "0 18px 50px -12px rgba(20, 32, 27, 0.14)",
        card: "0 1px 2px rgba(20, 32, 27, 0.04), 0 8px 24px -12px rgba(20, 32, 27, 0.10)",
        glow: "0 10px 30px -8px rgba(36, 107, 80, 0.45)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        "float-slow": "float 8s ease-in-out infinite 1s",
        "fade-up": "fade-up .7s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
