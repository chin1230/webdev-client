import { useState } from "react";
import { useParams } from "next/navigation";
import { FaPlus } from "react-icons/fa";
import { useModulesStore } from "../../../store/modulesStore";

export default function ModuleEditor() {
  const { cid } = useParams<{ cid: string }>();
  const [show, setShow] = useState(false);
  const [moduleName, setModuleName] = useState("");
  const addModule = useModulesStore((state) => state.addModule);

  function handleAdd() {
    const name = moduleName.trim();
    if (!name) return;

    addModule({ name, course: cid });
    setModuleName("");
    setShow(false);
  }

  return (
    <>
      <button
        type="button"
        id="wd-add-module-btn"
        className="inline-flex items-center gap-1 rounded border border-red-600 bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
        onClick={() => setShow(true)}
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
              <h3 id="wd-add-module-heading" className="m-0 text-lg font-semibold">
                Add Module
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShow(false)}
                className="text-2xl leading-none text-neutral-500"
              >
                ×
              </button>
            </div>

            <div className="px-4 py-3">
              <input
                id="wd-add-module-name"
                aria-label="Module name"
                placeholder="Module name"
                className="w-full rounded border border-neutral-300 px-3 py-1.5"
                value={moduleName}
                onChange={(e) => setModuleName(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-neutral-200 px-4 py-3">
              <button
                type="button"
                id="wd-add-module-cancel"
                onClick={() => setShow(false)}
                className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                id="wd-add-module-submit"
                onClick={handleAdd}
                className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
              >
                Add Module
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}