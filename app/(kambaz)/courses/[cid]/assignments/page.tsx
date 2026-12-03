"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaPlus, FaSearch } from "react-icons/fa";
import { useAccountContext } from "../../../account/AccountContext";
import AssignmentItem from "./AssignmentItem";
import type { Assignment } from "../../../store/assignmentsStore";
import * as client from "../../client";

export default function Assignments() {
  const { cid } = useParams<{ cid: string }>();

  return <AssignmentList key={cid} cid={cid} />;
}

function AssignmentList({ cid }: { cid: string }) {
  const editable = useAccountContext().currentUser?.role === "FACULTY";
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadAssignments() {
      try {
        const rows = await client.findAssignmentsForCourse(cid);
        if (active) setAssignments(rows);
      } catch {
        if (active) setError("Unable to load assignments.");
      }
    }

    void loadAssignments();
    return () => {
      active = false;
    };
  }, [cid]);

  async function onDeleteAssignment(id: string) {
    try {
      await client.deleteAssignment(id);
      setAssignments((rows) => rows.filter((row) => row._id !== id));
      setError("");
    } catch {
      setError("Unable to delete assignment.");
    }
  }

  return (
    <div id="wd-assignments">
      {error && <p role="alert">{error}</p>}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <FaSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />

          <input
            placeholder="Search for Assignments"
            id="wd-search-assignment"
            className="rounded border py-1.5 pr-3 pl-9 text-sm"
          />
        </div>

        {editable && (
          <div className="flex gap-2">
            <button
              id="wd-add-assignment-group"
              type="button"
              className="inline-flex items-center gap-1 rounded border px-3 py-1.5 text-sm"
            >
              <FaPlus /> Group
            </button>

            <Link
              id="wd-add-assignment"
              href={`/courses/${cid}/assignments/new`}
              className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white no-underline"
            >
              <FaPlus /> Assignment
            </Link>
          </div>
        )}
      </div>

      <h3
        id="wd-assignments-title"
        className="mb-3 flex items-center justify-between rounded bg-neutral-200 p-3 text-lg"
      >
        <span>ASSIGNMENTS 40% of Total</span>

        {editable && (
          <Link
            href={`/courses/${cid}/assignments/new`}
            aria-label="Add assignment"
            className="rounded border bg-white px-2 py-0.5 text-sm"
          >
            <FaPlus />
          </Link>
        )}
      </h3>

      <ul id="wd-assignment-list" className="m-0 list-none p-0">
        {assignments.map((assignment) => (
          <AssignmentItem
            key={assignment._id}
            cid={cid}
            aid={assignment._id}
            title={assignment.title}
            details={`Multiple Modules | Not available until ${assignment.available || "—"} | Due ${assignment.due || "—"} | ${assignment.points} pts`}
            onDelete={editable ? () => onDeleteAssignment(assignment._id) : undefined}
          />
        ))}
      </ul>
    </div>
  );
}