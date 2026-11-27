import next from "eslint-config-next";

const config = [
  ...next,
  {
    rules: {
      // Internal links are plain <a> on purpose: full page loads let the browser run a
      // cross-document view transition (the portrait glides from the list into the article).
      "@next/next/no-html-link-for-pages": "off",
    },
  },
  { ignores: [".next/**", "node_modules/**", "out/**", "test-results/**", "playwright-report/**", "public/admin/**"] },
];

export default config;
