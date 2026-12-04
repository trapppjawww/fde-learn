import localFont from "next/font/local";

/** Display/UI. Variable wght axis only, latin, self-hosted. */
export const fontDisplay = localFont({
  src: "../fonts/bricolage-grotesque-latin-wght-normal.woff2",
  variable: "--font-display",
  weight: "200 800",
  display: "swap",
  adjustFontFallback: "Arial",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

/** Reading face. Variable wght axis only, latin, self-hosted. Brand choice. */
export const fontBody = localFont({
  src: "../fonts/source-serif-4-latin-wght-normal.woff2",
  variable: "--font-body",
  weight: "200 900",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  fallback: ["Georgia", "serif"],
});

/** Readouts only — never paragraphs. */
export const fontMono = localFont({
  src: [
    { path: "../fonts/ibm-plex-mono-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ibm-plex-mono-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-mono",
  display: "swap",
  adjustFontFallback: "Arial",
  fallback: ["ui-monospace", "monospace"],
});
