"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function UrlEncoding() {
  const [a, setA] = useState("5");
  const [b, setB] = useState("10");
  const [c, setC] = useState("2");

  const router = useRouter();
  const baseUrl = "/labs/lab4/url-encoding";

  const query = new URLSearchParams();
  query.set("a", a);
  query.set("b", b);
  query.set("c", c);
  const queryUrl = `${baseUrl}/query-params?${query.toString()}`;

  const safeA = encodeURIComponent(a || "0");
  const safeB = encodeURIComponent(b || "0");
  const safeC = encodeURIComponent(c || "0");
  const pathUrl = `${baseUrl}/path-params/${safeA}/${safeB}/${safeC}`;

  return (
    <div id="wd-url-encoding" className="max-w-xl">
      <h2>Addition Calculator</h2>
      <p>Enter three numbers and navigate using either buttons or links:</p>

      <label htmlFor="wd-url-a">A</label>
      <input
        type="number"
        id="wd-url-a"
        value={a}
        onChange={(e) => setA(e.target.value)}
        className="mb-2 block w-full rounded border border-neutral-300 px-3 py-1.5"
      />

      <label htmlFor="wd-url-b">B</label>
      <input
        type="number"
        id="wd-url-b"
        value={b}
        onChange={(e) => setB(e.target.value)}
        className="mb-2 block w-full rounded border border-neutral-300 px-3 py-1.5"
      />

      <label htmlFor="wd-url-c">C</label>
      <input
        type="number"
        id="wd-url-c"
        value={c}
        onChange={(e) => setC(e.target.value)}
        className="mb-3 block w-full rounded border border-neutral-300 px-3 py-1.5"
      />

      <h4>Programmatic navigation (using router.push):</h4>

      <button
        type="button"
        id="wd-url-query-programmatic"
        onClick={() => router.push(queryUrl)}
        className="mb-2 w-full rounded bg-green-600 px-3 py-1.5 text-sm font-medium text-white"
      >
        {a} + {b} + {c} → Query Params (programmatic)
      </button>

      <button
        type="button"
        id="wd-url-path-programmatic"
        onClick={() => router.push(pathUrl)}
        className="mb-3 w-full rounded bg-green-600 px-3 py-1.5 text-sm font-medium text-white"
      >
        {a} + {b} + {c} → Path Params (programmatic)
      </button>

      <h4>Declarative navigation (using Link):</h4>

      <Link
        id="wd-url-query-link"
        href={queryUrl}
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-1.5 text-center text-sm font-medium text-white no-underline"
      >
        {a} + {b} + {c} → Query Params (Link)
      </Link>

      <Link
        id="wd-url-path-link"
        href={pathUrl}
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-1.5 text-center text-sm font-medium text-white no-underline"
      >
        {a} + {b} + {c} → Path Params (Link)
      </Link>

      <hr />
    </div>
  );
}