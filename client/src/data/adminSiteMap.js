// Maps the public website, page by page and section by section, to the admin
// screen where each part is edited. Used by the dashboard "Website map" and
// the admin search (Ctrl+K).
//
// Sections are listed in the order a visitor sees them on the page.
//
// Section fields:
//   label     what the visitor sees (use the on-page heading where possible)
//   to        admin link; Site Settings links can include ?tab=…#card-id
//   hint      optional, one short line on what can be changed
//   keywords  optional, everyday words people might search for
//   fixed     true if the content is built into the code. The link then goes
//             to the Visibility page, where it can only be shown or hidden.

const VISIBILITY = "/admin/visibility";

export const SITE_MAP = [
  {
    id: "global",
    label: "On every page",
    path: null,
    sections: [
      {
        label: "Logo & college name",
        to: "/admin/settings?tab=general#identity",
        hint: "Name, short name, logo, established year, affiliation",
        keywords: ["logo", "name", "brand", "affiliation", "established", "navbar"],
      },
      {
        label: "Top announcement strip",
        to: "/admin/settings?tab=general#announcement",
        hint: "The scrolling message bar at the very top",
        keywords: ["announcement", "ticker", "banner", "alert", "top bar", "scrolling"],
      },
      {
        label: "Navbar Downloads menu",
        to: "/admin/downloads",
        keywords: ["navbar", "menu", "model questions", "past questions", "files"],
      },
      {
        label: "Footer note",
        to: "/admin/settings?tab=general#footer",
        keywords: ["footer", "copyright", "bottom"],
      },
      {
        label: "Footer contact details",
        to: "/admin/settings?tab=contact#contact-info",
        hint: "Address, phone, email, office hours",
        keywords: ["phone", "number", "email", "address", "location", "hours", "timing"],
      },
      {
        label: "Social media icons",
        to: "/admin/settings?tab=contact#social",
        keywords: ["facebook", "instagram", "youtube", "linkedin", "twitter", "tiktok", "social"],
      },
      {
        label: "Admissions chat FAQs",
        to: "/admin/faq",
        hint: "Quick answers in the chat widget",
        keywords: ["chat", "widget", "faq", "questions", "bot"],
      },
      {
        label: "Dashain festival theme",
        to: "/admin/settings?tab=seasonal#dashain",
        keywords: ["dashain", "kites", "festival", "theme", "seasonal", "decoration"],
      },
    ],
  },
  {
    id: "home",
    label: "Homepage",
    path: "/",
    sections: [
      {
        label: "Hero banner",
        to: "/admin/settings?tab=homepage#hero",
        hint: "Headline, subheadline, button, background images",
        keywords: ["hero", "banner", "headline", "slider", "carousel", "main image", "cover"],
      },
      {
        label: "Hero status card",
        to: "/admin/settings?tab=homepage#status-card",
        hint: "Terminal-style card beside the headline",
        keywords: ["terminal", "status", "log"],
      },
      {
        label: "Quick access cards",
        to: VISIBILITY,
        fixed: true,
        hint: "Notice Board, Courses, Syllabus, Admissions shortcuts",
      },
      {
        label: "Why Choose Us?",
        to: "/admin/settings?tab=homepage#why-choose-us",
        keywords: ["why choose", "features", "benefits", "reasons"],
      },
      {
        label: "Academic Programs",
        to: "/admin/courses",
        keywords: ["programs", "courses", "csit", "bca", "degree"],
      },
      {
        label: "Campus culture video",
        to: "/admin/settings?tab=homepage#campus-video",
        hint: "Silent looping video with a heading over it",
        keywords: ["video", "campus culture", "innovation", "background video"],
      },
      {
        label: "The Swastik Experience",
        to: "/admin/gallery",
        hint: "Photos come from Gallery events",
        keywords: ["experience", "photos", "campus life"],
      },
      {
        label: "Event countdown",
        to: "/admin/events",
        keywords: ["countdown", "timer", "upcoming"],
      },
      {
        label: "Latest News & Events",
        to: "/admin/notices",
        hint: "Shows the latest notices and events",
        keywords: ["news", "latest"],
      },
      {
        label: "Take a tour (F1Soft & eSewa)",
        to: VISIBILITY,
        fixed: true,
        keywords: ["tour", "video", "f1soft", "esewa"],
      },
      {
        label: "Investment Partners",
        to: "/admin/placement-partners",
        keywords: ["partners", "placement", "companies", "logos", "investment"],
      },
      {
        label: "Sister Institutes",
        to: VISIBILITY,
        fixed: true,
        keywords: ["sister", "institutes"],
      },
      {
        label: "Featured Articles & Insights",
        to: "/admin/blog",
        keywords: ["blog", "articles"],
      },
    ],
  },
  {
    id: "about",
    label: "About",
    path: "/about",
    sections: [
      {
        label: "Introduction",
        to: "/admin/settings?tab=about#intro",
        keywords: ["about summary", "intro", "history"],
      },
      {
        label: "Mission & Vision",
        to: "/admin/settings?tab=about#mission-vision",
        keywords: ["mission", "vision", "goal"],
      },
      {
        label: "Board of Directors",
        to: "/admin/settings?tab=about#board",
        keywords: ["board", "directors", "chairman", "management", "members"],
      },
      {
        label: "Core values (What Sets Us Apart)",
        to: "/admin/settings?tab=about#values",
        keywords: ["values", "sets us apart"],
      },
      {
        label: "Our Journey timeline",
        to: "/admin/settings?tab=about#timeline",
        keywords: ["journey", "timeline", "history", "milestones", "year"],
      },
      {
        label: "Leadership message",
        to: "/admin/settings?tab=about#leadership",
        keywords: ["principal", "campus chief", "quote", "message", "leadership"],
      },
      {
        label: "Gallery photos",
        to: "/admin/gallery",
        keywords: ["photos", "images"],
      },
      {
        label: "Alumni Success Stories",
        to: "/admin/testimonials",
        keywords: ["testimonials", "alumni", "reviews", "students say"],
      },
    ],
  },
  {
    id: "programs",
    label: "Programs",
    path: "/programs",
    sections: [
      {
        label: "Programs, semesters & subjects",
        to: "/admin/courses",
        hint: "Each program's page and semester syllabus",
        keywords: ["syllabus", "semester", "subjects", "csit", "bca", "course"],
      },
      {
        label: "Non-credit courses & workshops",
        to: "/admin/academics",
        keywords: ["workshop", "training", "skill", "short course"],
      },
    ],
  },
  {
    id: "faculty",
    label: "Faculty",
    path: "/faculty",
    sections: [
      {
        label: "Faculty members",
        to: "/admin/faculty",
        keywords: ["teachers", "staff", "lecturers", "professors"],
      },
    ],
  },
  {
    id: "notices",
    label: "Notice Board",
    path: "/notices",
    sections: [
      {
        label: "Notices",
        to: "/admin/notices",
        keywords: ["notice", "exam", "result", "routine"],
      },
    ],
  },
  {
    id: "downloads",
    label: "Downloads",
    path: "/downloads",
    sections: [
      {
        label: "Downloadable files",
        to: "/admin/downloads",
        keywords: ["pdf", "files", "questions", "forms"],
      },
    ],
  },
  {
    id: "scholarships",
    label: "Scholarships",
    path: "/scholarships",
    sections: [
      {
        label: "Scholarship recipients",
        to: "/admin/scholarships",
        keywords: ["scholarship", "recipients", "award"],
      },
    ],
  },
  {
    id: "gallery",
    label: "Gallery",
    path: "/gallery",
    sections: [
      {
        label: "Photo albums",
        to: "/admin/gallery",
        keywords: ["photos", "images", "album", "events"],
      },
    ],
  },
  {
    id: "blog",
    label: "Blog",
    path: "/blog",
    sections: [
      {
        label: "Blog posts",
        to: "/admin/blog",
        keywords: ["articles", "posts", "news"],
      },
    ],
  },
  {
    id: "research",
    label: "Research",
    path: "/research/journals",
    sections: [
      { label: "Author guidelines", to: "/admin/author-guidelines" },
      {
        label: "Call for paper",
        to: "/admin/call-for-papers",
        keywords: ["submission", "cfp"],
      },
      { label: "Journals", to: "/admin/journals" },
      {
        label: "Publications",
        to: "/admin/publications",
        keywords: ["papers", "research"],
      },
    ],
  },
  {
    id: "qaa",
    label: "QAA",
    path: "/qaa",
    sections: [
      {
        label: "QAA documents",
        to: "/admin/qaa",
        keywords: ["accreditation", "quality", "documents"],
      },
    ],
  },
  {
    id: "contact",
    label: "Contact",
    path: "/contact",
    sections: [
      {
        label: "Address, phone & email",
        to: "/admin/settings?tab=contact#contact-info",
        keywords: ["phone", "email", "address", "hours"],
      },
      {
        label: "Google map",
        to: "/admin/settings?tab=contact#contact-info",
        keywords: ["map", "location", "directions"],
      },
      {
        label: "Inquiry form messages",
        to: "/admin/messages",
        hint: "Messages sent through the contact form",
        keywords: ["inquiries", "messages", "form", "submissions"],
      },
    ],
  },
];

