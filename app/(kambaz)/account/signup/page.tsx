"use client";

import axios from "axios";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

const fieldClass = "mb-2 w-full rounded border border-neutral-300 px-3 py-2";

export default function Signup() {
  const [role, setRole] = useState("STUDENT");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [verifyPassword, setVerifyPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [signingUp, setSigningUp] = useState(false);

  const { setCurrentUser } = useAccountContext();
  const router = useRouter();

  const passwordsMismatch = verifyPassword !== "" && verifyPassword !== password;

  const signup = async () => {
    setErrorMessage("");

    const name = username.trim();

    if (!name || !password) {
      setErrorMessage("Username and password are required");
      return;
    }

    if (passwordsMismatch) {
      return;
    }

    setSigningUp(true);

    try {
      const current = await client.signup({
        username: name,
        role,
        password,
      });

      setCurrentUser(current);
      router.push("/account/profile");
    } catch (error: unknown) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setErrorMessage(
          error.response?.data?.message ||
            "Sign up failed. Check that the server is running.",
        );
      } else {
        setErrorMessage("Sign up failed");
      }
    } finally {
      setSigningUp(false);
    }
  };

  return (
    <div id="wd-signup-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Sign up</h1>

      {errorMessage && (
        <p
          id="wd-signup-error"
          role="alert"
          className="mb-3 rounded bg-red-100 px-3 py-2 text-red-800"
        >
          {errorMessage}
        </p>
      )}

      <input
        id="wd-username"
        aria-label="Username"
        placeholder="username"
        autoComplete="username"
        className={`wd-username ${fieldClass}`}
        value={username}
        disabled={signingUp}
        onChange={(e) => setUsername(e.target.value)}
      />

      <input
        id="wd-password"
        aria-label="Password"
        type="password"
        placeholder="password"
        autoComplete="new-password"
        className={`wd-password ${fieldClass}`}
        value={password}
        disabled={signingUp}
        onChange={(e) => setPassword(e.target.value)}
      />

      <input
        id="wd-password-verify"
        aria-label="Verify password"
        type="password"
        placeholder="verify password (optional)"
        autoComplete="new-password"
        className={`wd-password-verify ${fieldClass}`}
        value={verifyPassword}
        disabled={signingUp}
        onChange={(e) => setVerifyPassword(e.target.value)}
      />

      <label className="block">
        Role
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className={fieldClass}
        >
          <option value="STUDENT">Student</option>
          <option value="FACULTY">Faculty</option>
        </select>
      </label>

      {passwordsMismatch && (
        <p className="mb-2 text-sm text-red-600">Passwords do not match.</p>
      )}

      <button
        type="button"
        id="wd-signup-btn"
        onClick={signup}
        disabled={signingUp || passwordsMismatch}
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white disabled:opacity-50"
      >
        {signingUp ? "Signing up..." : "Sign up"}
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
