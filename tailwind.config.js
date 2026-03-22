/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'ctf-dark': '#0a0b14',
        'ctf-card': 'rgba(17, 18, 27, 0.75)',
        'ctf-accent': '#00ffcc',
        'ctf-secondary': '#8b5cf6',
        'ctf-green': '#10b981',
      },
      backgroundImage: {
        'futuristic-mesh': "radial-gradient(circle at 50% 50%, rgba(0, 255, 204, 0.05) 0%, transparent 50%), radial-gradient(circle at 100% 0%, rgba(139, 92, 246, 0.05) 0%, transparent 50%)",
      },
      boxShadow: {
        'glow-accent': '0 0 15px rgba(0, 255, 204, 0.3)',
        'glow-secondary': '0 0 15px rgba(139, 92, 246, 0.3)',
      }
    },
  },
  plugins: [],
}
