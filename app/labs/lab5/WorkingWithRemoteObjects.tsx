"use client";

import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const ASSIGNMENT_API_URL = `${HTTP_SERVER}/lab5/assignment`;
const MODULE_API_URL = `${HTTP_SERVER}/lab5/module`;


export default function WorkingWithRemoteObjects() {
  const [assignment, setAssignment] = useState({
    id: 1,
    title: "NodeJS Assignment",
    description: "Create a NodeJS server with ExpressJS",
    due: "2021-10-10",
    completed: false,
    score: 0,
  });

  const linkClass = "rounded bg-blue-600 px-3 py-1.5 text-sm text-white";

  const [courseModule, setCourseModule] = useState({
    id: "5.2.3",
    name: "Node.js",
    description: "Learn Node.js",
    course: "CS4550",
  });

  const [scoreInput, setScoreInput] = useState(String(assignment.score));

  return (
    <section className="space-y-4">
      <div>
        <h4>Retrieving Objects</h4>
        <a
          id="wd-retrieve-assignments"
          className={linkClass}
          href={ASSIGNMENT_API_URL}
        >
          Get Assignment
        </a>
      </div>

      <div>
        <h4>Retrieving Properties</h4>
        <a
          id="wd-retrieve-assignment-title"
          className={linkClass}
          href={`${ASSIGNMENT_API_URL}/title`}
        >
          Get Title
        </a>
      </div>

      <div>
        <h4>Modifying Properties</h4>
        <div className="flex items-center gap-2">
          <label htmlFor="wd-assignment-title">Title</label>
          <input
            id="wd-assignment-title"
            className="rounded border px-2 py-1"
            value={assignment.title}
            onChange={(e) =>
              setAssignment({ ...assignment, title: e.target.value })
            }
          />

          <a
            id="wd-update-assignment-title"
            className={linkClass}
            href={`${ASSIGNMENT_API_URL}/title/${encodeURIComponent(assignment.title)}`}
          >
            Update Title
          </a>
        </div>
      </div>

      <div className="space-y-3">
        <h4>Modifying Score and Completed</h4>

        <div className="flex items-center gap-2">
          <label htmlFor="wd-assignment-score">Score</label>
          <input
            id="wd-assignment-score"
            type="number"
            className="w-24 rounded border px-2 py-1"
            value={scoreInput}
            onChange={(e) => setScoreInput(e.target.value)}
          />
          <a
            id="wd-update-assignment-score"
            className={linkClass}
            href={
              scoreInput === ""
                ? undefined
                : `${ASSIGNMENT_API_URL}/score/${scoreInput}`
            }
          >
            Update Score
          </a>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="wd-assignment-completed">Completed</label>
          <input
            id="wd-assignment-completed"
            type="checkbox"
            checked={assignment.completed}
            onChange={(e) =>
              setAssignment({ ...assignment, completed: e.target.checked })
            }
          />
          <a
            id="wd-update-assignment-completed"
            className={linkClass}
            href={`${ASSIGNMENT_API_URL}/completed/${assignment.completed}`}
          >
            Update Completed
          </a>
        </div>
      </div>

      <div className="space-y-3">
        <h4>Module</h4>

        <div className="flex gap-2">
          <a
            id="wd-retrieve-module"
            className={linkClass}
            href={MODULE_API_URL}
          >
            Get Module
          </a>
          <a
            id="wd-retrieve-module-name"
            className={linkClass}
            href={`${MODULE_API_URL}/name`}
          >
            Get Module Name
          </a>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="wd-module-name">Name</label>
          <input
            id="wd-module-name"
            className="rounded border px-2 py-1"
            value={courseModule.name}
            onChange={(e) =>
              setCourseModule({ ...courseModule, name: e.target.value })
            }
          />
          <a
            id="wd-update-module-name"
            className={linkClass}
            href={
              courseModule.name
                ? `${MODULE_API_URL}/name/${encodeURIComponent(courseModule.name)}`
                : undefined
            }
          >
            Update Module Name
          </a>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="wd-module-description">Description</label>
          <input
            id="wd-module-description"
            className="rounded border px-2 py-1"
            value={courseModule.description}
            onChange={(e) =>
              setCourseModule({ ...courseModule, description: e.target.value })
            }
          />
          <a
            id="wd-update-module-description"
            className={linkClass}
            href={
              courseModule.description
                ? `${MODULE_API_URL}/description/${encodeURIComponent(courseModule.description)}`
                : undefined
            }
          >
            Update Module Description
          </a>
        </div>
      </div>
    </section>
  );
}