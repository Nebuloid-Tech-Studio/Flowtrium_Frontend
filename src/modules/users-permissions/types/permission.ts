export type AccessLevel = "NONE" | "VIEW" | "CREATE_UPDATE" | "FULL";

export interface Permission {
  permissionId: string;
  key: string;
  displayName: string;
  accessLevel: AccessLevel;
}

export interface Module {
  id: string;
  module: string;
  permissions: Permission[];
}

export interface RolePermissionsResponse {
  role: {
    id: string;
    name: string;
    description: string;
  };
  modules: Module[];
}

export interface UpdatePermission {
  permissionId: string;
  accessLevel: AccessLevel;
}

export interface UpdatePermissionsPayload {
  permissions: UpdatePermission[];
}
