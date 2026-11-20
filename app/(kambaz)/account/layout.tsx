import type { ReactNode } from "react";
import AccountNavigation from "./Navigation";

export default function AccountLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <div id="wd-kambaz-account" className="flex items-start gap-4">
      <div className="w-[140px] shrink-0">
        <AccountNavigation />
      </div>

      <div className="min-w-0 flex-1">
        {children}
      </div>
    </div>
  );
}