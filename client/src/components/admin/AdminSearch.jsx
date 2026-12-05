import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Search, CornerDownLeft, X } from "lucide-react";
import { buildSearchIndex, searchEntries } from "../../data/adminSiteMap";

const SUGGESTIONS = ["logo", "phone", "hero banner", "facebook", "board", "notice"];

/**
 * "Island" search for the admin header. The search pill is the input itself:
 * focusing it (click or Ctrl+K) grows the pill into a larger rounded panel
 * with results underneath. Escape, clicking outside or picking a result
 * shrinks it back.
 */
export default function AdminSearch() {
  const navigate = useNavigate();
  const index = useMemo(buildSearchIndex, []);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const islandRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const results = useMemo(() => searchEntries(index, query), [index, query]);

  // Ctrl+K / Cmd+K from anywhere in the admin.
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

  // Put the cursor in the box once it's open (on phones the input is hidden
  // while the island is closed, so this has to wait for the open state).
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Click outside the island closes it.
  useEffect(() => {
    if (!open) return;
    function onDown(e) {
      if (!islandRef.current?.contains(e.target)) close();
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function close() {
    setOpen(false);
    setQuery("");
    setActive(0);
    inputRef.current?.blur();
  }

  function go(entry) {
    close();
    navigate(entry.to);
  }

  function onKeyDown(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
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

  const hasQuery = query.trim().length > 0;

  return (
    // Fixed-size slot in the header, so the layout doesn't move when the
    // island grows; the island itself is positioned over it.
    <div className="relative h-9 w-9 sm:w-64">
      {/* Soft dim behind the open island */}
      <div
        className={`fixed inset-0 z-40 bg-navy-950/20 transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden
      />

      <div
        ref={islandRef}
        className={`z-50 overflow-hidden border bg-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open
            ? "fixed inset-x-2 top-2 rounded-2xl border-navy-100 shadow-2xl shadow-navy-900/20 sm:absolute sm:inset-x-auto sm:left-1/2 sm:top-0 sm:w-[560px] sm:-translate-x-1/2"
            : "absolute left-1/2 top-0 w-9 -translate-x-1/2 rounded-full border-navy-200 bg-navy-50/50 hover:border-navy-300 sm:w-64"
        }`}
      >
        {/* The pill / input row */}
        <div
          className={`flex items-center gap-2 transition-all duration-300 ${
            open ? "h-12 px-4" : "h-9 justify-center px-2.5 sm:justify-start sm:px-3"
          }`}
          onClick={() => setOpen(true)}
        >
          <Search
            size={open ? 18 : 16}
            className={`shrink-0 transition-colors ${open ? "text-marigold-500" : "text-navy-400"}`}
          />
          <input
            ref={inputRef}
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={open ? "What do you want to change? e.g. logo, phone" : "Search…"}
            aria-label="Search the admin"
            aria-expanded={open}
            className={`min-w-0 flex-1 bg-transparent text-sm text-navy-800 outline-none focus-visible:outline-none placeholder:text-navy-400 ${
              open ? "" : "hidden cursor-pointer sm:block"
            }`}
          />
          {open ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                close();
              }}
              className="shrink-0 rounded-md p-1 text-navy-400 hover:bg-navy-50 hover:text-navy-700"
              aria-label="Close search"
            >
              <X size={16} />
            </button>
          ) : (
            <kbd className="hidden shrink-0 rounded border border-navy-200 bg-white px-1.5 text-[10px] font-semibold text-navy-400 sm:inline">
              Ctrl K
            </kbd>
          )}
        </div>

        {/* Results grow open underneath (grid-rows trick animates height) */}
        <div
          className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="border-t border-navy-100">
              <div ref={listRef} className="max-h-[55vh] overflow-y-auto p-2">
                {!hasQuery && (
                  <div className="px-3 py-3">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-navy-400">
                      Try searching for
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {SUGGESTIONS.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => {
                            setQuery(s);
                            setActive(0);
                            inputRef.current?.focus();
                          }}
                          className="rounded-full border border-navy-100 px-3 py-1 text-xs text-navy-600 hover:border-marigold-300 hover:bg-marigold-50"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {hasQuery && results.length === 0 && (
                  <p className="px-3 py-6 text-center text-sm text-navy-400">
                    Nothing found for "{query}". Try another word, or use the
                    Website map on the dashboard.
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
                      <p className="truncate text-sm font-medium text-navy-800">
                        {r.title}
                        <span className="ml-2 text-xs font-normal text-navy-400">
                          {r.context}
                        </span>
                      </p>
                      <p className="truncate text-xs text-navy-500">{r.where}</p>
                    </div>
                    {i === active && (
                      <CornerDownLeft size={14} className="shrink-0 text-navy-400" />
                    )}
                  </button>
                ))}
              </div>

              <div className="hidden gap-4 border-t border-navy-100 px-4 py-2 text-[11px] text-navy-400 sm:flex">
                <span>↑↓ to move</span>
                <span>Enter to open</span>
                <span>Esc to close</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
