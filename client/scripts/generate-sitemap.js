// Generates public/sitemap.xml before every build.
//
// Static routes are always included. Course and blog pages are pulled live
// from the API so new programs/posts show up in the sitemap automatically —
// if the API can't be reached (e.g. running a build with no backend up),
// the script just falls back to the static routes instead of failing the
// build.
//
// Run manually with: npm run sitemap

import { writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { staticRoutes, fetchCourses, fetchBlogs } from "./routes.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

const SITE_URL = "https://www.swastikcollege.edu.np";
function urlEntry({ path, changefreq, priority, lastmod }) {
  return `  <url>
    <loc>${SITE_URL}${path}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
}

async function main() {
  const entries = [...staticRoutes];

  const courses = await fetchCourses();
  for (const c of courses) {
    if (c?.slug) {
      entries.push({
        path: `/programs/${c.slug}`,
        changefreq: "monthly",
        priority: "0.7",
      });
    }
  }

  const blogList = await fetchBlogs();
  for (const b of blogList) {
    const slug = b?.slug || b?._id;
    if (slug) {
      const updated = b?.updatedAt || b?.createdAt;
      entries.push({
        path: `/blog/${slug}`,
        ...(updated && { lastmod: new Date(updated).toISOString().slice(0, 10) }),
        changefreq: "monthly",
        priority: "0.6",
      });
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map(urlEntry).join("\n")}
</urlset>
`;

  const outPath = join(__dirname, "..", "public", "sitemap.xml");
  writeFileSync(outPath, xml, "utf-8");
  console.log(
    `sitemap.xml written with ${entries.length} URLs (${courses.length} courses, ${blogList.length} blog posts).`,
  );
}

main();