// Admin screens, for showing where a link goes and for search results.
const ADMIN_PAGES = {
  "/admin/settings": "Site Settings",
  "/admin/visibility": "Page & Section Visibility",
  "/admin/downloads": "Downloads",
  "/admin/faq": "FAQs (Chat Widget)",
  "/admin/courses": "Courses & Subjects",
  "/admin/academics": "Non-Credit Courses & Workshops",
  "/admin/gallery": "Gallery",
  "/admin/events": "Events",
  "/admin/notices": "Notice Board",
  "/admin/placement-partners": "Investment Partners",
  "/admin/blog": "Blog Posts",
  "/admin/testimonials": "Testimonials",
  "/admin/faculty": "Faculty",
  "/admin/scholarships": "Scholarships",
  "/admin/author-guidelines": "Author Guidelines",
  "/admin/call-for-papers": "Call for Paper",
  "/admin/journals": "Journals",
  "/admin/publications": "Publications",
  "/admin/qaa": "QAA Documents",
  "/admin/messages": "Inquiries",
  "/admin/live-chat": "Live Chat",
  "/admin/knowledge-base": "Knowledge Base",
  "/admin/users": "User Management",
};

const SETTINGS_TABS = {
  general: "General",
  homepage: "Homepage",
  about: "About",
  contact: "Contact & Social",
  seasonal: "Seasonal",
  advanced: "Advanced",
};

