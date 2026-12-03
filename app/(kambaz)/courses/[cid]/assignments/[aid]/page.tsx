"use client";

import { useEffect, useState } from "react";
import { useAccountContext } from "../../../../account/AccountContext";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  emptyAssignment,
  type Assignment,
} from "../../../../store/assignmentsStore";

import * as client from "../../../client";

const selectFields = [
  {
    key: "assignmentGroup",
    id: "wd-group",
    label: "Assignment Group:",
    options: ["ASSIGNMENTS", "QUIZZES", "EXAMS", "PROJECT"],
  },
  {
    key: "displayGradeAs",
    id: "wd-display-grade-as",
    label: "Display Grade As:",
    options: ["Points", "Percent", "Letter"],
  },
  {
    key: "submissionType",
    id: "wd-submission-type",
    label: "Submission Type:",
    options: ["PDF", "Word", "Link"],
  },
] as const;

const entryOptions = [
  { id: "wd-text-entry", value: "text", label: "Text Entry" },
  { id: "wd-website-url", value: "url", label: "Website URL" },
  {
    id: "wd-media-recordings",
    value: "media",
    label: "Media Recordings",
  },
  {
    id: "wd-student-annotation",
    value: "annotation",
    label: "Student Annotation",
  },
  { id: "wd-file-upload", value: "file", label: "File Upload" },
  { id: "wd-none", value: "none", label: "None" },
];

const dateFields = [
  { key: "due", id: "wd-due-date", label: "Due Date:" },
  {
    key: "available",
    id: "wd-available-from",
    label: "Available From:",
  },
  {
    key: "availableUntil",
    id: "wd-available-until",
    label: "Available Until:",
  },
] as const;

export default function AssignmentEditorPage() {
  const { cid, aid } = useParams<{
    cid: string;
    aid: string;
  }>();

  return <AssignmentEditor key={`${cid}/${aid}`} cid={cid} aid={aid} />;
}

