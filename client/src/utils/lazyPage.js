import { lazy } from "react";

const RELOAD_KEY = "chunk-reload";

/**
 * React.lazy with one safety net: after a new deploy, a browser that still has
 * the old page open will ask for code files that no longer exist. In that case
 * reload the page once to pick up the new version instead of showing a crash.
 */
export default function lazyPage(importer) {
  // During build-time pre-rendering there is no browser to reload.
  if (typeof window === "undefined") return lazy(importer);
  return lazy(() =>
    importer()
      .then((mod) => {
        sessionStorage.removeItem(RELOAD_KEY);
        return mod;
      })
      .catch((err) => {
        if (!sessionStorage.getItem(RELOAD_KEY)) {
          sessionStorage.setItem(RELOAD_KEY, "1");
          window.location.reload();
          return new Promise(() => {}); // wait for the reload
        }
        throw err;
      }),
  );
}
