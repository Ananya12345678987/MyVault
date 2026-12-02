import { ExternalLink, Lock, Pencil, Trash2 } from "lucide-react";

import { safeHref } from "../lib/links";

/*
 * Website Links and PDF Links are shown as a table:
 *   Sl.No | Name | Function | Link | Actions
 * Rows are numbered oldest first, so a number stays the same when you edit
 * a row and a new row simply takes the next number.
 */
const LABELS = {
  website: { name: "Website name", fn: "Function", open: "Open website", empty: "No function added" },
  pdf: { name: "PDF name", fn: "Note", open: "Open PDF", empty: "No note added" },
};

export default function LinksTable({ items, kind = "website", onOpen, onDelete }) {
  const labels = LABELS[kind] || LABELS.website;
  const rows = [...items].sort(
    (a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()
  );

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead>
            <tr className="border-b border-border font-mono text-[10px] uppercase tracking-[0.2em] text-text-muted">
              <th className="w-16 px-4 py-3 font-normal">Sl.No</th>
              <th className="px-4 py-3 font-normal">{labels.name}</th>
              <th className="px-4 py-3 font-normal">{labels.fn}</th>
              <th className="px-4 py-3 font-normal">Link</th>
              <th className="px-4 py-3 text-right font-normal">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item, index) => {
              const href = safeHref(item.preview?.url);
              const note = item.preview?.whySaved;
              return (
                <tr
                  key={item._id}
                  onClick={() => onOpen(item._id)}
                  className="cursor-pointer border-b border-border transition-colors last:border-b-0 hover:bg-surface-alt"
                >
                  <td className="px-4 py-3 font-mono text-xs text-text-muted">{index + 1}</td>
                  <td className="px-4 py-3 font-medium">{item.title}</td>
                  <td className="px-4 py-3 text-text-muted">
                    {item.locked ? (
                      <span className="inline-flex items-center gap-1.5 text-amber">
                        <Lock size={13} /> Protected
                      </span>
                    ) : (
                      note || <span className="opacity-60">{labels.empty}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(event) => event.stopPropagation()}
                        className="inline-flex items-center gap-1.5 text-vault-green hover:underline"
                      >
                        {labels.open}
                        <ExternalLink size={13} />
                      </a>
                    ) : (
                      <span className="text-text-muted">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          onOpen(item._id);
                        }}
                        aria-label={`Edit ${item.title}`}
                        title="Edit"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-black/5 hover:text-text"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          onDelete(item);
                        }}
                        aria-label={`Delete ${item.title}`}
                        title="Move to Trash"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-danger/10 hover:text-danger"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
