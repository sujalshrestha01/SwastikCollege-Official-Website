import { useState } from "react";
import { Link } from "react-router";
import { ChevronRight, ExternalLink, Lock, ArrowRight } from "lucide-react";
import { SITE_MAP, describeDestination } from "../../data/adminSiteMap";

const DEFAULT_OPEN = new Set(["global", "home"]);

/**
 * Dashboard panel showing the public website as a tree: pages, then their
 * sections in visitor order. Each section links to where it is edited.
 */
export default function SiteMap() {
  const [open, setOpen] = useState(DEFAULT_OPEN);

  function toggle(id) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const allOpen = open.size === SITE_MAP.length;

  return (
    <div className="bg-white rounded-2xl border border-navy-100 shadow-sm">
      <div className="px-5 py-4 border-b border-navy-100 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-navy-800">
            Website map
          </h2>
          <p className="text-sm text-navy-500 mt-0.5">
            Find the part of the website you want to change, then click it to go
            straight to where it's edited.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setOpen(allOpen ? new Set() : new Set(SITE_MAP.map((p) => p.id)))
          }
          className="text-xs font-semibold text-marigold-600 hover:underline"
        >
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>

      <div className="divide-y divide-navy-100">
        {SITE_MAP.map((page) => {
          const isOpen = open.has(page.id);
          return (
            <div key={page.id}>
              <div className="flex items-center gap-2 px-5 py-3">
                <button
                  type="button"
                  onClick={() => toggle(page.id)}
                  aria-expanded={isOpen}
                  className="flex flex-1 items-center gap-2 text-left"
                >
                  <ChevronRight
                    size={16}
                    className={`text-navy-400 transition-transform ${
                      isOpen ? "rotate-90" : ""
                    }`}
                  />
                  <span className="text-sm font-semibold text-navy-800">
                    {page.label}
                  </span>
                  <span className="text-xs text-navy-400">
                    {page.sections.length}
                  </span>
                </button>
                {page.path && (
                  <a
                    href={page.path}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-xs text-navy-400 hover:text-navy-700"
                    title="Open this page on the website"
                  >
                    View page <ExternalLink size={12} />
                  </a>
                )}
              </div>

              {isOpen && (
                <ul className="pb-2">
                  {page.sections.map((s) => (
                    <li key={s.label}>
                      <Link
                        to={s.to}
                        className="group flex items-center gap-3 py-2 pl-12 pr-5 hover:bg-marigold-50/50"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-navy-700 group-hover:text-navy-900">
                            {s.label}
                          </p>
                          {s.hint && (
                            <p className="text-xs text-navy-400 truncate">
                              {s.hint}
                            </p>
                          )}
                        </div>
                        {s.fixed ? (
                          <span
                            className="flex shrink-0 items-center gap-1 rounded-full bg-navy-50 px-2 py-0.5 text-[11px] text-navy-500"
                            title="This content is built into the website. You can only show or hide it."
                          >
                            <Lock size={11} /> Show/hide only
                          </span>
                        ) : (
                          <span className="hidden sm:block shrink-0 text-xs text-navy-400 group-hover:text-marigold-600">
                            {describeDestination(s.to)}
                          </span>
                        )}
                        <ArrowRight
                          size={14}
                          className="shrink-0 text-navy-300 group-hover:text-marigold-600"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
