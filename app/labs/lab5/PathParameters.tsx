"use client";

import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

export default function PathParameters() {
  const [a, setA] = useState("34");
  const [b, setB] = useState("23");

  const buttonClass = "rounded bg-blue-600 px-3 py-2 text-white";
  const inputClass = "w-24 rounded border px-2 py-1";

  return (
    <section className="space-y-3">
      <h3>Path Parameters</h3>

      <div className="flex gap-4">
        <label>
          A{" "}
          <input
            type="number"
            className={inputClass}
            value={a}
            onChange={(e) => setA(e.target.value)}
          />
        </label>

        <label>
          B{" "}
          <input
            type="number"
            className={inputClass}
            value={b}
            onChange={(e) => setB(e.target.value)}
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        <a
          id="wd-path-parameter-add"
          className={buttonClass}
          href={`${HTTP_SERVER}/lab5/add/${a}/${b}`}
        >
          Add {a} + {b}
        </a>

        <a
          id="wd-path-parameter-subtract"
          className={buttonClass}
          href={`${HTTP_SERVER}/lab5/subtract/${a}/${b}`}
        >
          Subtract {a} - {b}
        </a>

        <a
          id="wd-path-parameter-multiply"
          className={buttonClass}
          href={`${HTTP_SERVER}/lab5/multiply/${a}/${b}`}
        >
          Multiply {a} × {b}
        </a>

        <a
          id="wd-path-parameter-divide"
          className={buttonClass}
          href={`${HTTP_SERVER}/lab5/divide/${a}/${b}`}
        >
          Divide {a} ÷ {b}
        </a>
      </div>
    </section>
  );
}