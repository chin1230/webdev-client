"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  findQuestionsForQuiz,
  createTrueFalseQuestion,
  createMultipleChoiceQuestion,
  createFillInBlankQuestion,
  updateQuestion,
  type QuizQuestion,
} from "../../../../client";
import { RichEditor, RichText } from "../../RichText";

type Props = { courseId: string; quizId: string; onPoints: (points: number) => void };
const field = "block w-full rounded border px-3 py-2";
const button = "rounded border px-3 py-1";
const labels = {
  TRUE_FALSE: "True / False",
  MULTIPLE_CHOICE: "Multiple Choice",
  FILL_IN_BLANK: "Fill in the Blank",
};

function QuestionEditor({
  courseId,
  quizId,
  original,
  onCancel,
  onSaved,
}: {
  courseId: string;
  quizId: string;
  original?: QuizQuestion;
  onCancel: () => void;
  onSaved: (question: QuizQuestion) => void;
}) {
  const [kind, setKind] = useState<QuizQuestion["type"]>(
    original?.type ?? "MULTIPLE_CHOICE",
  );
  const [title, setTitle] = useState(original?.title ?? "");
  const [points, setPoints] = useState(String(original?.points ?? 1));
  const [prompt, setPrompt] = useState(original?.prompt ?? "");
  const [truth, setTruth] = useState(
    original?.type === "TRUE_FALSE" ? original.correctAnswer : true,
  );
  const [choices, setChoices] = useState(() =>
    original?.type === "MULTIPLE_CHOICE"
      ? original.choices.map((c, i) => ({ id: i, text: c.text }))
      : [
          { id: 0, text: "" },
          { id: 1, text: "" },
        ],
  );
  const [correct, setCorrect] = useState(
    original?.type === "MULTIPLE_CHOICE"
      ? original.choices.findIndex((c) => c._id === original.correctAnswer)
      : 0,
  );
  const [blanks, setBlanks] = useState(() =>
    (original?.type === "FILL_IN_BLANK" ? original.acceptedAnswers : [""]).map(
      (text, id) => ({ id, text }),
    ),
  );
  const next = useRef(Math.max(choices.length, blanks.length));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const common = { title: title.trim(), prompt, points: Number(points) };
    if (
      !common.title ||
      !prompt.trim() ||
      !points ||
      !Number.isFinite(common.points) ||
      common.points < 0
    ) {
      setError("Enter a title, question and nonnegative point value.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      let saved: QuizQuestion;
      if (kind === "MULTIPLE_CHOICE") {
        const input = {
          ...common,
          type: kind,
          choices: choices.map((c) => c.text.trim()),
          correctIndex: choices.findIndex((c) => c.id === correct),
        };
        saved = original
          ? await updateQuestion(courseId, quizId, original._id, input)
          : await createMultipleChoiceQuestion(courseId, quizId, input);
      } else if (kind === "TRUE_FALSE") {
        const input = { ...common, type: kind, correctAnswer: truth };
        saved = original
          ? await updateQuestion(courseId, quizId, original._id, input)
          : await createTrueFalseQuestion(courseId, quizId, input);
      } else {
        const input = {
          ...common,
          type: kind,
          acceptedAnswers: blanks.map((b) => b.text.trim()),
        };
        saved = original
          ? await updateQuestion(courseId, quizId, original._id, input)
          : await createFillInBlankQuestion(courseId, quizId, input);
      }
      onSaved(saved);
    } catch {
      setError("Unable to save. Check each answer and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="my-3 rounded border p-4">
      <fieldset disabled={busy} className="space-y-3">
        <legend className="font-semibold">
          {original ? "Edit question" : "New question"}
        </legend>
        <label className="block">
          Type
          <select
            className={field}
            value={kind}
            onChange={(e) => setKind(e.target.value as QuizQuestion["type"])}
          >
            {Object.entries(labels).map(([key, value]) => (
              <option key={key} value={key}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          Title
          <input
            required
            className={field}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label className="block">
          Points
          <input
            required
            type="number"
            min="0"
            step="any"
            className={field}
            value={points}
            onChange={(e) => setPoints(e.target.value)}
          />
        </label>
        <RichEditor
          label="Question"
          initial={original?.prompt ?? ""}
          onChange={setPrompt}
        />
        {kind === "TRUE_FALSE" && (
          <label>
            Correct answer
            <select
              className={field}
              value={String(truth)}
              onChange={(e) => setTruth(e.target.value === "true")}
            >
              <option value="true">True</option>
              <option value="false">False</option>
            </select>
          </label>
        )}
        {kind === "MULTIPLE_CHOICE" && (
          <>
            <p>Choices &middot; select the correct answer</p>
            {choices.map((row, i) => (
              <div key={row.id} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="correctChoice"
                  aria-label={"Mark choice " + (i + 1) + " correct"}
                  checked={row.id === correct}
                  onChange={() => setCorrect(row.id)}
                />
                <textarea
                  required
                  aria-label={"Choice " + (i + 1)}
                  className={field}
                  value={row.text}
                  onChange={(e) =>
                    setChoices(
                      choices.map((c) =>
                        c.id === row.id ? { ...c, text: e.target.value } : c,
                      ),
                    )
                  }
                />
                <button
                  type="button"
                  className={button}
                  disabled={choices.length <= 2}
                  onClick={() => {
                    const remaining = choices.filter((c) => c.id !== row.id);
                    setChoices(remaining);
                    if (correct === row.id) setCorrect(remaining[0].id);
                  }}
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              className={button}
              onClick={() => setChoices([...choices, { id: next.current++, text: "" }])}
            >
              Add choice
            </button>
          </>
        )}
        {kind === "FILL_IN_BLANK" && (
          <>
            <p>Accepted answers</p>
            {blanks.map((row, i) => (
              <div key={row.id} className="flex gap-2">
                <input
                  required
                  aria-label={"Accepted answer " + (i + 1)}
                  className={field}
                  value={row.text}
                  onChange={(e) =>
                    setBlanks(
                      blanks.map((b) =>
                        b.id === row.id ? { ...b, text: e.target.value } : b,
                      ),
                    )
                  }
                />
                <button
                  type="button"
                  className={button}
                  disabled={blanks.length <= 1}
                  onClick={() => setBlanks(blanks.filter((b) => b.id !== row.id))}
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              className={button}
              onClick={() => setBlanks([...blanks, { id: next.current++, text: "" }])}
            >
              Add answer
            </button>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <div className="flex gap-2">
          <button type="button" className={button} onClick={onCancel}>
            Cancel
          </button>
          <button className="rounded bg-red-600 px-3 py-2 text-white">
            {busy ? "Saving..." : original ? "Update Question" : "Save Question"}
          </button>
        </div>
      </fieldset>
    </form>
  );
}

export default function QuestionForm({ courseId, quizId, onPoints }: Props) {
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    findQuestionsForQuiz(courseId, quizId)
      .then((rows) => {
        if (active) setQuestions(rows);
      })
      .catch(() => {
        if (active) setError("Unable to load questions.");
      });
    return () => {
      active = false;
    };
  }, [courseId, quizId]);
  const total = questions?.reduce((sum, q) => sum + q.points, 0);
  useEffect(() => {
    if (total !== undefined) onPoints(total);
  }, [total, onPoints]);
  if (error) return <p role="alert">{error}</p>;
  if (!questions) return <p>Loading questions...</p>;

  function saved(row: QuizQuestion) {
    setQuestions((old) =>
      old?.some((q) => q._id === row._id)
        ? old.map((q) => (q._id === row._id ? row : q))
        : [...(old ?? []), row],
    );
    setEditing(null);
  }
  return (
    <section>
      <p className="mb-4 font-semibold">Total points: {total}</p>
      {questions.map((q) =>
        editing === q._id ? (
          <QuestionEditor
            key={q._id}
            original={q}
            courseId={courseId}
            quizId={quizId}
            onCancel={() => setEditing(null)}
            onSaved={saved}
          />
        ) : (
          <article key={q._id} className="mb-3 rounded border p-3">
            <strong>{q.title}</strong> &middot; {labels[q.type]} &middot; {q.points} pts
            <RichText value={q.prompt} />
            <button
              type="button"
              className={button}
              disabled={editing !== null}
              onClick={() => setEditing(q._id)}
            >
              Edit
            </button>
          </article>
        ),
      )}
      {editing === "new" ? (
        <QuestionEditor
          courseId={courseId}
          quizId={quizId}
          onCancel={() => setEditing(null)}
          onSaved={saved}
        />
      ) : (
        <button
          type="button"
          className={button}
          disabled={editing !== null}
          onClick={() => setEditing("new")}
        >
          + New Question
        </button>
      )}
    </section>
  );
}
