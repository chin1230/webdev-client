"use client";

import { useState } from "react";

export default function BooleanStateVariables() {
  const [done, setDone] = useState(true);

  const [urgent, setUrgent] = useState(false);

  const [saved, setSaved] = useState(false);

  return (
    <div id="wd-boolean-state-variables">
      <h2>Boolean State Variables</h2>

      <p>{done ? "Done" : "Not done"}</p>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          id="wd-boolean-checkbox"
          checked={done}
          onChange={() => setDone(!done)}
        />
        Done
      </label>

      {done && (
        <div className="mt-2 rounded bg-yellow-100 p-2">Yay! Done</div>
      )}

      <label className="mt-2 flex items-center gap-2">
        <input
          type="checkbox"
          id="wd-boolean-saved"
          checked={saved}
          onChange={() => setSaved(!saved)}
        />
        Saved
      </label>

      {saved && <div>Saved</div>}

      <label className="mt-2 flex items-center gap-2">
        <input
          type="checkbox"
          id="wd-boolean-urgent"
          checked={urgent}
          onChange={() => setUrgent(!urgent)}
        />
        Urgent
      </label>

      {urgent && <div>This task is urgent.</div>}

      <hr />
    </div>
  );
}