"use client";

import { useParams } from "next/navigation";

export default function AddPathParameters() {
  const { a, b } = useParams<{ a: string; b: string }>();

  return (
    <div id="wd-add-path-parameters">
      <h4>Add Path Parameters</h4>
      {a} + {b} = {parseInt(a, 10) + parseInt(b, 10)}
    </div>
  );
}