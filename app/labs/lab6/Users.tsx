"use client";

import Link from "next/link";
import { useAccountContext } from "../../(kambaz)/account/AccountContext";
import UsersPage from "../../(kambaz)/account/users/page";

export default function Lab6Users() {
  const { currentUser } = useAccountContext();

  if (currentUser?.role === "ADMIN") {
    return <UsersPage />;
  }

  return (
    <>
      <h2 className="text-xl font-semibold">Users</h2>

      {currentUser ? (
        <p>You need an administrator account to use this demo.</p>
      ) : (
        <Link href="/account/signin" className="text-blue-700 underline">
          Sign in as an administrator to manage users
        </Link>
      )}
    </>
  );
}