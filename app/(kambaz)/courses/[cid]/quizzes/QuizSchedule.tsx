"use client";

import { useEffect, useState } from "react";
import type { Quiz, QuizAvailabilityDates } from "../../client";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function useQuizAvailability(quiz: QuizAvailabilityDates | null) {
  const [now, setNow] = useState(() => Date.now());

  const published = quiz?.published === true;
  const start = quiz?.availableFrom ? Date.parse(quiz.availableFrom) : -Infinity;
  const end = quiz?.availableUntil ? Date.parse(quiz.availableUntil) : Infinity;

  useEffect(() => {
    if (!published) return;

    const nextChange = now < start ? start : end;
    if (!Number.isFinite(nextChange) || nextChange <= now) return;

    const delay = Math.max(0, nextChange - Date.now());
    const timer = window.setTimeout(
      () => setNow(Date.now()),
      Math.min(delay, 2_147_483_647),
    );

    return () => window.clearTimeout(timer);
  }, [published, start, end, now]);

  if (!published) return null;
  if (now < start) return "Not open yet";
  if (now >= end) return "Closed";
  return "Available";
}

function QuizDate({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;

  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;

  return (
    <span>
      <strong className="font-medium">{label}</strong>{" "}
      <time dateTime={value}>{dateFormatter.format(date)}</time>
    </span>
  );
}

export default function QuizSchedule({ quiz }: { quiz: Quiz }) {
  const availability = useQuizAvailability(quiz);
  const upcoming = availability === "Not open yet";

  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
      {availability && !upcoming && (
        <strong className="font-medium">{availability}</strong>
      )}

      <QuizDate
        label={upcoming ? "Not available until" : "Available from"}
        value={quiz.availableFrom}
      />
      <QuizDate label="Due" value={quiz.dueDate} />
      <QuizDate label="Until" value={quiz.availableUntil} />
    </div>
  );
}