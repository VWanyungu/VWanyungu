/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Theme tokens: the RGB triplets live in index.css per [data-theme], so opacity modifiers (ink/10) keep working
      colors: {
        darkcyan: '#008B8B',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        canvas: 'rgb(var(--canvas) / <alpha-value>)',
        card: 'rgb(var(--card) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        'green-forest': 'rgb(var(--accent) / <alpha-value>)',
      },
      fontFamily: {
        rubik: ['Rubik', 'sans-serif'],
        'mono-dm': ['DM Mono', 'monospace'],
        display: ['Playfair Display', 'serif'],
      },
    },
  },
  plugins: [],
}
