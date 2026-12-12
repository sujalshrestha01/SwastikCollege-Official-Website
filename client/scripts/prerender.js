// Runs after `vite build`. Renders every public route to its own HTML file in
// dist/, so crawlers and social previews (Facebook, WhatsApp, LinkedIn) see
// each page's real title, description and content without running JavaScript.
// The browser then renders the app on top as usual.
//
// dist/app-shell.html keeps the plain, unrendered page for every other URL
// (admin, 404s); vercel.json sends unmatched paths there.

import { readFileSync, writeFileSync, mkdirSync, rmSync } from "fs";
import { fileURLToPath, pathToFileURL } from "url";
import { dirname, join } from "path";
import { staticRoutes, fetchCourses, fetchBlogs } from "./routes.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const ssrDir = join(root, "dist-ssr");

const { render, renderSeo } = await import(
  pathToFileURL(join(ssrDir, "entry-server.js")).href
);

// Page-specific head tags get a data-prerendered marker; src/main.jsx removes
// them on start-up so the app's own tags (react-helmet-async) take over.
const mark = (tag) => tag.replace(/^(\s*<[a-z]+)/, "$1 data-prerendered");

const template = readFileSync(join(dist, "index.html"), "utf-8");

// Tags in the template's <head> that each page replaces with its own.
const PAGE_HEAD_TAG =
  /\s*<title>[\s\S]*?<\/title>|\s*<meta\s+(?:name="(?:description|keywords|robots|twitter:[^"]+)"|property="og:[^"]+")[^>]*\/?>|\s*<link\s+rel="canonical"[^>]*\/?>/g;
// Tags React hoists to the front of the rendered markup.
const HOISTED_TAG =
  /<title>[\s\S]*?<\/title>|<meta\s[^>]*\/?>|<link\s[^>]*\/?>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g;

const shell = template.replace(PAGE_HEAD_TAG, mark);
writeFileSync(join(dist, "app-shell.html"), shell);

function splitHead(html) {
  const head = (html.match(HOISTED_TAG) || []).map((tag) =>
    tag.startsWith("<link") && !tag.includes('rel="canonical"') ? tag : mark(tag),
  );
  const body = html.replace(HOISTED_TAG, "");
  return { head: head.join("\n    "), body };
}

function page(headTags, bodyHtml = "") {
  // A page that failed to render its own <title> keeps the default head tags.
  const ownHead = /<title[\s>]/.test(headTags);
  return (ownHead ? template.replace(PAGE_HEAD_TAG, "") : shell)
    .replace("</head>", `    ${headTags}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
}

// /about -> dist/about.html, which Vercel serves at /about ("cleanUrls").
function write(path, html) {
  const file = path === "/" ? join(dist, "index.html") : join(dist, `${path}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

let count = 0;

for (const { path } of staticRoutes) {
  try {
    const { head, body } = splitHead(await render(path));
    write(path, page(head, body));
    count++;
  } catch (err) {
    console.warn(`prerender: skipped ${path} (${err.message})`);
  }
}

// Detail pages load their data in the browser, so give them the right head
// tags from the API and let the app fill in the content.
const SITE_URL = "https://www.swastikcollege.edu.np";
const API_ORIGIN = (process.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");
const absolute = (src) =>
  !src ? undefined : /^https?:\/\//i.test(src) ? src : `${API_ORIGIN}${src.startsWith("/") ? "" : "/"}${src}`;

for (const course of await fetchCourses()) {
  if (!course?.slug) continue;
  const path = `/programs/${course.slug}`;
  const head = await renderSeo({
    title: `${course.name} — ${course.tagline || "Program Details"}`,
    description:
      course.description ||
      `Details, eligibility, semester-wise curriculum and syllabus for ${course.name} at Swastik College, Kathmandu.`,
    path,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Course",
      name: course.name,
      description: course.description,
      provider: { "@type": "CollegeOrUniversity", name: "Swastik College", sameAs: SITE_URL },
    },
  });
  write(path, page(splitHead(head).head));
  count++;
}

for (const post of await fetchBlogs()) {
  const slug = post?.slug || post?._id;
  if (!slug || !post.title) continue;
  const path = `/blog/${slug}`;
  const image = absolute(post.imageUrl);
  const head = await renderSeo({
    title: post.title,
    description:
      post.excerpt ||
      (post.content ? post.content.replace(/<[^>]*>/g, "").slice(0, 160) : undefined) ||
      `${post.title} — Swastik College blog.`,
    path,
    ...(image && { image }),
    type: "article",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      ...(image && { image }),
      datePublished: post.createdAt,
      ...(post.author && { author: { "@type": "Person", name: post.author } }),
      publisher: { "@type": "Organization", name: "Swastik College" },
    },
  });
  write(path, page(splitHead(head).head));
  count++;
}

rmSync(ssrDir, { recursive: true, force: true });
console.log(`prerender: wrote ${count} pages.`);
