import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type {
  AccessLevel,
  Module,
  RolePermissionsResponse,
  UpdatePermissionsPayload,
} from "../types/permission";
import type { CreateRolePayload, Role, RolesResponse } from "../types/role";

export async function getRoles(): Promise<RolesResponse> {
  const res = await fetch(`${BASE_URL}/roles`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<Role[]> = await res.json();
  if (!res.ok) throw json;
  if (!json.data) throw new Error("Roles data not found");
  return { roles: json.data };
}

export async function getRolePermissions(
  roleId: string,
): Promise<RolePermissionsResponse> {
  const res = await fetch(`${BASE_URL}/roles/${roleId}/permissions`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<{
    role: Role;
    permissions: Array<{
      permissionId: number;
      permissionKey: string;
      permissionDisplayName: string;
      moduleId: number;
      moduleDisplayName: string;
      accessLevel: AccessLevel;
    }>;
  }> = await res.json();
  if (!res.ok) throw json;
  if (!json.data) throw new Error("Permissions data not found");

  const { role, permissions } = json.data;
  const moduleMap = new Map<number, Module>();

  for (const p of permissions) {
    if (!moduleMap.has(p.moduleId)) {
      moduleMap.set(p.moduleId, {
        id: String(p.moduleId),
        module: p.moduleDisplayName,
        permissions: [],
      });
    }
    moduleMap.get(p.moduleId)!.permissions.push({
      permissionId: String(p.permissionId),
      key: p.permissionKey,
      displayName: p.permissionDisplayName,
      accessLevel: p.accessLevel,
    });
  }

  return {
    role: {
      id: String(role.id),
      name: role.name,
      description: role.description ?? "",
    },
    modules: Array.from(moduleMap.values()),
  };
}

export async function updatePermissions(
  roleId: string,
  payload: UpdatePermissionsPayload,
): Promise<void> {
  const res = await fetch(`${BASE_URL}/roles/${roleId}/permissions`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const json: ApiResponse<void> = await res.json();
  if (!res.ok) throw json;
}

export async function createRole(payload: CreateRolePayload): Promise<Role> {
  const res = await fetch(`${BASE_URL}/roles`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const json: ApiResponse<Role> = await res.json();
  if (!res.ok) throw json;
  if (!json.data) throw new Error("Failed to create role");
  return json.data;
}

export async function deleteRole(roleId: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/roles/${roleId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<void> = await res.json();
  if (!res.ok) throw json;
}
