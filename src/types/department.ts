export interface Department {
  /** Job titles used in this department. */
  designations?: string[];
  id: number;
  name: string;
  code: string;
  description: string | null;
  headOfDepartment: {
    id: number;
    name: string;
    email: string;
    avatar: string | null;
  } | null;
  parentDepartment: {
    id: number;
    name: string;
    code: string;
  } | null;
  stats: {
    employees: number;
    managers: number;
    activeProjects: number;
    performance: number;
  };
  status: string;
  createdAt: string;
}

export interface DepartmentMember {
  id: number;
  name: string;
  email: string;
  designation: string | null;
  avatar: string | null;
  role?: { id: string; name: string } | null;
}

export interface DepartmentDetail extends Department {
  members: DepartmentMember[];
}

export interface DepartmentsResponse {
  departments: Department[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
