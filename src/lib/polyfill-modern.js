// Replaces next/dist/build/polyfills/polyfill-module (see next.config.ts). Every browser Next.js supports
// already has Array.at/flat/flatMap, Object.fromEntries/hasOwn and friends; only URL.canParse is newer.
if (!("canParse" in URL)) {
  URL.canParse = function (url, base) {
    try {
      return !!new URL(url, base);
    } catch {
      return false;
    }
  };
}
