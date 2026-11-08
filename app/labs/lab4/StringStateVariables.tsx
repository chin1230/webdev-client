"use client";

import { useState } from "react";

export default function StringStateVariables() {
  const [firstName, setFirstName] = useState("John");

  // With AI：昵称
  const [nickName, setNickName] = useState("JD");


  const [lastName, setLastName] = useState("Qian");

  return (
    <div id="wd-string-state-variables">
      <h2>String State Variables</h2>


      <p>{firstName} {lastName}</p>

      <p>{nickName}</p>

      <label htmlFor="wd-first-name" className="block">First Name</label>
      <input
        id="wd-first-name"
        className="w-full max-w-sm rounded border border-neutral-300 px-3 py-1.5"
        value={firstName}
        onChange={(e) => setFirstName(e.target.value)}
      />

      <label htmlFor="wd-nick-name" className="mt-2 block">Nickname</label>
      <input
        id="wd-nick-name"
        className="w-full max-w-sm rounded border border-neutral-300 px-3 py-1.5"
        value={nickName}
        onChange={(e) => setNickName(e.target.value)}
      />

      <label htmlFor="wd-last-name" className="mt-2 block">Last Name</label>
      <input
        id="wd-last-name"
        className="w-full max-w-sm rounded border border-neutral-300 px-3 py-1.5"
        value={lastName}
        onChange={(e) => setLastName(e.target.value)}
      />

      <hr />
    </div>
  );
}