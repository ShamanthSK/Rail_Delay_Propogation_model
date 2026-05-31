/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0f172a",
        rail: "#0f766e",
        signal: "#d97706",
        alert: "#b91c1c",
        skyline: "#164e63",
      },
      boxShadow: {
        panel: "0 20px 50px rgba(15, 23, 42, 0.12)",
      },
    },
  },
  plugins: [],
};
