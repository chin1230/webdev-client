"use client";

import { useState } from "react";
import type { Course } from "../store/coursesStore";
import { changeEnrollment, fetchAllCourses } from "../courses/client";

export default function EnrollmentPicker({
  enrolled,
  onChange,
}: {
  enrolled: Course[];
  onChange: () => Promise<void>;
}) {
  const [catalog, setCatalog] = useState<Course[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function browse() {
    if (catalog) {
      setCatalog(null);
      return;
    }
    setBusy(true);
    setError("");
    try {
      setCatalog(await fetchAllCourses());
    } catch {
      setError("Unable to load available courses.");
    } finally {
      setBusy(false);
    }
  }
  async function enroll(id: string, join: boolean) {
    setBusy(true);
    setError("");
    try {
      await changeEnrollment(id, join);
      await onChange();
    } catch {
      setError("Unable to update enrollment.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="my-4">
      <button className="rounded border px-3 py-2" disabled={busy} onClick={browse}>
        {catalog ? "Hide course catalog" : "Browse courses"}
      </button>
      {error && <p role="alert">{error}</p>}
      {catalog && (
        <ul>
          {catalog.map((course) => {
            const joined = enrolled.some((row) => row._id === course._id);
            return (
              <li key={course._id} className="my-2 flex items-center gap-3">
                {course.name}
                <button
                  className="rounded border px-2"
                  disabled={busy}
                  onClick={() => enroll(course._id, !joined)}
                >
                  {joined ? "Unenroll" : "Enroll"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
