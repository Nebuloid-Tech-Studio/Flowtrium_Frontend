export interface Department {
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

export interface DepartmentsResponse {
  departments: Department[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
