export type UserRole = "super_admin" | "admin" | "hr_manager" | "employee";

export interface AuthUser {
  id: number;
  role: UserRole;
}

export interface IUser {
  id: number;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}
