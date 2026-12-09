import { brand } from "@milo/config/brand";

export const THEME_STORAGE_KEY = "milo-theme";

/**
 * Runs before the page paints, so a "glow" user never sees a flash of the dark theme.
 * Put it in <head> with dangerouslySetInnerHTML (it is our own fixed string, not user input).
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="dark"&&t!=="glow"){t="${brand.defaultTheme}"}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="${brand.defaultTheme}"}})();`;
