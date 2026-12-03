"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAccountContext } from "../../../account/AccountContext";
import {
  createQuizForCourse,
  deleteQuizForCourse,
  findQuizzesForCourse,
  setQuizPublished,
  type Quiz,
  type QuizListItem,
} from "../../client";
import QuizSchedule from "./QuizSchedule";

const sortOptions = [
  { value: "original", label: "Original order" },
  { value: "title", label: "Sort by name" },
  { value: "dueDate", label: "Sort by due date" },
  { value: "availableFrom", label: "Sort by available date" },
] as const;

type SortOrder = (typeof sortOptions)[number]["value"];

function dateSortValue(value: string | null) {
  const timestamp = value ? Date.parse(value) : NaN;
  return Number.isFinite(timestamp) ? timestamp : Infinity;
}

function sortQuizzes(quizzes: QuizListItem[], order: SortOrder) {
  if (order === "original") return quizzes;

  return [...quizzes].sort((a, b) => {
    if (order === "title") {
      return a.title.localeCompare(b.title, "en", {
        numeric: true,
        sensitivity: "base",
      });
    }

    const first = dateSortValue(a[order]);
    const second = dateSortValue(b[order]);

    if (first === second) return 0;
    return first < second ? -1 : 1;
  });
}

export default function QuizzesPage() {
  const { cid } = useParams<{ cid: string }>();
  const { currentUser } = useAccountContext();

  if (!currentUser) {
    return <p>Please sign in to view quizzes.</p>;
  }

  return (
    <section>
      <h2 className="mb-4 text-2xl font-semibold">Quizzes</h2>

      <QuizList
        key={`${cid}/${currentUser._id}/${currentUser.role}`}
        courseId={cid}
        isFaculty={currentUser.role === "FACULTY"}
      />
    </section>
  );
}

