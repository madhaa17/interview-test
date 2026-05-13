import type { Metadata } from "next";
import type { ReactNode } from "react";

import { UsersLayoutShell } from "@/components/users/users-list";

export const metadata: Metadata = {
  title: { default: "Users", template: "%s · Mampu demo" },
  description:
    "Directory of sandbox users enriched with lightweight activity signals.",
};

export default function UsersLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <UsersLayoutShell>{children}</UsersLayoutShell>;
}
