/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        verde: "#004437",
        verdeOscuro: "#00352b",
        dorado: "#c99b45",
        crema: "#fbf4e8",
        cremaClaro: "#fffaf2",
        beige: "#f5ead8"
      },
      fontFamily: {
        titulo: ["Georgia", "serif"],
        texto: ["Inter", "Arial", "sans-serif"]
      },
      boxShadow: {
        suave: "0 10px 25px rgba(0,0,0,0.08)"
      }
    }
  },
  plugins: []
};
