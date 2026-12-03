"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAccountContext } from "../../../../account/AccountContext";
import { useQuizAvailability } from "../QuizSchedule";
import { RichText } from "../RichText";
import AnswerInput from "./AnswerInput";
import { Countdown, Camera } from "./AttemptTools";
import {
  findQuizForPreview,
  findQuizForStudent,
  saveProgress,
  startAttempt,
  submitQuiz,
  submitQuizPreview,
  type QuizAnswers,
  type StudentQuiz,
  type QuizPreviewResult,
} from "../../../client";

function message(error: unknown, fallback: string) {
  const text = isAxiosError(error) && error.response?.data?.message;
  return typeof text === "string" ? text : fallback;
}

export default function QuizPlayer({ preview = false }: { preview?: boolean }) {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccountContext();
  if (!currentUser) return <p>Please sign in to view this quiz.</p>;
  if (currentUser.role !== (preview ? "FACULTY" : "STUDENT"))
    return <p>You cannot open this quiz in this mode.</p>;
  return (
    <Player
      key={[cid, qid, currentUser._id, preview].join("/")}
      course={cid}
      id={qid}
      preview={preview}
    />
  );
}

function Player({ course, id, preview }: { course: string; id: string; preview: boolean }) {
  const [quiz, setQuiz] = useState<StudentQuiz | null>(null);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [cursor, setCursor] = useState(0);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [camera, setCamera] = useState(false);
  const [previewResult, setPreviewResult] = useState<QuizPreviewResult | null>(null);
  const [previewEnd, setPreviewEnd] = useState<number | null>(null);
  const draft = useRef<StudentQuiz["draft"]>(null);
  const queue = useRef(Promise.resolve());
  const running = useRef(false);
  const stale = useRef(false);
  const latestAnswers = useRef<QuizAnswers>({});
  const alive = useRef(false);
  const details = `/courses/${course}/quizzes/${id}`;
  const availability = useQuizAvailability(preview ? null : quiz);
  const closed = !!availability && availability !== "Available";
  const result = previewResult ?? quiz?.latestAttempt;
  const active = preview || !!quiz?.draft;
  const cameraNeeded = !!quiz?.webcamRequired && !preview && !result;
  const locked = busy || conflict || closed || Boolean(result) || (cameraNeeded && !camera);
  const button = "rounded border px-3 py-2 disabled:opacity-50";

  const show = useCallback((data: StudentQuiz) => {
    draft.current = data.draft ? { ...data.draft } : null;
    latestAnswers.current = {
      ...(data.draft?.answers ?? data.latestAttempt?.answers ?? {}),
    };
    stale.current = false;
    setConflict(false);
    setQuiz(data);
    setCursor(data.draft?.cursor ?? 0);
    setAnswers(latestAnswers.current);
    setError("");
  }, []);

  const reload = useCallback(async () => {
    try {
      const data = preview
        ? await findQuizForPreview(course, id)
        : await findQuizForStudent(course, id);
      if (alive.current) show(data);
    } catch (err) {
      if (alive.current) setError(message(err, "Unable to load this quiz."));
    }
  }, [course, id, preview, show]);

  useEffect(() => {
    alive.current = true;
    let current = true;
    const request = preview
      ? findQuizForPreview(course, id)
      : findQuizForStudent(course, id, false, window.location.hash === "#results");
    request
      .then((data) => {
        if (!current) return;
        show(data);
        if (preview && data.timeLimit) setPreviewEnd(Date.now() + data.timeLimit * 60000);
      })
      .catch((err) => {
        if (current) setError(message(err, "Unable to load this quiz."));
      });
    return () => {
      current = false;
      alive.current = false;
    };
  }, [course, id, preview, show]);

  const keyRequested = useRef("");
  useEffect(() => {
    const attempt = quiz?.latestAttempt;
    if (
      preview ||
      availability !== "Closed" ||
      quiz?.showAnswers !== "After closing" ||
      !attempt ||
      attempt.answerKey ||
      keyRequested.current === attempt.submittedAt
    )
      return;
    keyRequested.current = attempt.submittedAt;
    void reload();
  }, [quiz, availability, preview, reload]);

  function saveChange(key: string, value: string | boolean) {
    if (locked || running.current || stale.current) return;
    latestAnswers.current = { ...latestAnswers.current, [key]: value };
    setAnswers(latestAnswers.current);
    const current = draft.current;
    if (!current || preview) return;
    queue.current = queue.current.then(async () => {
      if (stale.current || draft.current !== current) return;
      try {
        const saved = await saveProgress(course, id, {
          draftId: current.id,
          revision: current.revision,
          answers: { [key]: value },
        });
        current.revision = saved.revision;
      } catch (err) {
        stale.current = true;
        if (alive.current) {
          setConflict(true);
          setError(
            message(err, "Could not save this answer. Reload the last saved answers."),
          );
        }
      }
    });
  }

  async function act(action: "start" | "retake" | "move" | "submit", target = cursor) {
    if (!quiz || running.current || closed || stale.current || (cameraNeeded && !camera))
      return;
    running.current = true;
    setBusy(true);
    setError("");
    try {
      await queue.current;
      if (stale.current) return;
      if (action === "retake") {
        show(await findQuizForStudent(course, id, true));
        window.history.replaceState(
          window.history.state,
          "",
          window.location.pathname + window.location.search,
        );
      } else if (action === "start") show(await startAttempt(course, id, code));
      else if (preview) {
        if (action === "move") setCursor(target);
        else setPreviewResult(await submitQuizPreview(course, id, latestAnswers.current));
      } else {
        const current = draft.current;
        if (!current) return;
        const change = {
          draftId: current.id,
          revision: current.revision,
          answers: {},
          cursor: target,
        };
        if (action === "submit") show(await submitQuiz(course, id, change));
        else {
          const saved = await saveProgress(course, id, change);
          current.revision = saved.revision;
          current.cursor = saved.cursor;
          setCursor(saved.cursor);
        }
      }
    } catch (err) {
      setError(message(err, "Unable to complete this request."));
      if (
        isAxiosError(err) &&
        (err.response?.status === 409 ||
          (err.response?.status === 403 && action !== "start"))
      ) {
        stale.current = true;
        setConflict(true);
      }
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  const expire = useCallback(() => {
    if (preview) {
      setPreviewEnd(null);
      submitQuizPreview(course, id, latestAnswers.current)
        .then(setPreviewResult)
        .catch((err) => setError(message(err, "Unable to grade preview.")));
    } else {
      stale.current = true;
      setConflict(true);
      void queue.current.then(reload);
    }
  }, [course, id, preview, reload]);

  const end = preview ? previewEnd : quiz?.draft?.expiresAt;
  const scheduledClose = quiz?.availableUntil ? Date.parse(quiz.availableUntil) : Infinity;
  const timerVisible =
    end != null && !result && !closed && (preview || end < scheduledClose);
  const questions = quiz?.questions ?? [];
  const single = quiz?.oneAtATime && !result;
  const visible = single ? questions.slice(cursor, cursor + 1) : questions;
  return (
    <section className="max-w-2xl space-y-4">
      <h2 className="text-2xl font-semibold">
        {preview ? "Preview: " : ""}
        {quiz?.title ?? "Quiz"}
      </h2>
      {!quiz && !error && <p>Loading quiz...</p>}
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      {(conflict || (!quiz && error)) && (
        <button className={button} onClick={() => void reload()}>
          Reload saved attempt
        </button>
      )}
      {quiz && (
        <>
          {quiz.description && <RichText value={quiz.description} />}
          {!preview && (
            <p>
              Attempts used: {quiz.attemptsUsed} / {quiz.attemptsAllowed}
            </p>
          )}
          {closed && (
            <p role="status">
              {availability === "Closed"
                ? "This quiz is closed."
                : "This quiz is not open yet."}
            </p>
          )}
          {timerVisible && <Countdown until={end} onExpire={expire} />}
          {cameraNeeded && !closed && <Camera onReady={setCamera} />}
          {!active && !result && !closed && (
            <div className="space-y-2">
              <p>
                {quiz.timeLimit
                  ? "Time limit: " + quiz.timeLimit + " minutes"
                  : "No time limit"}
              </p>
              {quiz.requiresCode && (
                <label className="block">
                  Access code{" "}
                  <input
                    type="password"
                    value={code}
                    className="rounded border p-1"
                    onChange={(e) => setCode(e.target.value)}
                  />
                </label>
              )}
              <button
                className={button}
                disabled={locked}
                onClick={() => void act("start")}
              >
                Start Quiz
              </button>
            </div>
          )}
          {active && !result && questions.length === 0 && (
            <p>This quiz has no questions yet.</p>
          )}
          {(active || result) &&
            visible.map((q, i) => (
              <fieldset key={q._id} disabled={locked} className="rounded border p-4">
                <legend>
                  {(single ? cursor : i) + 1}. {q.title} ({q.points} pts)
                </legend>
                <RichText value={q.prompt} />
                <AnswerInput
                  question={q}
                  answer={answers[q._id]}
                  onChange={(value) => saveChange(q._id, value)}
                />
                {typeof result?.correctByQuestion?.[q._id] === "boolean" && (
                  <p
                    className={
                      result.correctByQuestion[q._id] ? "text-green-700" : "text-red-700"
                    }
                  >
                    {result.correctByQuestion[q._id] ? "✓ Correct" : "✗ Incorrect"}
                  </p>
                )}
                {result?.answerKey?.[q._id] && (
                  <p>Correct answer: {result.answerKey[q._id]}</p>
                )}
              </fieldset>
            ))}
          {active && !result && !closed && questions.length > 0 && (
            <div className="flex gap-2">
              {single && cursor > 0 && !quiz.lockQuestions && (
                <button
                  className={button}
                  disabled={locked}
                  onClick={() => void act("move", cursor - 1)}
                >
                  Previous
                </button>
              )}
              {single && cursor < questions.length - 1 ? (
                <button
                  className={button}
                  disabled={locked}
                  onClick={() => void act("move", cursor + 1)}
                >
                  {quiz.lockQuestions ? "Lock answer and continue" : "Next"}
                </button>
              ) : (
                <button
                  className={button}
                  disabled={locked}
                  onClick={() => void act("submit")}
                >
                  {preview ? "Submit Preview" : "Submit Quiz"}
                </button>
              )}
            </div>
          )}
          {result && (
            <div role="status">
              <strong>
                Your score: {result.score} / {result.totalPoints}
              </strong>
              {"submittedAt" in result && (
                <p>Submitted: {new Date(result.submittedAt).toLocaleString()}</p>
              )}
            </div>
          )}
          {!preview && result && !closed && quiz.attemptsUsed < quiz.attemptsAllowed && (
            <button
              className={button}
              disabled={busy || conflict}
              onClick={() => void act("retake")}
            >
              Retake Quiz
            </button>
          )}
        </>
      )}
      <div className="flex gap-3">
        {preview && (
          <Link className={button} href={details + "/edit#questions"}>
            Edit Quiz
          </Link>
        )}
        <Link className={button} href={details}>
          Back to Details
        </Link>
      </div>
    </section>
  );
}
