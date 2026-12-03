"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useParams } from "next/navigation";
import { FaAlignJustify } from "react-icons/fa6";
import CourseNavigation from "./Navigation";
import Breadcrumb from "./Breadcrumb";
import { useAccountContext } from "../../account/AccountContext";
import { findMyCourses } from "../client";
import type { Course } from "../../store/coursesStore";

export default function CoursesLayout({ children }: { children: ReactNode }) {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";

  const user = useAccountContext().currentUser;
  if (!user) return <p>Please sign in to view this course.</p>;
  return (
    <EnrolledCourse key={user._id + "/" + courseId} courseId={courseId}>
      {children}
    </EnrolledCourse>
  );
}

function EnrolledCourse({ courseId, children }: { courseId: string; children: ReactNode }) {
  const [course, setCourse] = useState<Course | null>(null);
  const [error, setError] = useState("");
  const [showCourseNav, setShowCourseNav] = useState(true);
  useEffect(() => {
    let active = true;
    findMyCourses()
      .then((rows) => {
        if (!active) return;
        const selected = rows.find((c) => c._id === courseId);
        if (selected) setCourse(selected);
        else setError("You are not enrolled in this course.");
      })
      .catch(() => {
        if (active) setError("Unable to load this course.");
      });
    return () => {
      active = false;
    };
  }, [courseId]);
  if (error) return <p role="alert">{error}</p>;
  if (!course) return <p>Loading course...</p>;
  return (
    <div id="wd-courses">
      <h2 className="text-2xl font-semibold text-red-600">
        <button
          type="button"
          className="me-4 cursor-pointer border-0 bg-transparent p-0 text-red-600"
          aria-label="Toggle course navigation"
          aria-expanded={showCourseNav}
          onClick={() => setShowCourseNav((shown) => !shown)}
        >
          <FaAlignJustify className="inline text-xl" aria-hidden="true" />
        </button>

        <Breadcrumb course={course} />
        {course && <span className="ml-2 text-sm">({course._id})</span>}
      </h2>

      <hr className="my-3" />

      <div className="flex gap-4">
        {showCourseNav && (
          <div className="hidden w-[140px] shrink-0 md:block">
            <CourseNavigation cid={courseId} />
          </div>
        )}

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
