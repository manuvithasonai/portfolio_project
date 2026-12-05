/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#20233b",
        muted: "#85899f",
        lilac: "#7557e8",
        canvas: "#f7f8fc",
      },
      fontFamily: {
        sans: ["DM Sans", "sans-serif"],
        display: ["Manrope", "sans-serif"],
      },
      boxShadow: {
        card: "0 10px 35px rgba(34, 36, 67, 0.045)",
      },
    },
  },
  plugins: [],
};
