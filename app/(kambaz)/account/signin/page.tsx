"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as db from "../../database";
import { useAccountContext } from "../AccountContext";

export default function Signin() {
  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });

  const { setCurrentUser } = useAccountContext();
  const router = useRouter();

  function signin() {
    const user = db.users.find(
      (u) =>
        u.username === credentials.username &&
        u.password === credentials.password
    );

    if (!user) return;

    setCurrentUser(user);
    router.push("/dashboard");
  }

  return (
    <div id="wd-signin-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Sign in</h1>

      <input
        id="wd-username"
        placeholder="username"
        autoComplete="username"
        className="wd-username mb-2 w-full rounded border border-neutral-300 px-3 py-2"
        value={credentials.username}
        onChange={(e) =>
          setCredentials({ ...credentials, username: e.target.value })
        }
      />

      <input
        id="wd-password"
        placeholder="password"
        type="password"
        autoComplete="current-password"
        className="wd-password mb-2 w-full rounded border border-neutral-300 px-3 py-2"
        value={credentials.password}
        onChange={(e) =>
          setCredentials({ ...credentials, password: e.target.value })
        }
      />

      <label htmlFor="wd-ai-signin-note" className="mb-1 block">
        Sample note
      </label>
      <input
        id="wd-ai-signin-note"
        placeholder="sample note"
        className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
      />

      <button
        type="button"
        id="wd-signin-btn"
        onClick={signin}
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white"
      >
        Sign in
      </button>

      <Link
        href="/account/signup"
        id="wd-signup-link"
        className="text-blue-600 hover:underline"
      >
        Sign up
      </Link>
    </div>
  );
}