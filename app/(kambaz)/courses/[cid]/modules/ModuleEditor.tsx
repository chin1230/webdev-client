import { useState } from "react";
import { FaPlus } from "react-icons/fa";

type ModuleEditorProps = {
  onCreateModule: (name: string) => Promise<void>;
};

export default function ModuleEditor({
  onCreateModule,
}: ModuleEditorProps) {
  const [show, setShow] = useState(false);
  const [moduleName, setModuleName] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleAdd() {
    const name = moduleName.trim();

    if (!name || saving) {
      return;
    }

    setSaving(true);
    setErrorMessage("");

    try {
      await onCreateModule(name);

      setModuleName("");
      setShow(false);
    } catch {
      setErrorMessage("Unable to create module. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button
        type="button"
        id="wd-add-module-btn"
        className="inline-flex items-center gap-1 rounded border border-red-600 bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
        onClick={() => {
          setErrorMessage("");
          setShow(true);
        }}
      >
        <FaPlus /> Module
      </button>

      {show && (
        <div
          id="wd-add-module-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wd-add-module-heading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-md rounded-lg bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
              <h3
                id="wd-add-module-heading"
                className="m-0 text-lg font-semibold"
              >
                Add Module
              </h3>

              <button
                type="button"
                aria-label="Close"
                disabled={saving}
                onClick={() => setShow(false)}
                className="text-2xl leading-none text-neutral-500 disabled:opacity-50"
              >
                &times;
              </button>
            </div>

            <div className="px-4 py-3">
              {errorMessage && (
                <p
                  role="alert"
                  className="mb-3 rounded bg-red-100 px-3 py-2 text-red-800"
                >
                  {errorMessage}
                </p>
              )}

              <input
                id="wd-add-module-name"
                aria-label="Module name"
                placeholder="Module name"
                className="w-full rounded border border-neutral-300 px-3 py-1.5"
                value={moduleName}
                disabled={saving}
                onChange={(e) => setModuleName(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-neutral-200 px-4 py-3">
              <button
                type="button"
                id="wd-add-module-cancel"
                disabled={saving}
                onClick={() => setShow(false)}
                className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                id="wd-add-module-submit"
                disabled={saving || !moduleName.trim()}
                onClick={handleAdd}
                className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
              >
                {saving ? "Saving..." : "Add Module"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}