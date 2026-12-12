// Public routes shared by the sitemap generator and the pre-renderer.
// Add a page here when you add a public route in src/App.jsx.

const API_URL = process.env.VITE_API_URL || "http://localhost:5000/api";

export const staticRoutes = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/programs", changefreq: "weekly", priority: "0.9" },
  { path: "/programs/non-credit", changefreq: "monthly", priority: "0.6" },
  { path: "/about", changefreq: "monthly", priority: "0.8" },
  { path: "/faculty", changefreq: "monthly", priority: "0.6" },
  { path: "/notices", changefreq: "daily", priority: "0.8" },
  { path: "/scholarships", changefreq: "monthly", priority: "0.6" },
  { path: "/downloads", changefreq: "weekly", priority: "0.5" },
  { path: "/gallery", changefreq: "monthly", priority: "0.5" },
  { path: "/blog", changefreq: "daily", priority: "0.7" },
  { path: "/contact", changefreq: "yearly", priority: "0.7" },
  { path: "/publications", changefreq: "monthly", priority: "0.5" },
  { path: "/qaa", changefreq: "monthly", priority: "0.5" },
  { path: "/research/journals", changefreq: "monthly", priority: "0.5" },
  { path: "/research/call-for-paper", changefreq: "monthly", priority: "0.5" },
  { path: "/research/author-guidelines", changefreq: "yearly", priority: "0.4" },
];

// Returns null when the API can't be reached (e.g. a local build with no
// backend running), so builds fall back to the static routes instead of failing.
async function safeFetchJson(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

let coursesPromise;
let blogsPromise;

export function fetchCourses() {
  coursesPromise ??= safeFetchJson(`${API_URL}/courses`).then((c) =>
    Array.isArray(c) ? c : [],
  );
  return coursesPromise;
}

export function fetchBlogs() {
  blogsPromise ??= safeFetchJson(`${API_URL}/blogs`).then((b) => {
    const list = Array.isArray(b) ? b : b?.items;
    return Array.isArray(list) ? list : [];
  });
  return blogsPromise;
}