// "Site Settings › Homepage", "Courses & Subjects", …
export function describeDestination(to) {
  const [path, query = ""] = to.split("#")[0].split("?");
  const page = ADMIN_PAGES[path] || path;
  const tab = new URLSearchParams(query).get("tab");
  return tab && SETTINGS_TABS[tab] ? `${page} › ${SETTINGS_TABS[tab]}` : page;
}

// Flat list for search: every website section plus every admin screen.
export function buildSearchIndex() {
  const entries = [];

  for (const page of SITE_MAP) {
    for (const s of page.sections) {
      entries.push({
        title: s.label,
        context: page.label,
        where: s.fixed ? "Built-in · show/hide only" : describeDestination(s.to),
        to: s.to,
        fixed: Boolean(s.fixed),
        keywords: (s.keywords || []).join(" ").toLowerCase(),
        text: [s.label, page.label, s.hint, ...(s.keywords || [])]
          .filter(Boolean)
          .join(" ")
          .toLowerCase(),
      });
    }
  }

  const seen = new Set(entries.map((e) => `${e.title}|${e.to}`));
  for (const [to, label] of Object.entries(ADMIN_PAGES)) {
    if (seen.has(`${label}|${to}`)) continue;
    entries.push({
      title: label,
      context: "Admin page",
      where: label,
      to,
      keywords: "",
      text: label.toLowerCase(),
    });
  }

  return entries;
}

// Every word typed must appear somewhere in the entry. Ranking: title
// matches, then keyword matches, then hint/page-name matches. Built-in
// (show/hide only) sections rank lower since they can't really be edited.
export function searchEntries(index, query) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];

  return index
    .filter((e) => words.every((w) => e.text.includes(w)))
    .map((e) => {
      const title = e.title.toLowerCase();
      let score = 0;
      if (title.startsWith(words[0])) score += 3;
      if (words.every((w) => title.includes(w))) score += 3;
      if (words.every((w) => e.keywords.includes(w))) score += 2;
      if (e.fixed) score -= 2;
      if (e.context === "Admin page") score -= 1;
      return { ...e, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 12);
}
