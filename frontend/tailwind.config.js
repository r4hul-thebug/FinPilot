/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#08111f",
        mist: "#eef4f6",
        teal: "#33d1c6",
        sea: "#14263c",
        sand: "#ffcf72",
        coral: "#ff8a5b"
      },
      fontFamily: {
        sans: ["Manrope", "sans-serif"],
        display: ["Space Grotesk", "sans-serif"]
      },
      boxShadow: {
        glow: "0 24px 80px rgba(16, 185, 129, 0.15)"
      },
      backgroundImage: {
        "hero-grid":
          "radial-gradient(circle at top, rgba(51,209,198,0.24), transparent 30%), radial-gradient(circle at 80% 20%, rgba(255,138,91,0.20), transparent 25%)"
      }
    }
  },
  plugins: []
};

