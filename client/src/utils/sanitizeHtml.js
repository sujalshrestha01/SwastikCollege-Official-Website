import DOMPurify from "dompurify";

// Every rich-text HTML string from the API must pass through this before it
// reaches dangerouslySetInnerHTML. The server already sanitizes on save; this
// is the second layer (and covers content saved before that was added).
// Keep this config in sync with server/utils/sanitizeHtml.js.

// TinyMCE's "media" plugin embeds videos as <iframe>; only these hosts allowed.
const ALLOWED_IFRAME_HOSTS = [
  "www.youtube.com",
  "youtube.com",
  "www.youtube-nocookie.com",
  "player.vimeo.com",
];

// DOMPurify needs a browser DOM. During build-time pre-rendering there is none,
// so rich text is left out of the static HTML and filled in by the browser.
const canSanitize = typeof window !== "undefined" && DOMPurify.isSupported;

if (canSanitize) {
  DOMPurify.addHook("uponSanitizeElement", (node, data) => {
    if (data.tagName !== "iframe") return;
    let host = "";
    try {
      const url = new URL(node.getAttribute("src") || "");
      if (url.protocol === "https:") host = url.hostname;
    } catch {
      // invalid/relative src — treated as not allowed
    }
    if (!ALLOWED_IFRAME_HOSTS.includes(host)) node.remove();
  });

  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "A" && node.getAttribute("target") === "_blank") {
      node.setAttribute("rel", "noopener noreferrer");
    }
  });
}

const CONFIG = {
  USE_PROFILES: { html: true },
  ADD_TAGS: ["iframe"],
  ADD_ATTR: ["target", "allow", "allowfullscreen", "frameborder"],
  FORBID_TAGS: ["style", "form", "input", "button", "textarea", "select"],
};

export function sanitizeHtml(html) {
  if (typeof html !== "string" || !html || !canSanitize) return "";
  return DOMPurify.sanitize(html, CONFIG);
}
