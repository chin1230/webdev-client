"use client";

import axios from "axios";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

export default function Signin() {
  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });

  const [errorMessage, setErrorMessage] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const { setCurrentUser } = useAccountContext();
  const router = useRouter();

  const signin = async () => {
    setErrorMessage("");
    setSigningIn(true);

    try {
      const user = await client.signin(credentials);

      if (!user) {
        setErrorMessage("Invalid username or password");
        return;
      }

      setCurrentUser(user);
      router.push("/dashboard");
    } catch (error: unknown) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setErrorMessage(
          error.response?.data?.message ||
            "Sign in failed. Check that the server is running.",
        );
      } else {
        setErrorMessage("Sign in failed");
      }
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div id="wd-signin-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Sign in</h1>

      {errorMessage && (
        <p
          id="wd-signin-error"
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
        className="wd-username mb-2 w-full rounded border border-neutral-300 px-3 py-2"
        value={credentials.username}
        disabled={signingIn}
        onChange={(e) =>
          setCredentials({
            ...credentials,
            username: e.target.value,
          })
        }
      />

      <input
        id="wd-password"
        aria-label="Password"
        placeholder="password"
        type="password"
        autoComplete="current-password"
        className="wd-password mb-2 w-full rounded border border-neutral-300 px-3 py-2"
        value={credentials.password}
        disabled={signingIn}
        onChange={(e) =>
          setCredentials({
            ...credentials,
            password: e.target.value,
          })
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
        disabled={signingIn}
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white disabled:opacity-50"
      >
        {signingIn ? "Signing in..." : "Sign in"}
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