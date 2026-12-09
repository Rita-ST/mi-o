/**
 * Everything that makes Miło "Miło" lives here.
 * The final name is not decided yet: change it here and every app follows.
 */
export const brand = {
  name: "Miło",
  /** How the wordmark is written in the logo (lower case). */
  wordmark: "miło",
  tagline: "Something delicious is coming your way.",
  country: "Eswatini",
  currency: "SZL",
  currencySymbol: "E",
  phonePrefix: "+268",
  launchArea: "Siphofaneni",
  defaultTheme: "dark",
  themes: ["dark", "glow"],
} as const;

export type ThemeName = (typeof brand.themes)[number];
