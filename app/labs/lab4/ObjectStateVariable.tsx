"use client";

import { useState } from "react";

export default function ObjectStateVariable() {
  const [person, setPerson] = useState({
    name: "Peter",
    age: 24,
    city: "Boston",
  });

  return (
    <div id="wd-object-state-variables">
      <h2>Object State Variables</h2>
      <pre>{JSON.stringify(person, null, 2)}</pre>

      <input
        className="mb-2 block w-full max-w-sm rounded border border-neutral-300 px-3 py-1.5"
        value={person.name}
        onChange={(e) => setPerson({ ...person, name: e.target.value })}
        id="wd-person-name"
      />

      <input
        type="number"
        className="block w-full max-w-sm rounded border border-neutral-300 px-3 py-1.5"
        value={person.age}
        onChange={(e) =>
          setPerson({ ...person, age: parseInt(e.target.value, 10) || 0 })
        }
        id="wd-person-age"
      />

      <div className="mt-2">
        <label htmlFor="wd-person-own-city">City</label>
        <input
          id="wd-person-own-city"
          className="block w-full max-w-sm rounded border border-neutral-300 px-3 py-1.5"
          value={person.city}
          onChange={(e) => setPerson({ ...person, city: e.target.value })}
        />
      </div>

      <div className="mt-2">
        <label htmlFor="wd-person-city">Sample City</label>
        <input
          id="wd-person-city"
          className="block w-full max-w-sm rounded border border-neutral-300 px-3 py-1.5"
          value={person.city}
          onChange={(e) => setPerson({ ...person, city: e.target.value })}
        />
      </div>

      <hr />
    </div>
  );
}