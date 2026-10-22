"use client";
import { IoCalendarOutline } from "react-icons/io5";
import { AiOutlineDashboard } from "react-icons/ai";
import {
  FaCalendarDays,
  FaInbox,
  FaRegCircleUser,
  FaCircleQuestion,
} from "react-icons/fa6";
import { LiaBookSolid, LiaCogSolid } from "react-icons/lia";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: AiOutlineDashboard,
    id: "wd-dashboard-link",
  },
  {
    label: "Courses",
    path: "/dashboard",
    icon: LiaBookSolid,
    id: "wd-courses-link",
  },
  {
    label: "Calendar",
    path: "/calendar",
    icon: FaCalendarDays,
    id: "wd-calendar-link",
  },
  {
    label: "Inbox",
    path: "/inbox",
    icon: FaInbox,
    id: "wd-inbox-link",
  },
  {
    label: "Labs",
    path: "/labs",
    icon: LiaCogSolid,
    id: "wd-labs-link",
  },

  {
    label: "History",
    path: "/history",
    icon: IoCalendarOutline,
    id: "wd-history-link",
  },
  {
    label: "Help",
    path: "/labs",
    icon: FaCircleQuestion,
    id: "wd-ai-nav-help",
  },
] as const;

export default function KambazNavigation() {
  const pathname = usePathname() ?? "";

  const matches = (path: string) =>
    pathname === path || pathname.startsWith(`${path}/`);

  const accountActive = matches("/account");

  return (
    <nav
      id="wd-kambaz-navigation"
      className="fixed bottom-0 top-0 z-20 hidden w-[120px] bg-black md:block"
    >
      <a
        href="https://www.northeastern.edu/"
        id="wd-neu-link"
        target="_blank"
        rel="noreferrer"
        className="block bg-black py-3 text-center"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/NEU.png"
          width={75}
          height={75}
          alt="Northeastern University"
          className="mx-auto"
        />
      </a>

      <Link
        href="/account"
        id="wd-account-link"
        className={`block py-3 text-center text-sm no-underline ${
          accountActive ? "bg-white text-red-600" : "bg-black text-white"
        }`}
      >
        <FaRegCircleUser
          className={`inline-block text-3xl ${
            accountActive ? "text-red-600" : "text-white"
          }`}
        />
        <br />
        Account
      </Link>

      {LINKS.map((link) => {
        const active =
          link.label === "Courses"
            ? matches("/courses")
            : link.label === "Help"
              ? false
              : matches(link.path);

        const Icon = link.icon;

        return (
          <Link
            key={link.label}
            href={link.path}
            id={link.id}
            className={`block py-3 text-center text-sm no-underline ${
              active ? "bg-white text-red-600" : "bg-black text-white"
            }`}
          >
            <Icon className="inline-block text-3xl text-red-600" />
            <br />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}