"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccountContext } from "./AccountContext";

export default function AccountNavigation() {
  const { currentUser } = useAccountContext();
  const pathname = usePathname();

  const links = currentUser
    ? [{ href: "/account/profile", label: "Profile" }]
    : [
        { href: "/account/signin", label: "Signin" },
        { href: "/account/signup", label: "Signup" },
      ];

  if (currentUser?.role === "ADMIN") {
    links.push({ href: "/account/users", label: "Users" });
  }

  return (
    <div id="wd-account-navigation" className="flex flex-col">
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className={`border-l-[3px] px-3 py-2 no-underline ${
            pathname === href
              ? "border-black font-semibold text-black"
              : "border-transparent text-red-600"
          }`}
        >
          {label}
        </Link>
      ))}
    </div>
  );
}
