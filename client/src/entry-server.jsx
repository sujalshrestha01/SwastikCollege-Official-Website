// Server entry used only at build time by scripts/prerender.js. It renders a
// route to static HTML so search engines and link previews get the page's
// content and its own <title>/<meta> tags without running JavaScript.
import { prerender } from "react-dom/static";
import { StaticRouter } from "react-router";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.jsx";
import SEO from "./components/SEO.jsx";

async function toHtml(element) {
  const { prelude } = await prerender(<HelmetProvider>{element}</HelmetProvider>);
  return new Response(prelude).text();
}

export function render(url) {
  return toHtml(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  );
}

// Head tags only, for pages whose data the browser loads after the first
// render (course and blog detail pages).
export function renderSeo(props) {
  return toHtml(<SEO {...props} />);
}
