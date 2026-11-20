"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useAccountContext } from "./AccountContext";
import * as client from "./client";

export default function Session({
  children,
}: {
  children: ReactNode;
}) {
  const [pending, setPending] = useState(true);
  const { setCurrentUser } = useAccountContext();

  useEffect(() => {
    let active = true;

    const fetchProfile = async () => {
      try {
        const currentUser = await client.profile();

        if (active) {
          setCurrentUser(currentUser);
        }
      } catch {
        if (active) {
          setCurrentUser(null);
        }
      } finally {
        if (active) {
          setPending(false);
        }
      }
    };

    void fetchProfile();

    return () => {
      active = false;
    };
  }, [setCurrentUser]);

  if (pending) {
    return null;
  }

  return children;
}