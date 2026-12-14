// Tailwind v4 runs through @tailwindcss/vite — no PostCSS plugins needed.
// This file exists to prevent PostCSS from walking up to the parent directory
// and finding an unrelated (and UTF-16-encoded) postcss.config.cjs there.
module.exports = { plugins: {} };
