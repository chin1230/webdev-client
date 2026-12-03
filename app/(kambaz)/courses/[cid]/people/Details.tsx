"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FaCheck, FaPen } from "react-icons/fa";
import { useAccountContext, type User } from "../../../account/AccountContext";
import { deleteUser, findUserById, updateUser } from "../../../account/client";

export default function PeopleDetails({
  uid,
  allowDelete,
  onClose,
}: {
  uid: string;
  allowDelete: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { currentUser, setCurrentUser } = useAccountContext();

  const [user, setUser] = useState<User | null>(null);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const canManage = allowDelete && currentUser?.role === "ADMIN";
  const fullName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(" ")
    : "";

  useEffect(() => {
    let active = true;

    findUserById(uid)
      .then((row) => {
        if (active) setUser(row);
      })
      .catch(() => {
        if (active) setError("Could not load user details.");
      });

    return () => {
      active = false;
    };
  }, [uid]);

  async function saveUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !canManage || busy) return;

    const form = new FormData(event.currentTarget);
    const changes: Pick<User, "_id"> & Partial<User> = { _id: uid };
    const name = String(form.get("name") ?? "").trim();

    if (name !== fullName) {
      const [firstName, ...rest] = name.split(/\s+/);
      changes.firstName = firstName;
      changes.lastName = rest.join(" ");
    }

    for (const field of ["email", "role", "section"] as const) {
      const value = form.get(field);

      if (typeof value === "string" && value.trim() !== user[field]) {
        changes[field] = value.trim();
      }
    }

    setBusy(true);
    setError("");

    try {
      const saved = await updateUser(changes);
      setUser(saved);

      if (currentUser?._id === uid) {
        setCurrentUser(saved);

        if (saved.role !== "ADMIN") {
          router.replace("/account/profile");
        }
      }

      onClose();
    } catch {
      setError("Could not save changes.");
    } finally {
      setBusy(false);
    }
  }

  async function removeUser() {
    if (!canManage || busy) return;

    setBusy(true);
    setError("");

    try {
      await deleteUser(uid);

      if (currentUser?._id === uid) {
        setCurrentUser(null);
        router.replace("/account/signin");
      }

      onClose();
    } catch {
      setError("Could not delete this user.");
    } finally {
      setBusy(false);
    }
  }

  const inputClass = "block w-full rounded border p-2";

  return (
    <aside
      aria-label="User details"
      className="wd-people-details fixed inset-y-0 right-0 z-50 w-full max-w-sm overflow-y-auto bg-white p-5 shadow-xl"
    >
      <button
        type="button"
        aria-label="Close user details"
        className="wd-close-details float-right px-2 text-2xl"
        disabled={busy}
        onClick={onClose}
      >
        ×
      </button>

      <h3 className="mb-4 font-semibold">User Details</h3>

      {!user && !error && <p>Loading user details...</p>}

      {user && (
        editing && canManage ? (
          <form id="wd-edit-user-form" onSubmit={saveUser}>
            <fieldset disabled={busy} className="space-y-3">
              <label className="block">
                Name
                <input
                  className={inputClass}
                  name="name"
                  defaultValue={fullName}
                  autoFocus
                />
              </label>

              <label className="block">
                Email
                <input
                  className={inputClass}
                  type="email"
                  name="email"
                  defaultValue={user.email}
                />
              </label>

              <label className="block">
                Role
                <select
                  className={inputClass}
                  name="role"
                  defaultValue={user.role}
                >
                  {user.role === "USER" && <option value="USER">User</option>}
                  <option value="STUDENT">Student</option>
                  <option value="TA">Teaching Assistant</option>
                  <option value="FACULTY">Faculty</option>
                  <option value="ADMIN">Administrator</option>
                </select>
              </label>

              <label className="block">
                Section
                <input
                  className={inputClass}
                  name="section"
                  defaultValue={user.section}
                />
              </label>

              <button
                type="submit"
                className="wd-save rounded bg-green-700 px-3 py-1 text-white"
              >
                <FaCheck className="me-1 inline" />
                {busy ? "Saving..." : "Save"}
              </button>
            </fieldset>
          </form>
        ) : (
          <div className="space-y-2">
            <h4 className="wd-name text-lg font-semibold text-red-700">
              {canManage ? (
                <button
                  type="button"
                  className="wd-edit"
                  disabled={busy}
                  onClick={() => {
                    setError("");
                    setEditing(true);
                  }}
                >
                  {fullName || user.username}
                  <FaPen className="ms-1 inline" />
                </button>
              ) : (
                fullName || user.username
              )}
            </h4>

            <p>Email: <span className="wd-email">{user.email}</span></p>
            <p>Role: <span className="wd-roles">{user.role}</span></p>
            <p>Login ID: <span className="wd-login-id">{user.loginId}</span></p>
            <p>Section: <span className="wd-section">{user.section}</span></p>
            <p>
              Total Activity:{" "}
              <span className="wd-total-activity">{user.totalActivity}</span>
            </p>
          </div>
        )
      )}

      {error && (
        <p role="alert" className="mt-2 text-red-700">
          {error}
        </p>
      )}

      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          className="wd-cancel rounded border px-3 py-1"
          disabled={busy}
          onClick={onClose}
        >
          Cancel
        </button>

        {user && canManage && !editing && (
          <button
            type="button"
            className="wd-delete rounded bg-red-600 px-3 py-1 text-white"
            disabled={busy}
            onClick={removeUser}
          >
            {busy ? "Deleting..." : "Delete"}
          </button>
        )}
      </div>
    </aside>
  );
}