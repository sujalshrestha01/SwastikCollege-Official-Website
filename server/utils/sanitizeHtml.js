import createDOMPurify from "dompurify";
import { JSDOM } from "jsdom";

// Server-side DOMPurify instance used to clean rich-text HTML coming from the
// admin RichEditor (TinyMCE: blog content, call-for-paper descriptions,
// author guidelines) before it is stored. Those fields are rendered on
// public pages with dangerouslySetInnerHTML, so unsanitized HTML would be
// stored XSS. Keep this config in sync with client/src/utils/sanitizeHtml.js.
const DOMPurify = createDOMPurify(new JSDOM("").window);

// TinyMCE's "media" plugin embeds videos as <iframe>. Only allow embeds
// from known video hosts; any other iframe is removed.
const ALLOWED_IFRAME_HOSTS = [
  "www.youtube.com",
  "youtube.com",
  "www.youtube-nocookie.com",
  "player.vimeo.com",
];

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

// Links that open a new tab must not keep a reference to this page.
DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (node.tagName === "A" && node.getAttribute("target") === "_blank") {
    node.setAttribute("rel", "noopener noreferrer");
  }
});

const CONFIG = {
  USE_PROFILES: { html: true },
  ADD_TAGS: ["iframe"],
  ADD_ATTR: ["target", "allow", "allowfullscreen", "frameborder"],
  FORBID_TAGS: ["style", "form", "input", "button", "textarea", "select"],
};

export function sanitizeHtml(html) {
  if (typeof html !== "string") return html;
  return DOMPurify.sanitize(html, CONFIG);
}
