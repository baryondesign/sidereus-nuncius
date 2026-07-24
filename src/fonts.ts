// Self-hosted woff2 via @fontsource. These CSS imports pull the font files out
// of node_modules and Vite bundles them into the build — no Google Fonts CDN
// call at runtime, so layout stays stable.

// Galileo's voice — serif. Literata (screen-optimised) is the default; EB
// Garamond is loaded too so the body face can be swapped by changing one custom
// property (--font-body) for a side-by-side judgement on a real phone.
import "@fontsource-variable/literata/wght.css";
import "@fontsource-variable/literata/wght-italic.css";
import "@fontsource-variable/eb-garamond/wght.css";
import "@fontsource-variable/eb-garamond/wght-italic.css";

// Editorial voice — Atkinson Hyperlegible.
import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import "@fontsource/atkinson-hyperlegible/400-italic.css";

// Observation data — IBM Plex Mono, wired for later tabular material.
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
