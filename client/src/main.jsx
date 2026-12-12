import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { HelmetProvider } from "react-helmet-async";
// Fonts are bundled with the site instead of loaded from Google Fonts, so text
// doesn't wait on connections to two extra servers. These are the same variable
// fonts Google served: Fraunces with its optical-size axis (plus italic),
// Inter and JetBrains Mono.
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/fraunces/opsz-italic.css";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./index.css";
import App from "./App.jsx";

// Pre-rendered pages ship their own <title>/<meta> tags (scripts/prerender.js).
// Drop them so the tags each page sets at runtime are the only ones.
document
  .querySelectorAll("head [data-prerendered]")
  .forEach((el) => el.remove());

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>,
);
