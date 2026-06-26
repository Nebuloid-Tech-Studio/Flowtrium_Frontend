export interface Role {
  id: string;
  name: string;
  description: string;
  isSystem?: boolean;
}

export interface RolesResponse {
  roles: Role[];
}

export interface CreateRolePayload {
  name: string;
  description?: string;
}
