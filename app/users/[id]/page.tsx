import type { Metadata } from "next";

import UserDetailPageClient from "@/components/users/user-detail";
import { InvalidUserRoute } from "@/components/users/invalid-route";
import { fetchUserForMetadata } from "@/lib/json-placeholder/client";

function isPositiveDigitSlug(id: string) {
  return /^\d+$/.test(id);
}

type PageProps = Readonly<{
  params: Promise<{ id: string }>;
}>;

export async function generateMetadata(
  props: PageProps,
): Promise<Metadata> {
  const { id } = await props.params;
  if (!isPositiveDigitSlug(id)) return { title: "Invalid profile" };

  const userId = Number.parseInt(id, 10);

  try {
    const user = await fetchUserForMetadata(userId);
    if (!user)
      return { title: "User not found", description: "Sandbox directory." };
    const desc = `${user.name} (${user.company.name}).`;
    return {
      title: user.name,
      description: desc,
      openGraph: { title: user.name, description: desc },
    };
  } catch {
    return {
      title: "User temporarily unavailable",
      description: "We could not load profile metadata.",
    };
  }
}

export default async function UserDetailRoutePage(props: PageProps) {
  const { id } = await props.params;

  if (!isPositiveDigitSlug(id)) return <InvalidUserRoute />;

  const userId = Number.parseInt(id, 10);
  if (!Number.isInteger(userId) || userId < 1) return <InvalidUserRoute />;

  return <UserDetailPageClient userId={userId} />;
}
