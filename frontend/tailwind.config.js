/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'sos-dark': '#0f172a',
        'sos-panel': '#1e293b',
        'sos-accent': '#38bdf8',
        'sos-critical': '#ef4444',
        'sos-severe': '#f97316',
        'sos-moderate': '#eab308',
        'sos-minor': '#3b82f6',
        'sos-normal': '#22c55e'
      }
    },
  },
  plugins: [],
}
