"use client";

import {
  answerPolicies,
  assignmentGroups,
  quizTypes,
  type QuizOptions,
} from "../../../../client";
import { RichEditor } from "../../RichText";

export default function QuizOptionsForm({
  options,
  initialDescription,
  change,
}: {
  options: QuizOptions;
  initialDescription: string;
  change: (next: QuizOptions) => void;
}) {
  const selects = [
    { key: "quizType", label: "Quiz type", values: quizTypes },
    { key: "assignmentGroup", label: "Assignment group", values: assignmentGroups },
    { key: "showAnswers", label: "Show correct answers", values: answerPolicies },
  ] as const;
  const checks = [
    ["shuffleAnswers", "Shuffle answers"],
    ["oneAtATime", "One question at a time"],
    ["lockQuestions", "Lock questions after answering"],
    ["webcamRequired", "Webcam required"],
  ] as const;
  return (
    <div className="my-4 space-y-3">
      <RichEditor
        label="Description"
        initial={initialDescription}
        onChange={(description) => change({ ...options, description })}
      />
      {selects.map(({ key, label, values }) => (
        <label className="block" key={key}>
          {label}
          <select
            className="ml-2 rounded border p-1"
            value={options[key]}
            onChange={(e) => change({ ...options, [key]: e.target.value })}
          >
            {values.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      ))}
      <label className="block">
        Time limit (minutes, blank for unlimited)
        <input
          className="ml-2 w-20 rounded border p-1"
          type="number"
          min={1}
          max={10080}
          value={options.timeLimit ?? ""}
          onChange={(e) =>
            change({
              ...options,
              timeLimit: e.target.value ? Number(e.target.value) : null,
            })
          }
        />
      </label>
      <label className="block">
        Access code
        <input
          className="ml-2 rounded border p-1"
          value={options.accessCode}
          onChange={(e) => change({ ...options, accessCode: e.target.value })}
        />
      </label>
      {checks.map(([key, label]) => (
        <label key={key} className="block">
          <input
            type="checkbox"
            className="mr-2"
            checked={options[key]}
            disabled={key === "oneAtATime" && options.lockQuestions}
            onChange={(e) =>
              change({
                ...options,
                [key]: e.target.checked,
                oneAtATime:
                  key === "oneAtATime"
                    ? e.target.checked
                    : options.oneAtATime || (key === "lockQuestions" && e.target.checked),
              })
            }
          />
          {label}
        </label>
      ))}
    </div>
  );
}
