"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAccountContext, type User } from "../AccountContext";

type ProfileDraft = User & {
  dob?: string;
};

const fieldClass =
  "mb-2 w-full rounded border border-neutral-300 px-3 py-2";

export default function Profile() {
  const { currentUser, setCurrentUser } = useAccountContext();
  const [profile, setProfile] = useState<ProfileDraft | null>(null);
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

  function signout() {
    setCurrentUser(null);
    router.push("/account/signin");
  }

  if (!currentUser || !profile || profile._id !== currentUser._id) {
    return null;
  }

  return (
    <div id="wd-profile-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Profile</h1>

      <input
        id="wd-username"
        className={`wd-username ${fieldClass}`}
        placeholder="username"
        value={profile.username}
        onChange={(e) => setProfile({ ...profile, username: e.target.value })}
      />

      <input
        id="wd-password"
        type="password"
        className={`wd-password ${fieldClass}`}
        placeholder="password"
        value={profile.password}
        onChange={(e) => setProfile({ ...profile, password: e.target.value })}
      />

      <input
        id="wd-firstname"
        className={fieldClass}
        placeholder="First Name"
        value={profile.firstName}
        onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
      />

      <input
        id="wd-lastname"
        className={fieldClass}
        placeholder="Last Name"
        value={profile.lastName}
        onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
      />

      <input
        id="wd-dob"
        type="date"
        aria-label="Date of birth"
        className={fieldClass}
        value={profile.dob ?? ""}
        onChange={(e) => setProfile({ ...profile, dob: e.target.value })}
      />

      <input
        id="wd-email"
        type="email"
        className={fieldClass}
        placeholder="Email"
        value={profile.email}
        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
      />

      <select
        id="wd-role"
        aria-label="Role"
        className={`${fieldClass} bg-white`}
        value={profile.role}
        onChange={(e) => setProfile({ ...profile, role: e.target.value })}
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
        onClick={() => setCurrentUser({ ...profile })}
        className="mt-2 block w-full rounded bg-green-600 px-3 py-2 text-center text-white"
      >
        Update
      </button>

      <button
        type="button"
        id="wd-signout-btn"
        onClick={signout}
        className="mt-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white"
      >
        Sign out
      </button>
    </div>
  );
}