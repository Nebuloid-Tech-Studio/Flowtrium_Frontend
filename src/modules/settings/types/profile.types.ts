export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
  avatar?: string | null;
  createdAt: string;
}
