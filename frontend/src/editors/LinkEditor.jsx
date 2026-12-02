import FormField from "../components/FormField";
import { safeHref } from "../lib/links";

/*
 * Website Links and PDF Links share one form: a name, a web address and a
 * short note about what it is for. Only the wording differs.
 */
function LinkFields({ draft, setDraft, text }) {
  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const href = safeHref(draft.url);

  return (
    <div className="space-y-6">
      <FormField label={text.name} htmlFor="item-title">
        <input
          id="item-title"
          value={draft.title}
          onChange={(e) => set({ title: e.target.value })}
          placeholder={text.namePlaceholder}
          maxLength={200}
          autoFocus
          className="input-field"
        />
      </FormField>

      <FormField label={text.url} htmlFor="item-url">
        <input
          id="item-url"
          value={draft.url}
          onChange={(e) => set({ url: e.target.value })}
          placeholder={text.urlPlaceholder}
          maxLength={2000}
          inputMode="url"
          className="input-field font-mono"
        />
        {href && (
          <div className="mt-3 flex justify-end">
            <a href={href} target="_blank" rel="noopener noreferrer" className="btn-secondary gap-2 !px-4 !py-2 text-sm">
              {text.open}
            </a>
          </div>
        )}
      </FormField>

      <FormField label={text.fn} htmlFor="item-function">
        <textarea
          id="item-function"
          value={draft.whySaved}
          onChange={(e) => set({ whySaved: e.target.value })}
          placeholder={text.fnPlaceholder}
          rows={4}
          maxLength={2000}
          className="input-field resize-y"
        />
      </FormField>
    </div>
  );
}

const WEBSITE_TEXT = {
  name: "Website name",
  namePlaceholder: "e.g. GitHub",
  url: "Website link",
  urlPlaceholder: "https://github.com",
  open: "Open website",
  fn: "Function",
  fnPlaceholder: "What is this website used for?",
};

const PDF_TEXT = {
  name: "PDF name",
  namePlaceholder: "e.g. Resume 2026",
  url: "PDF link",
  urlPlaceholder: "https://drive.google.com/file/d/...",
  open: "Open PDF",
  fn: "Note",
  fnPlaceholder: "What is this PDF? Where is it used?",
};

export function WebsiteEditor(props) {
  return <LinkFields {...props} text={WEBSITE_TEXT} />;
}

export function PdfEditor(props) {
  return <LinkFields {...props} text={PDF_TEXT} />;
}
