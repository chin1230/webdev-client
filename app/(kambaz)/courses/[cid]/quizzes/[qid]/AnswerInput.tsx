import type { QuizAnswers, StudentQuizQuestion } from "../../../client";

type AnswerInputProps = {
  question: StudentQuizQuestion;
  answer: QuizAnswers[string] | undefined;
  onChange: (value: QuizAnswers[string]) => void;
};

export default function AnswerInput({ question, answer, onChange }: AnswerInputProps) {
  if (question.type === "FILL_IN_BLANK") {
    return (
      <label className="block">
        Your answer
        <input
          type="text"
          name={question._id}
          value={typeof answer === "string" ? answer : ""}
          onChange={(event) => onChange(event.currentTarget.value)}
          className="mt-1 block w-full rounded border px-3 py-2"
        />
      </label>
    );
  }

  const options =
    question.type === "MULTIPLE_CHOICE"
      ? question.choices.map((choice) => ({
          value: choice._id,
          label: choice.text,
        }))
      : [
          { value: true, label: "True" },
          { value: false, label: "False" },
        ];

  return (
    <>
      {options.map(({ value, label }) => (
        <label key={String(value)} className="mb-1 flex items-start gap-2">
          <input
            type="radio"
            name={question._id}
            checked={answer === value}
            onChange={() => onChange(value)}
          />
          <span className="whitespace-pre-wrap">{label}</span>
        </label>
      ))}
    </>
  );
}
