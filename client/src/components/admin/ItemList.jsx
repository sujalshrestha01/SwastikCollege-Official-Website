import { useState } from "react";
import { ChevronUp, ChevronDown, Pencil, Trash2, Plus, Check } from "lucide-react";
import { IconButton } from "./Ui";

/**
 * Compact, reorderable list for repeatable content (board members, values,
 * timeline milestones). Each item shows a one-line summary; clicking edit
 * opens that item's form in place. Only one item is open at a time.
 *
 * Props:
 *  - items: array of objects
 *  - onChange(nextItems): called with the new array after any change
 *  - createItem(): returns a blank item for "Add"
 *  - renderSummary(item, index, update): collapsed row content
 *  - renderEditor(item, index, update): expanded form content
 *  - getName(item): label used in the delete confirmation
 *  - itemLabel: e.g. "member", used in buttons and messages
 *  - isDimmed(item): optional, renders the row faded (e.g. hidden items)
 */
export default function ItemList({
  items = [],
  onChange,
  createItem,
  renderSummary,
  renderEditor,
  getName = () => "",
  itemLabel = "item",
  isDimmed = () => false,
}) {
  const [openIndex, setOpenIndex] = useState(null);

  function update(idx, patch) {
    onChange(items.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  }

  function move(idx, dir) {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
    if (openIndex === idx) setOpenIndex(target);
    else if (openIndex === target) setOpenIndex(idx);
  }

  function remove(idx) {
    const name = getName(items[idx]);
    const msg = name ? `Remove "${name}"?` : `Remove this ${itemLabel}?`;
    if (!window.confirm(msg)) return;
    onChange(items.filter((_, i) => i !== idx));
    if (openIndex === idx) setOpenIndex(null);
    else if (openIndex !== null && openIndex > idx) setOpenIndex(openIndex - 1);
  }

  function add() {
    onChange([...items, createItem()]);
    setOpenIndex(items.length);
  }

  return (
    <div className="space-y-2">
      {items.length === 0 && (
        <p className="text-sm text-navy-400 text-center py-4">
          No {itemLabel}s yet.
        </p>
      )}

      {items.map((item, i) => {
        const open = openIndex === i;
        const patch = (p) => update(i, p);

        return (
          <div
            key={i}
            className={`rounded-xl border transition-colors ${
              open
                ? "border-marigold-300 bg-white shadow-sm"
                : "border-navy-100 bg-white hover:border-navy-200"
            }`}
          >
            <div className="flex items-center gap-3 px-3 py-2">
              <div className="flex flex-col">
                <button
                  type="button"
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  className="p-0.5 text-navy-400 hover:text-navy-700 disabled:opacity-25 disabled:cursor-not-allowed"
                  aria-label="Move up"
                >
                  <ChevronUp size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  disabled={i === items.length - 1}
                  className="p-0.5 text-navy-400 hover:text-navy-700 disabled:opacity-25 disabled:cursor-not-allowed"
                  aria-label="Move down"
                >
                  <ChevronDown size={16} />
                </button>
              </div>

              <div
                className={`flex-1 min-w-0 transition-opacity ${
                  isDimmed(item) && !open ? "opacity-50" : ""
                }`}
              >
                {renderSummary(item, i, patch)}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {open ? (
                  <IconButton
                    variant="success"
                    onClick={() => setOpenIndex(null)}
                    title="Done"
                  >
                    <Check size={16} />
                  </IconButton>
                ) : (
                  <IconButton onClick={() => setOpenIndex(i)} title="Edit">
                    <Pencil size={16} />
                  </IconButton>
                )}
                <IconButton
                  variant="danger"
                  onClick={() => remove(i)}
                  title="Remove"
                >
                  <Trash2 size={16} />
                </IconButton>
              </div>
            </div>

            {open && (
              <div className="border-t border-navy-100 p-4">
                {renderEditor(item, i, patch)}
              </div>
            )}
          </div>
        );
      })}

      <button
        type="button"
        onClick={add}
        className="w-full flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-navy-200 py-3 text-sm font-medium text-navy-500 hover:border-marigold-400 hover:text-marigold-600 transition-colors"
      >
        <Plus size={16} /> Add {itemLabel}
      </button>
    </div>
  );
}
