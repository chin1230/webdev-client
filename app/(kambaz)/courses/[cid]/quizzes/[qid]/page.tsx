"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { useAccountContext } from "../../../../account/AccountContext";
import { findQuizzesForCourse, type QuizListItem } from "../../../client";
import { RichText } from "../RichText";
import { useQuizAvailability } from "../QuizSchedule";

const dateFields = [
  { key: "availableFrom", label: "Available from" },
  { key: "dueDate", label: "Due" },
  { key: "availableUntil", label: "Until" },
] as const;

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

function QuizDate({ value }: { value: string | null }) {
  if (!value) return <>Not set</>;

  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return <>Not set</>;

  return <time dateTime={value}>{dateFormatter.format(date)}</time>;
}

export default function QuizDetailsPage() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccountContext();

  if (!currentUser) {
    return <p>Please sign in to view this quiz.</p>;
  }

  return (
    <Details
      key={`${cid}/${qid}/${currentUser._id}/${currentUser.role}`}
      courseId={cid}
      quizId={qid}
      role={currentUser.role}
    />
  );
}

function Details({
  courseId,
  quizId,
  role,
}: {
  courseId: string;
  quizId: string;
  role: string;
}) {
  const [quiz, setQuiz] = useState<QuizListItem | null>(null);
  const [error, setError] = useState("");
  const availability = useQuizAvailability(quiz);

  const listPath = `/courses/${courseId}/quizzes`;

  useEffect(() => {
    let active = true;

    async function loadQuiz() {
      try {
        const quizzes = await findQuizzesForCourse(courseId);
        if (!active) return;

        const selected = quizzes.find((item) => item._id === quizId);

        if (selected) {
          setQuiz(selected);
        } else {
          setError("Quiz not found.");
        }
      } catch (err) {
        if (!active) return;

        setError(
          isAxiosError(err) && err.response?.status === 404
            ? "Quiz not found."
            : "Unable to load quiz. Please try again.",
        );
      }
    }

    void loadQuiz();

    return () => {
      active = false;
    };
  }, [courseId, quizId]);

  if (error) {
    return (
      <p role="alert" className="text-red-600">
        {error}
      </p>
    );
  }

  if (!quiz) {
    return <p>Loading quiz...</p>;
  }

  const hasAttempt = quiz.latestScore != null;
  const showStudentLink =
    role === "STUDENT" && quiz.published && (hasAttempt || availability === "Available");

  return (
    <section className="max-w-2xl">
      <h2 className="mb-4 text-2xl font-semibold">{quiz.title}</h2>

      {quiz.description && <RichText value={quiz.description} />}

      <dl className="mb-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2">
        <dt className="font-medium">Status</dt>
        <dd>{quiz.published ? "Published" : "Unpublished"}</dd>

        {availability && (
          <>
            <dt className="font-medium">Availability</dt>
            <dd aria-live="polite">{availability}</dd>
          </>
        )}

        {[
          ["Quiz type", quiz.quizType],
          ["Assignment group", quiz.assignmentGroup],
          ["Shuffle answers", quiz.shuffleAnswers ? "Yes" : "No"],
          [
            "Time limit",
            quiz.timeLimit === null ? "Unlimited" : quiz.timeLimit + " minutes",
          ],
          ["Show correct answers", quiz.showAnswers],
          [
            "Access code",
            role === "FACULTY"
              ? quiz.accessCode || "None"
              : quiz.requiresCode
                ? "Required"
                : "None",
          ],
          ["One question at a time", quiz.oneAtATime ? "Yes" : "No"],
          ["Lock questions after answering", quiz.lockQuestions ? "Yes" : "No"],
          ["Webcam required", quiz.webcamRequired ? "Yes" : "No"],
        ].map(([label, value]) => (
          <Fragment key={label}>
            <dt className="font-medium">{label}</dt>
            <dd>{value}</dd>
          </Fragment>
        ))}

        <dt className="font-medium">Questions</dt>
        <dd>{quiz.questionCount}</dd>

        <dt className="font-medium">Total points</dt>
        <dd>{quiz.totalPoints}</dd>

        <dt className="font-medium">Multiple attempts</dt>
        <dd>{quiz.multipleAttempts ? "Yes" : "No"}</dd>

        <dt className="font-medium">Attempts allowed</dt>
        <dd>{quiz.multipleAttempts ? quiz.maxAttempts : 1}</dd>

        {dateFields.map(({ key, label }) => (
          <Fragment key={key}>
            <dt className="font-medium">{label}</dt>
            <dd>
              <QuizDate value={quiz[key]} />
            </dd>
          </Fragment>
        ))}

        {role === "STUDENT" && (
          <>
            <dt className="font-medium">Last score</dt>
            <dd>
              {quiz.latestScore
                ? `${quiz.latestScore.score} / ${quiz.latestScore.totalPoints}`
                : "No attempts yet"}
            </dd>
          </>
        )}
      </dl>

      <div className="flex flex-wrap gap-3">
        {role === "FACULTY" && (
          <>
            <Link
              href={`${listPath}/${quizId}/preview`}
              className="rounded border px-4 py-2"
            >
              Preview
            </Link>

            <Link
              href={`${listPath}/${quizId}/edit`}
              className="rounded bg-red-600 px-4 py-2 text-white"
            >
              Edit
            </Link>
          </>
        )}

        {showStudentLink && (
          <Link
            href={`${listPath}/${quizId}/take${hasAttempt ? "#results" : ""}`}
            className="rounded bg-red-600 px-4 py-2 text-white"
          >
            {hasAttempt ? "View Results" : "Take Quiz"}
          </Link>
        )}

        <Link href={listPath} className="rounded border px-4 py-2">
          Back to Quizzes
        </Link>
      </div>
    </section>
  );
}
