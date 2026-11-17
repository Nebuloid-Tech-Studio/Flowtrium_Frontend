export interface UserRole {
  id: string;
  name: string;
}

export interface UserDepartment {
  id: string;
  name: string;
}

export interface User {
  id: string;
  employeeCode: string;
  firstName?: string;
  lastName?: string;
  name: string;
  email: string;
  phoneNumber?: string;
  designation: string;
  avatar: string | null;
  status: "ACTIVE" | "INACTIVE";
  role: UserRole | null;
  department: UserDepartment | null;
  skills?: string[];
}

export interface UserPagination {
  page: number;
  limit: number;
  total: number;
}

export interface UsersListResponse {
  users: User[];
  pagination: UserPagination;
}

export interface CreateUserPayload {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  roleId: number;
  departmentId?: number | null;
  designation?: string;
  skills?: string[];
}

export interface CreateUserResponse {
  id: number;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  employeeCode: string;
  temporaryPassword: string;
  role: { id: number; name: string } | null;
  department: { id: number; name: string } | null;
}

export interface UpdateUserPayload {
  skills?: string[];
  name?: string;
  email?: string;
  phoneNumber?: string;
  roleId?: number;
  departmentId?: number | null;
  designation?: string;
  employeeCode?: string;
  status?: string;
}
