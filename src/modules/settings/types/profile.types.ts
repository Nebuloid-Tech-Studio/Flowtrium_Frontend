export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
  designation?: string | null;
  skills?: string[];
  avatar?: string | null;
  createdAt: string;
}
