"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  {
    href: "/labs",
    id: "wd-home-link",
    label: "Home",
    match: (p: string) => p === "/labs",
  },
  {
    href: "/labs/lab1",
    id: "wd-lab1-link",
    label: "Lab 1",
    match: (p: string) =>
      p.endsWith("/lab1") || p.includes("/lab1/"),
  },
  {
    href: "/labs/lab2",
    id: "wd-lab2-link",
    label: "Lab 2",
    match: (p: string) => p.includes("/lab2"),
  },
  {
    href: "/labs/lab3",
    id: "wd-lab3-link",
    label: "Lab 3",
    match: (p: string) => p.includes("/lab3"),
  },
  {
    href: "/labs/lab4",
    id: "wd-lab4-link",
    label: "Lab 4",
    match: () => false,
  },
  {
    href: "/labs/lab5",
    id: "wd-lab5-link",
    label: "Lab 5",
    match: () => false,
  },
  {
    href: "/labs/lab6",
    id: "wd-lab6-link",
    label: "Lab 6",
    match: (p: string) =>
      p === "/labs/lab6" || p.startsWith("/labs/lab6/"),
  },
  {
    href: "/",
    id: "wd-kambaz-link",
    label: "Kambaz",
    match: () => false,
  },
  {
    href: "https://kambaz.dev/book/ch3",
    id: "wd-book-ch3-link",
    label: "Book Ch3",
    match: () => false,
  },
] as const;

const activeStyle = {
  backgroundColor: "#2563eb",
  color: "white",
  borderRadius: "4px",
  padding: "2px 8px",
  textDecoration: "none",
};

export function TOC() {
  const pathname = usePathname() ?? "";

  return (
    <div id="wd-toc">
      <p>Bingqiao Qian Sec: 4550-01</p>

      <a
        id="wd-github"
        href="https://github.com/chin1230/webdev-client"
        target="_blank"
        rel="noreferrer"
      >
        My GitHub Repository
      </a>

      <div className="my-2 flex flex-col gap-2">
        <a
          href="https://github.com/chin1230/webdev-server/tree/a6"
          target="_blank"
          rel="noreferrer"
          className="text-blue-600 underline"
        >
          Node Server GitHub Repository
        </a>

        <a
          href={process.env.NEXT_PUBLIC_HTTP_SERVER}
          target="_blank"
          rel="noreferrer"
          className="text-blue-600 underline"
        >
          Render Server
        </a>
      </div>

      <ul>
        {LINKS.map((link) => {
          const active = link.match(pathname);

          return (
            <li key={link.id}>
              <Link
                href={link.href}
                id={link.id}
                style={active ? activeStyle : undefined}
                aria-current={active ? "page" : undefined}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}