function QuizList({
  courseId,
  isFaculty,
}: {
  courseId: string;
  isFaculty: boolean;
}) {
  const router = useRouter();
  const [quizzes, setQuizzes] = useState<QuizListItem[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>("original");

  const menuRef = useRef<HTMLDivElement>(null);
  const listPath = `/courses/${courseId}/quizzes`;

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await findQuizzesForCourse(courseId);
        if (active) setQuizzes(data);
      } catch {
        if (active) {
          setLoadError("Unable to load quizzes. Please try again.");
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [courseId]);

  useEffect(() => {
    if (openId === null) return;

    function closeOnOutsideClick(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !menuRef.current?.contains(event.target)
      ) {
        setOpenId(null);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
    };
  }, [openId]);

  async function handleCreate() {
    if (busy) return;

    setOpenId(null);
    setBusy(true);
    setActionError("");

    try {
      const quiz = await createQuizForCourse(courseId);
      router.push(`${listPath}/${quiz._id}/edit`);
    } catch {
      setActionError("Unable to create quiz. Please try again.");
      setBusy(false);
    }
  }

  async function handlePublish(quiz: Quiz) {
    if (busy) return;

    setOpenId(null);
    setBusy(true);
    setActionError("");

    try {
      const updated = await setQuizPublished(
        courseId,
        quiz._id,
        !quiz.published,
      );

      setQuizzes((items) =>
        items?.map((item) =>
          item._id === updated._id
            ? { ...item, published: updated.published }
            : item,
        ) ?? null
      );
    } catch {
      setActionError(
        `Unable to update the publish status of "${quiz.title}". Please try again.`,
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(quiz: Quiz) {
    if (busy) return;

    const confirmed = window.confirm(
      `Delete "${quiz.title}"? Its questions and student submissions will also be deleted.`,
    );

    if (!confirmed) return;

    setOpenId(null);
    setBusy(true);
    setActionError("");

    try {
      await deleteQuizForCourse(courseId, quiz._id);
      setQuizzes((items) =>
        items?.filter((item) => item._id !== quiz._id) ?? null
      );
    } catch {
      setActionError(`Unable to delete "${quiz.title}". Please try again.`);
    } finally {
      setBusy(false);
    }
  }

  if (loadError) {
    return (
      <p role="alert" className="text-red-600">
        {loadError}
      </p>
    );
  }

  if (quizzes === null) {
    return <p>Loading quizzes...</p>;
  }

  const visibleQuizzes = sortQuizzes(quizzes, sortOrder);

  const menuItem =
    "block w-full px-3 py-2 text-left text-sm hover:bg-gray-100 focus:bg-gray-100";

  return (
    <div aria-busy={busy}>
      {isFaculty && (
        <button
          type="button"
          onClick={handleCreate}
          disabled={busy}
          className="mb-3 rounded bg-red-600 px-3 py-2 text-white disabled:opacity-50"
        >
          + Quiz
        </button>
      )}

      {actionError && (
        <p role="alert" className="mb-3 text-red-600">
          {actionError}
        </p>
      )}

      {quizzes.length === 0 && (
        <p>
          {isFaculty ? "Click + Quiz to add your first quiz." : "No quizzes yet."}
        </p>
      )}

      {quizzes.length > 0 && (
        <ul className="divide-y rounded border">
          {visibleQuizzes.map((quiz) => {
            const detailsPath = `${listPath}/${quiz._id}`;
            const open = openId === quiz._id;
            const status = quiz.published ? "✅ Published" : "🚫 Unpublished";
            const publishAction = quiz.published ? "Unpublish" : "Publish";

            return (
              <li
                key={quiz._id}
                className="flex items-center justify-between gap-3 p-3"
              >
                <div className="min-w-0">
                  <Link
                    href={detailsPath}
                    className="font-medium text-red-600 hover:underline"
                  >
                    {quiz.title}
                  </Link>

                  <QuizSchedule quiz={quiz} />

                  <div className="flex flex-wrap gap-x-4 text-sm text-gray-600">
                    <span>Questions: {quiz.questionCount}</span>
                    <span>Points: {quiz.totalPoints}</span>

                    {quiz.latestScore !== undefined && (
                      <span>
                        Last score:{" "}
                        {quiz.latestScore === null
                          ? "No attempts yet"
                          : `${quiz.latestScore.score} / ${quiz.latestScore.totalPoints}`}
                      </span>
                    )}
                  </div>
                </div>

                {isFaculty ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handlePublish(quiz)}
                      aria-label={`${publishAction} ${quiz.title}`}
                      className="rounded px-2 py-1 text-sm hover:bg-gray-100"
                    >
                      {status}
                    </button>

                    <div
                      ref={open ? menuRef : null}
                      className="relative"
                      onBlur={(event) => {
                        if (
                          open &&
                          !event.currentTarget.contains(event.relatedTarget)
                        ) {
                          setOpenId(null);
                        }
                      }}
                      onKeyDown={(event) => {
                        if (open && event.key === "Escape") {
                          event.preventDefault();
                          event.currentTarget.querySelector("button")?.focus();
                          setOpenId(null);
                        }
                      }}
                    >
                      <button
                        type="button"
                        disabled={busy}
                        aria-label={`Actions for ${quiz.title}`}
                        aria-expanded={open}
                        onClick={() => setOpenId(open ? null : quiz._id)}
                        className="rounded border px-3 py-1 text-lg"
                      >
                        ⋮
                      </button>

                      {open && (
                        <div className="absolute right-0 z-10 mt-1 w-56 rounded border bg-white py-1 shadow">
                          <Link href={detailsPath} className={menuItem}>
                            Edit
                          </Link>

                          <button
                            type="button"
                            className={menuItem}
                            onClick={() => handlePublish(quiz)}
                          >
                            {publishAction}
                          </button>

                          {sortOptions.map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              className={menuItem}
                              aria-pressed={sortOrder === option.value}
                              onClick={() => {
                                menuRef.current?.querySelector("button")?.focus();
                                setSortOrder(option.value);
                                setOpenId(null);
                              }}
                            >
                              {option.label}
                              {sortOrder === option.value && " ✓"}
                            </button>
                          ))}

                          <button
                            type="button"
                            className={`${menuItem} text-red-600`}
                            onClick={() => handleDelete(quiz)}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <span className="text-sm text-gray-600">{status}</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}