import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx,js,jsx}",
    "./pages/**/*.{ts,tsx,js,jsx}",
    "./components/**/*.{ts,tsx,js,jsx}",
    "./src/**/*.{ts,tsx,js,jsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1312px",
      },
    },
    extend: {
      fontFamily: {
        sans: ['var(--font-poppins)', 'Poppins', 'var(--font-telugu)', 'var(--font-deva)', 'var(--font-tamil)', 'var(--font-kannada)', 'var(--font-malayalam)', 'var(--font-oriya)', 'var(--font-bengali)', 'var(--font-gujarati)', 'sans-serif'],
        heading: ['var(--font-poppins)', 'Poppins', 'var(--font-telugu)', 'var(--font-deva)', 'var(--font-tamil)', 'var(--font-kannada)', 'var(--font-malayalam)', 'var(--font-oriya)', 'var(--font-bengali)', 'var(--font-gujarati)', 'sans-serif'],
        body: ['var(--font-poppins)', 'Poppins', 'var(--font-telugu)', 'var(--font-deva)', 'var(--font-tamil)', 'var(--font-kannada)', 'var(--font-malayalam)', 'var(--font-oriya)', 'var(--font-bengali)', 'var(--font-gujarati)', 'sans-serif'],
        serif: ['var(--font-poppins)', 'Poppins', 'var(--font-telugu)', 'var(--font-deva)', 'var(--font-tamil)', 'var(--font-kannada)', 'var(--font-malayalam)', 'var(--font-oriya)', 'var(--font-bengali)', 'var(--font-gujarati)', 'sans-serif'],
      },
      colors: {
        // Vaikuntham Blue ramp (GVD-standard redesign). Use for brand
        // surfaces; semantic tokens (primary, muted…) stay preferred for UI.
        vk: {
          50: "#F5F7FF",
          100: "#EEF2FF",
          200: "#DCE4FF",
          300: "#B9C8FB",
          400: "#7F9BEF",
          500: "#2F5BD3",
          600: "#2448B4",
          700: "#1E3A8A",
          800: "#172B6E",
          900: "#0A1233",
        },
        ink: {
          DEFAULT: "#1D1B20",
          soft: "#5C5C66",
        },
        // Registers the gold palette with Tailwind so opacity modifiers work.
        //
        // WHY: `gold` only ever existed as hand-written utilities in
        // globals.css (.text-gold / .bg-gold / .border-gold). Those work, but
        // Tailwind cannot generate a modifier for a colour it doesn't know, so
        // every `bg-gold/10`, `border-gold/20`, `divide-gold/20`, `text-gold/60`
        // and `ring-gold/30` across the campaign pages compiled to NOTHING —
        // all the soft gold tints, hairline borders and dividers were simply
        // absent on the live site. Registering it here emits those classes.
        //
        // The globals.css utilities are deliberately left in place: they sit
        // after the generated ones in the utilities layer and therefore still
        // win, so plain `text-gold` keeps its deeper, higher-contrast shade
        // and nothing that renders today changes appearance.
        gold: {
          DEFAULT: "hsl(var(--gold))",
          deep: "hsl(var(--gold-deep))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(30px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "blob": {
          "0%, 100%": { borderRadius: "42% 58% 62% 38% / 45% 42% 58% 55%" },
          "50%": { borderRadius: "58% 42% 38% 62% / 55% 58% 42% 45%" },
        },
        "marquee": {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
      },
      boxShadow: {
        card: "0 10px 15px -3px rgba(29,27,32,0.08), 0 4px 6px -4px rgba(29,27,32,0.06)",
        lift: "0 22px 40px -18px rgba(30,58,138,0.35)",
        nav: "0 8px 24px -12px rgba(23,23,23,0.18)",
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-up": "fade-up 0.8s ease-out",
        "float": "float 3s ease-in-out infinite",
        "blob": "blob 12s ease-in-out infinite",
        "marquee": "marquee 40s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
