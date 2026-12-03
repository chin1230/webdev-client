"use client";

import { useState } from "react";
import { readStatus } from "./client";

export default function Connection() {
  const [message, setMessage] = useState(
    "Click to read the connection status.",
  );
  const [loading, setLoading] = useState(false);

  async function checkConnection() {
    setLoading(true);

    try {
      const { connected, database } = await readStatus();

      setMessage(
        connected
          ? `Connected to ${database}`
          : "MongoDB is disconnected.",
      );
    } catch {
      setMessage("Could not read the connection status from the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="wd-lab6-connection" className="my-4">
      <h2 className="text-xl font-semibold">MongoDB connection</h2>

      <button
        type="button"
        disabled={loading}
        onClick={checkConnection}
        className="my-2 rounded border px-3 py-1"
      >
        {loading ? "Checking..." : "Read connection status"}
      </button>

      <p role="status">{message}</p>
    </section>
  );
}