"use client";

import { useEffect, useState, type FormEvent, type KeyboardEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAccountContext } from "../../../../../account/AccountContext";
import {
  findQuizzesForCourse,
  updateQuizDetails,
  type Quiz,
  type QuizDates,
} from "../../../../client";
import QuizOptionsForm from "./QuizOptionsForm";
import type { QuizOptions } from "../../../../client";
import QuestionForm from "./TrueFalseQuestionForm";

const tabs = ["Details", "Questions"] as const;

type Tab = (typeof tabs)[number];
type SaveAction = "save" | "publish";

const dateFields = [
  { name: "availableFrom", label: "Available from" },
  { name: "dueDate", label: "Due" },
  { name: "availableUntil", label: "Until" },
] as const;

function toLocalInput(value: string | null) {
  if (!value) return "";

  const date = new Date(value);
  const localTime = date.getTime() - date.getTimezoneOffset() * 60_000;
  return new Date(localTime).toISOString().slice(0, 16);
}

function readDate(form: FormData, name: keyof QuizDates, original: string | null) {
  const value = form.get(name);

  if (typeof value !== "string" || !value) return null;
  if (value === toLocalInput(original)) return original;

  const timestamp = new Date(value).getTime();

  if (Number.isFinite(timestamp)) {
    const iso = new Date(timestamp).toISOString();
    if (toLocalInput(iso) === value) return iso;
  }

  throw new Error("Enter a valid local date and time.");
}

export default function QuizEditPage() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccountContext();

  if (currentUser?.role !== "FACULTY") {
    return <p>Only faculty can edit quizzes.</p>;
  }

  return <QuizEditor key={`${cid}/${qid}`} courseId={cid} quizId={qid} />;
}

