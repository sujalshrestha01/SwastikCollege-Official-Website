import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Search, CornerDownLeft, X } from "lucide-react";
import { buildSearchIndex, searchEntries } from "../../data/adminSiteMap";

const SUGGESTIONS = ["logo", "phone", "hero banner", "facebook", "board", "notice"];

/**
 * "Search… Ctrl K" button for the admin header. Opens a popup that finds any
 * part of the website or admin screen and jumps straight to it.
 */
export default function AdminSearch() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-lg border border-navy-200 bg-navy-50/50 px-3 py-1.5 text-sm text-navy-500 hover:border-navy-300 hover:text-navy-700 sm:min-w-[220px]"
      >
        <Search size={16} />
        <span className="hidden sm:inline flex-1 text-left">Search…</span>
        <kbd className="hidden sm:inline rounded border border-navy-200 bg-white px-1.5 text-[10px] font-semibold text-navy-400">
          Ctrl K
        </kbd>
      </button>
      {open && <SearchDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function SearchDialog({ onClose }) {
  const navigate = useNavigate();
  const index = useMemo(buildSearchIndex, []);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const results = useMemo(() => searchEntries(index, query), [index, query]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function go(entry) {
    onClose();
    navigate(entry.to);
  }

  function onKeyDown(e) {
    if (e.key === "Escape") {
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      go(results[active]);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-navy-950/40 px-4 pt-[12vh]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-label="Search the admin"
        className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-navy-100 px-4">
          <Search size={18} className="text-navy-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            placeholder="What do you want to change? e.g. logo, phone, banner"
            className="flex-1 py-4 text-sm text-navy-800 outline-none placeholder:text-navy-400"
          />
          <button
            type="button"
            onClick={onClose}
            className="text-navy-400 hover:text-navy-700"
            aria-label="Close search"
          >
            <X size={18} />
          </button>
        </div>

        <div ref={listRef} className="max-h-[50vh] overflow-y-auto p-2">
          {!query.trim() && (
            <div className="px-3 py-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-navy-400 mb-2">
                Try searching for
              </p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setQuery(s)}
                    className="rounded-full border border-navy-100 px-3 py-1 text-xs text-navy-600 hover:border-marigold-300 hover:bg-marigold-50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {query.trim() && results.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-navy-400">
              Nothing found for "{query}". Try another word, or use the Website
              map on the dashboard.
            </p>
          )}

          {results.map((r, i) => (
            <button
              key={`${r.context}-${r.title}-${r.to}`}
              type="button"
              data-index={i}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(r)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left ${
                i === active ? "bg-marigold-50" : ""
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-navy-800 truncate">
                  {r.title}
                  <span className="ml-2 text-xs font-normal text-navy-400">
                    {r.context}
                  </span>
                </p>
                <p className="text-xs text-navy-500 truncate">{r.where}</p>
              </div>
              {i === active && (
                <CornerDownLeft size={14} className="shrink-0 text-navy-400" />
              )}
            </button>
          ))}
        </div>

        <div className="flex gap-4 border-t border-navy-100 px-4 py-2 text-[11px] text-navy-400">
          <span>↑↓ to move</span>
          <span>Enter to open</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
