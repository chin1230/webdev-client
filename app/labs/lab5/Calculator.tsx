"use client";

import { useState } from "react";

type Operation = "add" | "subtract" | "multiply" | "divide";

const symbols: Record<Operation, string> = {
  add: "+",
  subtract: "-",
  multiply: "×",
  divide: "÷",
};

export default function CalculatorNextWebApiClient() {
  const [a, setA] = useState("10");
  const [b, setB] = useState("5");
  const [operation, setOperation] = useState<Operation>("add");
  const [result, setResult] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const inputClass = "rounded border px-3 py-2";

  const calculate = async (selectedOperation: Operation = operation) => {
    setLoading(true);
    setErrorMessage("");
    setResult("");

    try {
      const params = new URLSearchParams({
        a,
        b,
        operation: selectedOperation,
      });

      const response = await fetch(`/api/lab5/calculator?${params}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      setResult(
        `${data.a} ${symbols[selectedOperation]} ${data.b} = ${data.result}`,
      );
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : "Calculation failed",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-3">
      <h3>Calculator (Next.js Web API)</h3>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2">
          A:
          <input
            type="number"
            step="any"
            className={`${inputClass} w-28`}
            value={a}
            disabled={loading}
            onChange={(e) => {
              setA(e.target.value);
              setResult("");
            }}
          />
        </label>

        <label className="flex items-center gap-2">
          B:
          <input
            type="number"
            step="any"
            className={`${inputClass} w-28`}
            value={b}
            disabled={loading}
            onChange={(e) => {
              setB(e.target.value);
              setResult("");
            }}
          />
        </label>

        <label className="flex items-center gap-2">
          Operation:
          <select
            className={inputClass}
            value={operation}
            disabled={loading}
            onChange={(e) => {
              const nextOperation = e.target.value as Operation;
              setOperation(nextOperation);
              void calculate(nextOperation);
            }}
          >
            <option value="add">+</option>
            <option value="subtract">-</option>
            <option value="multiply">×</option>
            <option value="divide">÷</option>
          </select>
        </label>

        <button
          type="button"
          className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
          disabled={loading}
          onClick={() => calculate()}
        >
          {loading ? "Calculating..." : "Calculate"}
        </button>
      </div>

      <label className="flex items-center gap-2">
        Result:
        <input
          className={`${inputClass} bg-gray-100`}
          value={result}
          readOnly
        />
      </label>

      {errorMessage && (
        <p
          role="alert"
          className="rounded bg-red-100 px-3 py-2 text-red-800"
        >
          {errorMessage}
        </p>
      )}
    </section>
  );
}