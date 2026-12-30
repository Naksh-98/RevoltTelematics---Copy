"use client";

import { roleAccess } from "@/lib/constants/settings";
import type { Role } from "@/types/settings";
import { Chip, roleTone } from "./chip";
import { EditableList } from "./editable-list";
import { toOptions } from "@/components/ui/item-form";

export function RolesTab({ roles }: { roles: Role[] }) {
  return (
    <EditableList
      kind="roles"
      label="Role"
      subtitle="What people with this role can see and change."
      items={roles}
      noun={["workspace role", "workspace roles"]}
      nameOf={(r) => r.name}
      searchText={(r) => `${r.name} ${r.description} ${r.access}`}
      columns={[
        { header: "Role Name", cell: (r) => <Chip tone={roleTone(r.id)}>{r.name}</Chip> },
        { header: "Description", cell: (r) => <span className="block min-w-60">{r.description}</span> },
        { header: "Permissions", cell: (r) => <span className="font-medium whitespace-nowrap text-slate-800">{r.access}</span> },
        { header: "Users", cell: (r) => <span className="font-mono font-medium text-slate-700">{r.userCount}</span> },
      ]}
      fields={[
        { name: "name", label: "Role Name", placeholder: "e.g. Service Partner" },
        { name: "access", label: "Permissions", type: "select", options: toOptions(roleAccess) },
        { name: "description", label: "Description", type: "textarea", optional: true },
      ]}
      toValues={(r) => ({ name: r.name, access: r.access, description: r.description })}
      toInput={(v) => ({ name: v.name, access: v.access, description: v.description })}
      deleteText={(r) => (r.userCount > 0 ? `${r.userCount} user(s) have this role. Move them to another role first.` : "Nobody has this role. This cannot be undone.")}
    />
  );
}
