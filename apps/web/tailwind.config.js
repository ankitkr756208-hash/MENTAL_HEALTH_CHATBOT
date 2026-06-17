export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefbf8",
          100: "#d3f5ee",
          500: "#2f9e8f",
          600: "#258477",
          700: "#1f6c62",
        },
      },
      boxShadow: {
        soft: "0 12px 32px rgba(21, 33, 43, 0.12)",
      },
    },
  },
  plugins: [],
};
