"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

export default function HelloRoute() {
  const [hello, setHello] = useState<{ message?: string }>({});
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    client
      .fetchHello()
      .then(setHello)
      .catch((error: unknown) => {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to fetch hello message",
        );
      });
  }, []);

  return (
    <section className="space-y-3">
      <h4>GET /api/lab5/hello (Next.js Route Handler)</h4>

      {errorMessage && (
        <p
          role="alert"
          className="rounded bg-red-100 px-3 py-2 text-red-800"
        >
          {errorMessage}
        </p>
      )}

      <pre className="rounded bg-gray-100 p-4">
        {JSON.stringify(hello, null, 2)}
      </pre>
    </section>
  );
}