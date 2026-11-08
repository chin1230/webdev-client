"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccountContext } from "../AccountContext";

const fieldClass = "mb-2 w-full rounded border border-neutral-300 px-3 py-2";

export default function Signup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [verifyPassword, setVerifyPassword] = useState("");
  const { setCurrentUser } = useAccountContext();
  const router = useRouter();

  const passwordsMismatch =
    verifyPassword !== "" && verifyPassword !== password;

  function signup() {
    const name = username.trim();
    if (!name || !password || passwordsMismatch) return;

    setCurrentUser({
      _id: crypto.randomUUID(),
      username: name,
      password,
      firstName: "",
      lastName: "",
      email: "",
      role: "STUDENT",
      loginId: "",
      section: "",
      lastActivity: "",
      totalActivity: "",
    });

    router.push("/account/profile");
  }

  return (
    <div id="wd-signup-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Sign up</h1>

      <input
        id="wd-username"
        placeholder="username"
        autoComplete="username"
        className={`wd-username ${fieldClass}`}
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />

      <input
        id="wd-password"
        type="password"
        placeholder="password"
        autoComplete="new-password"
        className={`wd-password ${fieldClass}`}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <input
        id="wd-password-verify"
        type="password"
        placeholder="verify password (optional)"
        autoComplete="new-password"
        className={`wd-password-verify ${fieldClass}`}
        value={verifyPassword}
        onChange={(e) => setVerifyPassword(e.target.value)}
      />

      {passwordsMismatch && (
        <p className="mb-2 text-sm text-red-600">Passwords do not match.</p>
      )}

      <button
        type="button"
        id="wd-signup-btn"
        onClick={signup}
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white"
      >
        Sign up
      </button>

      <Link
        href="/account/signin"
        id="wd-signin-link"
        className="text-blue-600 hover:underline"
      >
        Sign in
      </Link>
    </div>
  );
}