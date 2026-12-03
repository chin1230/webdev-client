"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { User } from "../../../../account/AccountContext";
import * as client from "../../../client";
import PeopleTable from "../Table";

export default function PeopleTablePage() {
  const { cid } = useParams<{ cid: string }>();
  return <CoursePeople key={cid} cid={cid} />;
}

function CoursePeople({ cid }: { cid: string }) {
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      const enrolled = await client.findUsersForCourse(cid);
      setUsers(enrolled);
      setError("");
    } catch {
      setError("Unable to load people.");
    }
  }, [cid]);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  if (error) return <p role="alert">{error}</p>;
  return <PeopleTable users={users} fetchUsers={() => void fetchUsers()} />;
}