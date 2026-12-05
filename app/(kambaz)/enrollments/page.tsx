"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAccountContext } from "../account/AccountContext";
import type { Course } from "../store/coursesStore";
import * as coursesClient from "../courses/client";
import * as client from "./client";

export default function EnrollmentsPage() {
  const { currentUser } = useAccountContext();

  if (!currentUser) {
    return (
      <div id="wd-enrollments">
        <h1>Enrollments</h1>
        <p>Please sign in to manage your enrollments.</p>

        <Link
          href="/account/signin"
          className="text-blue-700 underline"
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (currentUser.role !== "STUDENT") {
    return <Link href="/dashboard">View my dashboard</Link>;
  }

  return (
    <Enrollments
      key={currentUser._id}
      userId={currentUser._id}
    />
  );
}

function Enrollments({ userId }: { userId: string }) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyCourseId, setBusyCourseId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const [allCourses, myCourses] = await Promise.all([
          coursesClient.fetchAllCourses(),
          coursesClient.findMyCourses(),
        ]);

        if (active) {
          setCourses(allCourses);
          setEnrolledIds(
            myCourses.map((course) => course._id),
          );
          setErrorMessage("");
        }
      } catch {
        if (active) {
          setErrorMessage(
            "Unable to load enrollments. Please try again.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, [userId]);

  const changeEnrollment = async (
    courseId: string,
    enrolled: boolean,
  ) => {
    if (busyCourseId) {
      return;
    }

    setBusyCourseId(courseId);
    setErrorMessage("");

    try {
      if (enrolled) {
        await client.unenrollFromCourse(userId, courseId);
      } else {
        await client.enrollIntoCourse(userId, courseId);
      }

      setEnrolledIds((ids) =>
        enrolled
          ? ids.filter((id) => id !== courseId)
          : Array.from(new Set([...ids, courseId])),
      );

      try {
        const myCourses = await coursesClient.findMyCourses();

        setEnrolledIds(
          myCourses.map((course) => course._id),
        );
      } catch {
        setErrorMessage(
          "Enrollment saved, but the list could not be refreshed. Please refresh the page.",
        );
      }
    } catch {
      setErrorMessage(
        "Unable to update enrollment. Please try again.",
      );
    } finally {
      setBusyCourseId(null);
    }
  };

  return (
    <div id="wd-enrollments">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">
          Enrollments
        </h1>

        <Link
          href="/dashboard"
          className="rounded border px-3 py-2 no-underline"
        >
          Back to Dashboard
        </Link>
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="mb-3 rounded bg-red-100 px-3 py-2 text-red-800"
        >
          {errorMessage}
        </p>
      )}

      {loading ? (
        <p>Loading courses...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead className="bg-neutral-100">
              <tr>
                <th className="border-b p-3">Course</th>
                <th className="border-b p-3">Number</th>
                <th className="border-b p-3">Status</th>
                <th className="border-b p-3">Action</th>
              </tr>
            </thead>

            <tbody>
              {courses.map((course) => {
                const enrolled = enrolledIds.includes(course._id);

                return (
                  <tr key={course._id}>
                    <td className="border-b p-3">
                      {course.name}
                    </td>

                    <td className="border-b p-3">
                      {course.number}
                    </td>

                    <td className="border-b p-3">
                      {enrolled ? "Enrolled" : "Not enrolled"}
                    </td>

                    <td className="border-b p-3">
                      <button
                        type="button"
                        id={
                          (enrolled ? "wd-unenroll-" : "wd-enroll-") +
                          course._id
                        }
                        disabled={busyCourseId !== null}
                        onClick={() =>
                          changeEnrollment(course._id, enrolled)
                        }
                        className={
                          "rounded px-3 py-1.5 text-sm text-white disabled:opacity-50 " +
                          (enrolled ? "bg-red-600" : "bg-blue-600")
                        }
                      >
                        {busyCourseId === course._id
                          ? "Saving..."
                          : enrolled
                            ? "Unenroll"
                            : "Enroll"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}