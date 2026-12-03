"use client";

import { useEffect, useState } from "react";
import { useAccountContext, type User } from "../AccountContext";
import * as client from "../client";
import PeopleTable from "../../courses/[cid]/people/Table";

export default function UsersPage() {
  const { currentUser } = useAccountContext();

  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [revision, setRevision] = useState(0);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [users, setUsers] = useState<User[] | null>(null);
  const [error, setError] = useState("");

  function changeFilter(nextRole: string, nextName: string) {
    setRole(nextRole);
    setName(nextName);
    setUsers(null);
    setError("");
  }

  async function createUser() {
    if (currentUser?.role !== "ADMIN" || users === null || creating) return;

    setCreating(true);
    setCreateError("");

    try {
      const saved = await client.createUser({
        firstName: "New",
        lastName: `User ${users.length + 1}`,
        username: `newuser${Date.now()}`,
        password:
          process.env.NODE_ENV === "development"
            ? "password123"
            : crypto.randomUUID(),
        section: "S101",
        role: "STUDENT",
      });

      if (role || name) {
        changeFilter("", "");
      } else {
        setUsers((rows) => [...(rows ?? []), saved]);
      }
    } catch {
      setCreateError("Could not create user. Please try again.");
    } finally {
      setCreating(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function loadUsers() {
      try {
        let rows: User[];

        if (role) {
          rows = await client.findUsersByRole(role);
        } else if (name.trim()) {
          rows = await client.findUsersByPartialName(name.trim());
        } else {
          rows = await client.findAllUsers();
        }

        if (active) setUsers(rows);
      } catch {
        if (active) setError("Could not load users.");
      }
    }

    void loadUsers();

    return () => {
      active = false;
    };
  }, [role, name, revision]);

  return (
    <div id="wd-account-users">
      <h3>Users</h3>

      <div className="mb-3 flex flex-wrap gap-2">
        {currentUser?.role === "ADMIN" && (
          <button
            id="wd-add-user"
            type="button"
            className="rounded bg-red-700 px-3 py-2 text-white disabled:opacity-50"
            disabled={creating || users === null}
            onClick={createUser}
          >
            {creating ? "Creating..." : "+ Users"}
          </button>
        )}

        <input
          disabled={creating}
          aria-label="Search users by name"
          className="rounded border p-2"
          placeholder="Search by name"
          value={name}
          onChange={(event) => changeFilter("", event.target.value)}
        />

        <select
          disabled={creating}
          aria-label="Filter users by role"
          className="w-1/4 rounded border p-2"
          value={role}
          onChange={(event) => changeFilter(event.target.value, "")}
        >
          <option value="">All Roles</option>
          <option value="STUDENT">Students</option>
          <option value="TA">Assistants</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Administrators</option>
        </select>
      </div>

      {createError && <p role="alert">{createError}</p>}

      {error ? (
        <p role="alert">{error}</p>
      ) : users === null ? (
        <p>Loading users...</p>
      ) : users.length === 0 ? (
        <p>No users found.</p>
      ) : (
        <PeopleTable
          users={users}
          fetchUsers={() => {
            setUsers(null);
            setRevision((value) => value + 1);
          }}
        />
      )}
    </div>
  );
}