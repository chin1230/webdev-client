"use client";

import { useParams } from "next/navigation";

export default function PathCalculator() {
  const params = useParams();

  const aRaw = params.a as string;
  const bRaw = params.b as string;
  const cRaw = typeof params.c === "string" ? params.c : undefined;

  const a = parseFloat(aRaw);
  const b = parseFloat(bRaw);
  const c = cRaw === undefined ? 0 : parseFloat(cRaw);
  const sum = a + b + c;

  return (
    <div id="wd-path-calculator">
      <h1>Calculator – Path Parameters</h1>
      <p>Raw path segments (already decoded by Next.js):</p>

      <p>a = <code>{aRaw}</code></p>
      <p>b = <code>{bRaw}</code></p>
      {cRaw !== undefined && <p>c = <code>{cRaw}</code></p>}

      <h2 className="text-green-700">Sum = {sum}</h2>
    </div>
  );
}