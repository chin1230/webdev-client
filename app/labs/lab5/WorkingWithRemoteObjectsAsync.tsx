"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

export default function WorkingWithRemoteObjectsAsynchronously() {
  const [assignment, setAssignment] = useState<client.Assignment | null>(null);
  const [titleInput, setTitleInput] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadAssignment = async () => {
      try {
        const data = await client.fetchAssignment();
        setAssignment(data);
        setTitleInput(data.title);
      } catch {
        setError("Could not load the assignment.");
      }
    };

    loadAssignment();
  }, []);

  const updateTitle = async () => {
    setSaving(true);
    setError("");

    try {
      const updatedAssignment = await client.updateTitle(titleInput);
      setAssignment(updatedAssignment);
    } catch {
      setError("Could not update the title.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-3">
      <h3>Working with Objects Asynchronously</h3>
      <h4>Assignment</h4>

      {error && <p className="text-red-600">{error}</p>}

      {!assignment && !error && <p>Loading assignment...</p>}

      {assignment && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="wd-async-assignment-title">Title</label>

            <input
              id="wd-async-assignment-title"
              className="rounded border px-2 py-1"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
            />

            <button
              type="button"
              className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white disabled:opacity-50"
              disabled={saving || titleInput.trim() === ""}
              onClick={updateTitle}
            >
              Update Title
            </button>
          </div>

          <label className="flex items-center gap-2">
            <input type="checkbox" checked={assignment.completed} disabled />
            Completed
          </label>

          <pre className="overflow-x-auto rounded bg-gray-100 p-3">
            {JSON.stringify(assignment, null, 2)}
          </pre>
        </>
      )}
    </section>
  );
}