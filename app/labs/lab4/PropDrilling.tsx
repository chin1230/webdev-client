"use client";

import { useState } from "react";

type CounterProps = {
  count: number;
  setCount: (n: number) => void;
};

function Grandchild({ count, setCount }: CounterProps) {
  return (
    <div
      id="wd-prop-drill-grandchild"
      className="rounded border border-neutral-200 p-3"
    >
      <h4>Grandchild</h4>
      <p>Count: {count}</p>

      <button
        type="button"
        onClick={() => setCount(count + 1)}
        className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
      >
        Increment in grandchild
      </button>
    </div>
  );
}

function Child({ count, setCount }: CounterProps) {
  return (
    <div
      id="wd-prop-drill-child"
      className="mb-2 rounded border border-neutral-200 p-3"
    >
      <h4>Child</h4>
      <p>This component never uses count itself. It only forwards props.</p>
      <MyMiddle count={count} setCount={setCount} />
    </div>
  );
}

export default function PropDrilling() {
  const [count, setCount] = useState(0);

  return (
    <div id="wd-prop-drilling">
      <h2>Prop Drilling</h2>
      <p>Parent count: {count}</p>
      <Child count={count} setCount={setCount} />
      <hr />
    </div>
  );
}

function MyMiddle({ count, setCount }: CounterProps) {
  return (
    <div className="rounded border border-neutral-200 p-3">
      <h4>My Middle</h4>
      <Middle count={count} setCount={setCount} />
    </div>
  );
}

function Middle({ count, setCount }: CounterProps) {
  return (
    <div className="rounded border border-neutral-200 p-3">
      <h4>Middle</h4>
      <Grandchild count={count} setCount={setCount} />
    </div>
  );
}