"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAccountContext, type User } from "../AccountContext";
import * as client from "../client";

type ProfileDraft = User & {
  dob?: string;
};

const fieldClass =
  "mb-2 w-full rounded border border-neutral-300 px-3 py-2";

export default function Profile() {
  const { currentUser, setCurrentUser } = useAccountContext();
  const [profile, setProfile] = useState<ProfileDraft | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const router = useRouter();

  useEffect(() => {
    if (!currentUser) {
      router.push("/account/signin");
      return;
    }

    const frame = requestAnimationFrame(() => {
      setProfile({ ...currentUser });
    });

    return () => cancelAnimationFrame(frame);
  }, [currentUser, router]);

  const editProfile = (updates: Partial<ProfileDraft>) => {
    setProfile((previous) =>
      previous ? { ...previous, ...updates } : previous,
    );

    setErrorMessage("");
    setSuccessMessage("");
  };

  const updateProfile = async () => {
    if (!profile) {
      return;
    }

    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const user = await client.updateUser(profile);

      setCurrentUser(user);
      setProfile({ ...user });
      setSuccessMessage("Profile updated");
    } catch (error: unknown) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setErrorMessage(
          error.response?.data?.message ||
            "Unable to update profile. Check that the server is running.",
        );
      } else {
        setErrorMessage("Unable to update profile");
      }
    } finally {
      setSaving(false);
    }
  };

  const signout = async () => {
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await client.signout();

      setCurrentUser(null);
      router.push("/account/signin");
    } catch (error: unknown) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setErrorMessage(
          error.response?.data?.message ||
            "Unable to sign out. Check that the server is running.",
        );
      } else {
        setErrorMessage("Unable to sign out");
      }
    }
  };

  if (!currentUser || !profile || profile._id !== currentUser._id) {
    return null;
  }

  return (
    <div id="wd-profile-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Profile</h1>

      {errorMessage && (
        <p
          id="wd-profile-error"
          role="alert"
          className="mb-3 rounded bg-red-100 px-3 py-2 text-red-800"
        >
          {errorMessage}
        </p>
      )}

      {successMessage && (
        <p
          id="wd-profile-success"
          role="status"
          className="mb-3 rounded bg-green-100 px-3 py-2 text-green-800"
        >
          {successMessage}
        </p>
      )}

      <input
        id="wd-username"
        aria-label="Username"
        className={`wd-username ${fieldClass}`}
        placeholder="username"
        value={profile.username}
        disabled={saving}
        onChange={(e) => editProfile({ username: e.target.value })}
      />

      <input
        id="wd-password"
        aria-label="Password"
        type="password"
        className={`wd-password ${fieldClass}`}
        placeholder="password"
        value={profile.password}
        disabled={saving}
        onChange={(e) => editProfile({ password: e.target.value })}
      />

      <input
        id="wd-firstname"
        aria-label="First Name"
        className={fieldClass}
        placeholder="First Name"
        value={profile.firstName}
        disabled={saving}
        onChange={(e) => editProfile({ firstName: e.target.value })}
      />

      <input
        id="wd-lastname"
        aria-label="Last Name"
        className={fieldClass}
        placeholder="Last Name"
        value={profile.lastName}
        disabled={saving}
        onChange={(e) => editProfile({ lastName: e.target.value })}
      />

      <input
        id="wd-dob"
        type="date"
        aria-label="Date of birth"
        className={fieldClass}
        value={profile.dob ?? ""}
        disabled={saving}
        onChange={(e) => editProfile({ dob: e.target.value })}
      />

      <input
        id="wd-email"
        type="email"
        aria-label="Email"
        className={fieldClass}
        placeholder="Email"
        value={profile.email}
        disabled={saving}
        onChange={(e) => editProfile({ email: e.target.value })}
      />

      <select
        id="wd-role"
        aria-label="Role"
        className={`${fieldClass} bg-white`}
        value={profile.role}
        disabled={saving}
        onChange={(e) => editProfile({ role: e.target.value })}
      >
        <option value="USER">User</option>
        <option value="ADMIN">Admin</option>
        <option value="FACULTY">Faculty</option>
        <option value="STUDENT">Student</option>
        <option value="TA">Teaching Assistant</option>
      </select>

      <button
        type="button"
        id="wd-update-profile-btn"
        onClick={updateProfile}
        disabled={saving}
        className="mt-2 block w-full rounded bg-green-600 px-3 py-2 text-center text-white disabled:opacity-50"
      >
        {saving ? "Saving..." : "Update"}
      </button>

      <button
        type="button"
        id="wd-signout-btn"
        onClick={signout}
        disabled={saving}
        className="mt-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white disabled:opacity-50"
      >
        Sign out
      </button>
    </div>
  );
}