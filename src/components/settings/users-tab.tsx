"use client";

import type { Role, WorkspaceUser } from "@/types/settings";
import { Chip, roleTone } from "./chip";
import { EditableList } from "./editable-list";

export function UsersTab({ users, roles }: { users: WorkspaceUser[]; roles: Role[] }) {
  const roleOptions = roles.map((r) => ({ value: r.id, label: r.name }));
  const roleName = (id: string) => roles.find((r) => r.id === id)?.name ?? id;

  return (
    <EditableList
      kind="users"
      label="User"
      subtitle="Name, sign-in email and role in this workspace."
      items={users}
      noun={["workspace user", "workspace users"]}
      nameOf={(u) => u.name}
      columns={[
        { header: "Id", cell: (u) => <span className="font-mono text-[11px] whitespace-nowrap text-slate-500">{u.id}</span> },
        { header: "Name", sortBy: (u) => u.name, cell: (u) => <span className="font-medium whitespace-nowrap text-slate-900">{u.name}</span> },
        { header: "Email", cell: (u) => u.email },
        { header: "Role", cell: (u) => <Chip tone={roleTone(u.roleId)}>{roleName(u.roleId)}</Chip> },
      ]}
      filter={{ label: "Filter by roles", options: roleOptions, valueOf: (u) => u.roleId }}
      fields={[
        { name: "name", label: "Name", placeholder: "Full name" },
        { name: "email", label: "Email", type: "email", placeholder: "name@company.com" },
        { name: "roleId", label: "Role", type: "select", options: roleOptions },
      ]}
      toValues={(u) => ({ name: u.name, email: u.email, roleId: u.roleId })}
      toInput={(v) => ({ name: v.name, email: v.email, roleId: v.roleId })}
      deleteText={(u) => `${u.email} will lose access to this workspace.`}
    />
  );
}
