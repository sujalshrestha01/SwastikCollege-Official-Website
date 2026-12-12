import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { HelmetProvider } from "react-helmet-async";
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
