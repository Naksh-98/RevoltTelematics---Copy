import type { Metadata } from "next";
import { UsersTab } from "@/components/settings/users-tab";
import { getRoles, getUsers } from "@/lib/api/services/settings";

export const metadata: Metadata = { title: "Users · Settings" };

export default async function UsersPage() {
  const [users, roles] = await Promise.all([getUsers(), getRoles()]);
  return <UsersTab users={users} roles={roles} />;
}
