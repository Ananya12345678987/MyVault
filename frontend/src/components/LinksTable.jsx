import { useEffect, useRef, useState } from "react";
import { ExternalLink, Lock, Pencil, Plus, Trash2 } from "lucide-react";

import { safeHref } from "../lib/links";

/*
 * Website Links and PDF Links as a sheet you type straight into:
 *   Sl.No | Name | Function | Link | Actions
 *  - The empty row at the bottom is where you add: type, press Enter.
 *  - Click any cell of an existing row to edit it in place (Enter saves,
 *    Esc cancels).
 *  - The pencil opens the full form (to protect a row with the master
 *    password), the bin moves it to Trash.
 * Rows are numbered oldest first, so a number stays put when you edit.
 *
 * onSave(id | null, values) must return a promise of true (saved) or false.
 */
const LABELS = {
  website: {
    name: "Website name", namePh: "e.g. GitHub",
    fn: "Function", fnPh: "What is it for?",
    link: "Link", linkPh: "https://github.com", open: "Open",
    empty: "—",
  },
  pdf: {
    name: "PDF name", namePh: "e.g. Resume 2026",
    fn: "Note", fnPh: "What is this PDF?",
    link: "Link", linkPh: "https://drive.google.com/…", open: "Open PDF",
    empty: "—",
  },
};

// Pastel column tabs, like a paper clipboard sheet.
const TAB = {
  sl: "bg-[#e4efd9]",
  name: "bg-[#fbefb6]",
  fn: "bg-[#e6def3]",
  link: "bg-[#fbe1dc]",
  actions: "bg-[#e9ebe0]",
};

const cell = "border-r border-border px-3 py-2.5 align-middle last:border-r-0";
const cellInput =
  "w-full rounded-md border border-vault-green/60 bg-white px-2 py-1 text-sm outline-none focus:border-vault-green";

/* A cell that turns into a text box when clicked. */
function EditableCell({ value, placeholder, disabled, mono, onCommit, children }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(value);
  const cancelled = useRef(false);

  function start() {
    if (disabled) return;
    cancelled.current = false;
    setText(value);
    setEditing(true);
  }

  async function finish() {
    setEditing(false);
    if (cancelled.current || text.trim() === value.trim()) return;
    await onCommit(text);
  }

  if (editing) {
    return (
      <input
        autoFocus
        value={text}
        placeholder={placeholder}
        onChange={(e) => setText(e.target.value)}
        onBlur={finish}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") {
            cancelled.current = true;
            e.currentTarget.blur();
          }
        }}
        className={`${cellInput} ${mono ? "font-mono" : ""}`}
      />
    );
  }

  return (
    <div
      onClick={start}
      title={disabled ? undefined : "Click to edit"}
      className={`min-h-[1.75rem] rounded-md px-1 py-0.5 ${disabled ? "" : "cursor-text hover:bg-black/5"}`}
    >
      {children}
    </div>
  );
}

function LinkCell({ item, labels, disabled, onCommit }) {
  const url = item.preview?.url || "";
  const href = safeHref(url);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(url);
  const cancelled = useRef(false);

  async function finish() {
    setEditing(false);
    if (cancelled.current || text.trim() === url.trim()) return;
    await onCommit(text);
  }

  if (editing) {
    return (
      <input
        autoFocus
        value={text}
        placeholder={labels.linkPh}
        onChange={(e) => setText(e.target.value)}
        onBlur={finish}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") {
            cancelled.current = true;
            e.currentTarget.blur();
          }
        }}
        className={`${cellInput} font-mono`}
      />
    );
  }

  return (
    <div className="flex items-center gap-2">
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 whitespace-nowrap font-medium text-vault-green hover:underline"
        >
          {labels.open}
          <ExternalLink size={13} />
        </a>
      ) : (
        <span className="text-text-muted">—</span>
      )}
      {!disabled && (
        <button
          type="button"
          onClick={() => {
            cancelled.current = false;
            setText(url);
            setEditing(true);
          }}
          aria-label={`Edit link of ${item.title}`}
          title="Edit link"
          className="flex h-6 w-6 items-center justify-center rounded text-text-muted hover:bg-black/5 hover:text-text"
        >
          <Pencil size={12} />
        </button>
      )}
    </div>
  );
}