function AssignmentEditor({ cid, aid }: { cid: string; aid: string }) {
  const router = useRouter();
  const editable = useAccountContext().currentUser?.role === "FACULTY";
  const isNew = aid === "new";
  const listUrl = `/courses/${cid}/assignments`;

  const [draft, setDraft] = useState<Assignment | null>(
    isNew ? { ...emptyAssignment, course: cid, entryOptions: [] } : null,
  );
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [pointsInput, setPointsInput] = useState(String(emptyAssignment.points));
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (isNew) return;
    let active = true;
    async function loadAssignment() {
      try {
        const rows = await client.findAssignmentsForCourse(cid);
        if (!active) return;

        const existing = rows.find((row) => row._id === aid);
        if (existing) {
          setDraft({ ...emptyAssignment, ...existing });
          setPointsInput(String(existing.points ?? emptyAssignment.points));
        }
      } catch {
        if (active) setErrorMessage("Unable to load assignment.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadAssignment();
    return () => {
      active = false;
    };
  }, [cid, aid, isNew]);

  function changeDraft<K extends keyof Assignment>(key: K, value: Assignment[K]) {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  }

  const save = async () => {
    if (!draft || saving) {
      return;
    }

    if (!draft.title.trim()) {
      setErrorMessage("Assignment name is required.");
      return;
    }

    const points = Number(pointsInput);

    if (!pointsInput.trim() || !Number.isFinite(points) || points < 0) {
      setErrorMessage("Points must be a non-negative number.");
      return;
    }

    const assignmentToSave = {
      ...draft,
      title: draft.title.trim(),
      course: cid,
      points,
    };

    setSaving(true);
    try {
      if (isNew) {
        await client.createAssignment(cid, assignmentToSave);
      } else {
        await client.updateAssignment(assignmentToSave);
      }
      router.push(listUrl);
    } catch {
      setErrorMessage("Unable to save assignment.");
      setSaving(false);
    }
  };

  if (loading) return <p>Loading assignment...</p>;
  if (!editable && draft && !isNew) {
    return (
      <section>
        <h2>{draft.title}</h2>
        <p>{draft.description}</p>
        <p>Points: {draft.points} · Due: {draft.due || "Not set"}</p>
        <Link href={listUrl}>Back to Assignments</Link>
      </section>
    );
  }
  if (!editable && isNew) return <p>Assignment unavailable.</p>;
  if (!draft) {
    return (
      <div id="wd-assignments-editor">
        <p role="alert" className="mb-3 rounded bg-red-100 px-3 py-2 text-red-800">
          {errorMessage || "Assignment not found."}
        </p>

        <Link href={listUrl} className="text-blue-700 underline">
          Back to Assignments
        </Link>
      </div>
    );
  }

  return (
    <div id="wd-assignments-editor">
      {errorMessage && (
        <p role="alert" className="mb-3 rounded bg-red-100 px-3 py-2 text-red-800">
          {errorMessage}
        </p>
      )}

      <fieldset disabled={saving} className="min-w-0 border-0 p-0">
        <div className="mb-4">
          <label htmlFor="wd-name" className="mb-2 block font-semibold">
            Assignment Name
          </label>

          <input
            id="wd-name"
            value={draft.title}
            onChange={(e) => changeDraft("title", e.target.value)}
            className="w-1/4 rounded border border-neutral-300 p-2"
          />

          <p className="mt-2 text-sm text-neutral-600">
            Assignment id: {isNew ? "New" : aid}
          </p>
        </div>

        <div className="mb-4">
          <label htmlFor="wd-description" className="mb-2 block font-semibold">
            Description
          </label>

          <textarea
            id="wd-description"
            value={draft.description}
            onChange={(e) => changeDraft("description", e.target.value)}
            className="h-32 w-full rounded border border-neutral-300 p-2"
          />
        </div>

        <div className="mb-4">
          <label htmlFor="wd-points" className="mb-2 block font-semibold">
            Points
          </label>

          <input
            id="wd-points"
            type="number"
            min="0"
            value={pointsInput}
            onChange={(e) => setPointsInput(e.target.value)}
            className="w-24 rounded border border-neutral-300 p-2"
          />
        </div>

        {selectFields.map((field) => (
          <div key={field.key} className="mb-4">
            <label htmlFor={field.id} className="mb-2 block font-semibold">
              {field.label}
            </label>

            <select
              id={field.id}
              value={draft[field.key] ?? ""}
              onChange={(e) => changeDraft(field.key, e.target.value)}
              className="w-1/5 rounded border border-neutral-300 bg-white p-2"
            >
              {field.options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        ))}

        <div className="mb-4">
          <p className="mb-2 font-semibold">Online Entry Options:</p>

          {entryOptions.map((option) => (
            <div key={option.id} className="mb-2 flex gap-2">
              <input
                type="checkbox"
                name="Entry"
                id={option.id}
                checked={(draft.entryOptions ?? []).includes(option.value)}
                onChange={(e) => {
                  const selected = draft.entryOptions ?? [];

                  changeDraft(
                    "entryOptions",
                    e.target.checked
                      ? [...selected, option.value]
                      : selected.filter((value) => value !== option.value),
                  );
                }}
              />

              <label htmlFor={option.id}>{option.label}</label>
            </div>
          ))}
        </div>

        <div className="mb-4">
          <label htmlFor="wd-assign-to" className="mb-2 block font-semibold">
            Assign To:
          </label>

          <select
            id="wd-assign-to"
            value={draft.assignTo ?? "everyone"}
            onChange={(e) => changeDraft("assignTo", e.target.value)}
            className="rounded border border-neutral-300 bg-white p-2"
          >
            <option value="undergrad">Undergraduate</option>
            <option value="grad">Graduate</option>
            <option value="everyone">Everyone</option>
          </select>
        </div>

        <div className="mb-4 flex flex-wrap gap-4">
          {dateFields.map((field) => (
            <div key={field.key}>
              <label htmlFor={field.id} className="mb-2 block font-semibold">
                {field.label}
              </label>

              <input
                type="date"
                id={field.id}
                min="1900-01-01"
                max="2027-12-31"
                value={draft[field.key] ?? ""}
                onChange={(e) => changeDraft(field.key, e.target.value)}
                className="rounded border border-neutral-300 p-2"
              />
            </div>
          ))}
        </div>

        <div className="mb-4">
          <label htmlFor="wd-ai-editor-notes" className="mb-2 block font-semibold">
            Sample notes
          </label>

          <textarea
            id="wd-ai-editor-notes"
            value={draft.notes ?? ""}
            onChange={(e) => changeDraft("notes", e.target.value)}
            className="h-32 w-full rounded border border-neutral-300 p-2"
            placeholder="Enter sample notes here..."
          />
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            id="wd-cancel"
            onClick={() => router.push(listUrl)}
            className="rounded border border-neutral-300 bg-white px-4 py-2 text-neutral-700"
          >
            Cancel
          </button>

          <button
            type="button"
            id="wd-save"
            onClick={save}
            className="rounded bg-red-600 px-4 py-2 text-white"
          >
            Save
          </button>
        </div>
      </fieldset>
    </div>
  );
}