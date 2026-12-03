"use client";

import { useEffect, useState } from "react";
import { useAccountContext } from "../account/AccountContext";
import * as client from "../courses/client";
import { emptyCourse, useCoursesStore, type Course } from "../store/coursesStore";
import EnrollmentPicker from "./EnrollmentPicker";
import CourseCard from "./CourseCard";

export default function Dashboard() {
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const addCourse = useCoursesStore((state) => state.addCourse);
  const updateCourse = useCoursesStore((state) => state.updateCourse);
  const deleteCourse = useCoursesStore((state) => state.deleteCourse);

  const [course, setCourse] = useState<Course>(emptyCourse);
  const [errorMessage, setErrorMessage] = useState("");

  const { currentUser } = useAccountContext();

  useEffect(() => {
    let active = true;

    setCourses([]);

    if (!currentUser) {
      return;
    }

    const load = async () => {
      try {
        const serverCourses = await client.findMyCourses();

        if (active) {
          setCourses(serverCourses);
          setErrorMessage("");
        }
      } catch {
        if (active) {
          setCourses([]);
          setErrorMessage("Unable to load courses. Please try again.");
        }
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, [currentUser, setCourses]);

  const reloadCourses = async () => {
    try {
      const serverCourses = await client.findMyCourses();
      setCourses(serverCourses);
    } catch {
      setErrorMessage("Changes were saved, but the course list could not be refreshed.");
    }
  };

  const onAddCourse = async () => {
    try {
      setErrorMessage("");

      const newCourse = await client.createCourse(course);
      addCourse(newCourse);

      await reloadCourses();
    } catch {
      setErrorMessage("Unable to create course. Please try again.");
    }
  };

  const onDeleteCourse = async (courseId: string) => {
    try {
      setErrorMessage("");

      await client.deleteCourse(courseId);
      deleteCourse(courseId);

      await reloadCourses();
    } catch {
      setErrorMessage("Unable to delete course. Please try again.");
    }
  };

  const onUpdateCourse = async () => {
    if (course._id === emptyCourse._id) {
      setErrorMessage("Click Edit on a course before updating.");
      return;
    }

    try {
      setErrorMessage("");

      const saved = await client.updateCourse(course);
      updateCourse(saved);
      setCourse(saved);

      await reloadCourses();
    } catch {
      setErrorMessage("Unable to update course. Please try again.");
    }
  };

  return (
    <div id="wd-dashboard">
      <h1 id="wd-dashboard-title">Dashboard</h1>

      <hr />

      {currentUser && errorMessage && (
        <p role="alert" className="my-3 rounded bg-red-100 px-3 py-2 text-red-800">
          {errorMessage}
        </p>
      )}

      {currentUser?.role === "FACULTY" && (
        <>
          <h5 className="flex flex-wrap items-center gap-2">
            New Course
            <button
              type="button"
              id="wd-add-new-course-click"
              className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
              disabled={!currentUser}
              onClick={onAddCourse}
            >
              Add
            </button>
            <button
              type="button"
              id="wd-update-course-click"
              className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium disabled:opacity-50"
              disabled={!currentUser}
              onClick={onUpdateCourse}
            >
              Update
            </button>
          </h5>

          <input
            id="wd-course-name"
            className="mb-2 mt-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            value={course.name}
            onChange={(e) => setCourse({ ...course, name: e.target.value })}
          />

          <textarea
            id="wd-course-description"
            className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            rows={3}
            value={course.description}
            onChange={(e) => setCourse({ ...course, description: e.target.value })}
          />

          <label htmlFor="wd-course-own-number">Course Number</label>
          <input
            type="text"
            id="wd-course-own-number"
            className="mb-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            value={course.number}
            onChange={(e) => setCourse({ ...course, number: e.target.value })}
          />

          <label htmlFor="wd-course-start-date">Start Date</label>
          <input
            type="date"
            id="wd-course-start-date"
            className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            value={course.startDate}
            onChange={(e) => setCourse({ ...course, startDate: e.target.value })}
          />

          <label htmlFor="wd-course-number">Sample Course Number</label>
          <input
            type="text"
            id="wd-course-number"
            className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            value={course.number}
            onChange={(e) => setCourse({ ...course, number: e.target.value })}
          />

          <hr />
        </>
      )}
      {currentUser?.role === "STUDENT" && (
        <EnrollmentPicker
          key={currentUser._id}
          enrolled={courses}
          onChange={reloadCourses}
        />
      )}

      <h2 id="wd-dashboard-published">Published Courses ({courses.length})</h2>

      <hr />

      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {courses.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            editable={currentUser?.role === "FACULTY"}
            onEdit={() => setCourse({ ...c })}
            onDelete={() => onDeleteCourse(c._id)}
          />
        ))}
      </div>
    </div>
  );
}