function QuizEditor({ courseId, quizId }: { courseId: string; quizId: string }) {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<Tab>("Details");
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [multipleAttempts, setMultipleAttempts] = useState(false);
  const [options, setOptions] = useState<QuizOptions | null>(null);
  const [points, setPoints] = useState(0);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [pendingAction, setPendingAction] = useState<SaveAction | null>(null);

  const saving = pendingAction !== null;
  const listPath = `/courses/${courseId}/quizzes`;

  useEffect(() => {
    let active = true;

    async function loadQuiz() {
      try {
        const quizzes = await findQuizzesForCourse(courseId);
        if (!active) return;

        const quiz = quizzes.find((item) => item._id === quizId);

        if (!quiz) {
          setLoadError("Quiz not found.");
          return;
        }

        if (window.location.hash === "#questions") {
          setActiveTab("Questions");
        }

        setMultipleAttempts(quiz.multipleAttempts);
        const {
          description,
          quizType,
          assignmentGroup,
          shuffleAnswers,
          timeLimit,
          showAnswers,
          oneAtATime,
          webcamRequired,
          lockQuestions,
        } = quiz;
        setOptions({
          description,
          quizType,
          assignmentGroup,
          shuffleAnswers,
          timeLimit,
          showAnswers,
          oneAtATime,
          webcamRequired,
          lockQuestions,
          accessCode: quiz.accessCode ?? "",
        });
        setPoints(quiz.totalPoints);
        setQuiz(quiz);
      } catch {
        if (active) {
          setLoadError("Unable to load quiz. Please try again.");
        }
      }
    }

    void loadQuiz();

    return () => {
      active = false;
    };
  }, [courseId, quizId]);

  async function saveQuiz(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving || !quiz || !options) return;

    const form = new FormData(event.currentTarget);
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const publish = submitter instanceof HTMLButtonElement && submitter.value === "publish";
    const title = String(form.get("title") ?? "").trim();

    if (!title) {
      setSaveError("Enter a quiz title.");
      return;
    }

    const maxAttempts = multipleAttempts ? Number(form.get("maxAttempts")) : 1;

    if (!Number.isSafeInteger(maxAttempts) || maxAttempts < 1) {
      setSaveError("Enter a positive whole number of attempts.");
      return;
    }

    let dates: QuizDates;

    try {
      dates = {
        availableFrom: readDate(form, "availableFrom", quiz.availableFrom),
        dueDate: readDate(form, "dueDate", quiz.dueDate),
        availableUntil: readDate(form, "availableUntil", quiz.availableUntil),
      };
    } catch {
      setSaveError("Enter a valid local date and time.");
      return;
    }

    if (
      dates.availableFrom &&
      dates.availableUntil &&
      Date.parse(dates.availableFrom) > Date.parse(dates.availableUntil)
    ) {
      setSaveError("Until must be on or after Available from.");
      return;
    }

    setPendingAction(publish ? "publish" : "save");
    setSaveError("");

    try {
      await updateQuizDetails(courseId, quizId, {
        title,
        options,
        dates,
        publish,
        attemptSettings: { multipleAttempts, maxAttempts },
      });
    } catch {
      setSaveError("Unable to save quiz details. Please try again.");
      setPendingAction(null);
      return;
    }

    router.replace(publish ? listPath : `${listPath}/${quizId}`);
  }

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, tab: Tab) {
    let nextTab: Tab;

    switch (event.key) {
      case "ArrowLeft":
      case "ArrowRight":
        nextTab = tab === "Details" ? "Questions" : "Details";
        break;
      case "Home":
        nextTab = "Details";
        break;
      case "End":
        nextTab = "Questions";
        break;
      default:
        return;
    }

    event.preventDefault();
    setActiveTab(nextTab);
    document.getElementById(`quiz-tab-${nextTab}`)?.focus();
  }

  if (loadError) {
    return <p role="alert">{loadError}</p>;
  }

  if (!quiz || !options) {
    return <p>Loading quiz...</p>;
  }

  return (
    <section className="max-w-2xl">
      <h2 className="mb-2 text-2xl font-semibold">Edit Quiz</h2>
      <p className="mb-4 text-sm text-gray-600">Quiz ID: {quizId}</p>

      <div role="tablist" aria-label="Quiz editor" className="mb-5 flex gap-3 border-b">
        {tabs.map((tab) => (
          <button
            key={tab}
            id={`quiz-tab-${tab}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            aria-controls={`quiz-panel-${tab}`}
            tabIndex={activeTab === tab ? 0 : -1}
            disabled={saving}
            onClick={() => setActiveTab(tab)}
            onKeyDown={(event) => handleTabKey(event, tab)}
            className={`border-b-2 px-4 py-2 ${
              activeTab === tab
                ? "border-red-600 font-semibold text-red-600"
                : "border-transparent text-gray-700"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div
        id="quiz-panel-Details"
        role="tabpanel"
        aria-labelledby="quiz-tab-Details"
        hidden={activeTab !== "Details"}
      >
        <form className="max-w-lg" onSubmit={saveQuiz} onChange={() => setSaveError("")}>
          <label htmlFor="quiz-title" className="mb-1 block font-medium">
            Quiz title
          </label>

          <input
            id="quiz-title"
            type="text"
            name="title"
            defaultValue={quiz.title}
            required
            disabled={saving}
            className="w-full rounded border px-3 py-2"
          />

          <p className="mt-3">Total points: {points}</p>
          <QuizOptionsForm
            options={options}
            initialDescription={quiz.description}
            change={setOptions}
          />

          <div className="mt-4 grid gap-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={multipleAttempts}
                disabled={saving}
                onChange={(event) => setMultipleAttempts(event.target.checked)}
              />
              Allow multiple attempts
            </label>

            <label className={multipleAttempts ? "block font-medium" : "hidden"}>
              How many attempts?
              <input
                type="number"
                name="maxAttempts"
                min={1}
                step={1}
                required={multipleAttempts}
                disabled={saving || !multipleAttempts}
                defaultValue={quiz.maxAttempts}
                className="mt-1 block w-full rounded border px-3 py-2"
              />
            </label>
          </div>

          <div className="mt-4 grid gap-3">
            {dateFields.map(({ name, label }) => (
              <label key={name} className="block font-medium">
                {label}
                <input
                  type="datetime-local"
                  name={name}
                  defaultValue={toLocalInput(quiz[name])}
                  disabled={saving}
                  className="mt-1 block w-full rounded border px-3 py-2"
                />
              </label>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => router.replace(listPath)}
              className="rounded border px-4 py-2 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded border px-4 py-2 disabled:opacity-50"
            >
              {pendingAction === "save" ? "Saving..." : "Save"}
            </button>

            <button
              type="submit"
              value="publish"
              disabled={saving}
              className="rounded bg-red-600 px-4 py-2 text-white disabled:opacity-50"
            >
              {pendingAction === "publish" ? "Publishing..." : "Save and Publish"}
            </button>
          </div>

          {saveError && (
            <p role="alert" className="mt-2 text-red-600">
              {saveError}
            </p>
          )}
        </form>
      </div>

      <div
        id="quiz-panel-Questions"
        role="tabpanel"
        aria-labelledby="quiz-tab-Questions"
        hidden={activeTab !== "Questions"}
      >
        <QuestionForm courseId={courseId} quizId={quizId} onPoints={setPoints} />
      </div>
    </section>
  );
}