function NewRow({ number, labels, onSave, focusSignal }) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [fn, setFn] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const nameRef = useRef(null);

  useEffect(() => {
    if (focusSignal) nameRef.current?.focus();
  }, [focusSignal]);

  async function submit() {
    if (busy) return;
    if (!title.trim()) {
      setProblem(`Type the ${labels.name.toLowerCase()} first.`);
      nameRef.current?.focus();
      return;
    }
    if (!safeHref(url)) {
      setProblem("Add the link, starting with http:// or https:// (or just example.com).");
      return;
    }
    setProblem("");
    setBusy(true);
    const ok = await onSave(null, { title, url, whySaved: fn });
    setBusy(false);
    if (ok) {
      setTitle("");
      setUrl("");
      setFn("");
      nameRef.current?.focus();
    }
  }

  const onEnter = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  };

  return (
    <>
      <tr className="bg-[#fbfaf3]">
        <td className={`${cell} font-mono text-xs text-text-muted`}>{number}</td>
        <td className={cell}>
          <input
            ref={nameRef}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={onEnter}
            placeholder={labels.namePh}
            maxLength={200}
            aria-label={labels.name}
            className={cellInput}
          />
        </td>
        <td className={cell}>
          <input
            value={fn}
            onChange={(e) => setFn(e.target.value)}
            onKeyDown={onEnter}
            placeholder={labels.fnPh}
            maxLength={2000}
            aria-label={labels.fn}
            className={cellInput}
          />
        </td>
        <td className={cell}>
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={onEnter}
            placeholder={labels.linkPh}
            maxLength={2000}
            inputMode="url"
            aria-label={labels.link}
            className={`${cellInput} font-mono`}
          />
        </td>
        <td className={`${cell} text-right`}>
          <button
            type="button"
            onClick={submit}
            disabled={busy}
            className="btn-primary gap-1.5 !px-3 !py-1.5 text-sm"
          >
            <Plus size={14} />
            {busy ? "Adding…" : "Add"}
          </button>
        </td>
      </tr>
      {problem && (
        <tr>
          <td colSpan={5} className="px-4 py-2 text-xs text-danger">
            {problem}
          </td>
        </tr>
      )}
    </>
  );
}

export default function LinksTable({ items, kind = "website", onSave, onOpenFull, onDelete, focusSignal }) {
  const labels = LABELS[kind] || LABELS.website;
  const rows = [...items].sort(
    (a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()
  );

  return (
    <div className="mt-8">
      {/* the clip of the clipboard */}
      <div className="relative z-10 mx-auto -mb-3 h-6 w-28 rounded-t-2xl bg-[#f2a9a3]">
        <span className="absolute left-1/2 top-1.5 h-2 w-2 -translate-x-1/2 rounded-full bg-[#fbfaf3]" />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[44rem] border-collapse text-left text-sm">
            <thead>
              <tr className="font-mono text-[10px] uppercase tracking-[0.2em] text-text">
                <th className={`w-16 px-3 py-3 font-normal ${TAB.sl}`}>Sl.No</th>
                <th className={`px-3 py-3 font-normal ${TAB.name}`}>{labels.name}</th>
                <th className={`px-3 py-3 font-normal ${TAB.fn}`}>{labels.fn}</th>
                <th className={`px-3 py-3 font-normal ${TAB.link}`}>{labels.link}</th>
                <th className={`w-28 px-3 py-3 text-right font-normal ${TAB.actions}`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item, index) => {
                const locked = Boolean(item.locked);
                const url = item.preview?.url || "";
                const note = item.preview?.whySaved || "";
                return (
                  <tr key={item._id} className="border-t border-border hover:bg-surface-alt/60">
                    <td className={`${cell} font-mono text-xs text-text-muted`}>{index + 1}</td>

                    <td className={`${cell} font-medium`}>
                      <EditableCell
                        value={item.title || ""}
                        disabled={locked}
                        onCommit={(v) => onSave(item._id, { title: v })}
                      >
                        {item.title}
                      </EditableCell>
                    </td>

                    <td className={`${cell} text-text-muted`}>
                      {locked ? (
                        <span className="inline-flex items-center gap-1.5 text-amber">
                          <Lock size={13} /> Protected
                        </span>
                      ) : (
                        <EditableCell
                          value={note}
                          placeholder={labels.fnPh}
                          onCommit={(v) => onSave(item._id, { whySaved: v })}
                        >
                          {note || <span className="opacity-50">{labels.empty}</span>}
                        </EditableCell>
                      )}
                    </td>

                    <td className={cell}>
                      {locked ? (
                        <span className="text-text-muted">—</span>
                      ) : (
                        <LinkCell
                          item={{ ...item, preview: { ...item.preview, url } }}
                          labels={labels}
                          onCommit={(v) => onSave(item._id, { url: v })}
                        />
                      )}
                    </td>

                    <td className={cell}>
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onOpenFull(item._id)}
                          aria-label={`Open full form for ${item.title}`}
                          title={locked ? "Unlock to edit" : "Full form (protect, archive…)"}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-black/5 hover:text-text"
                        >
                          {locked ? <Lock size={15} /> : <Pencil size={15} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item)}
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

              <NewRow
                number={rows.length + 1}
                labels={labels}
                onSave={onSave}
                focusSignal={focusSignal}
              />
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}