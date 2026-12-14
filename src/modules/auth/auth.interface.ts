export type UserRole = "super_admin" | "admin" | "hr_manager" | "employee";

export interface AuthUser {
  id: number;
  role: UserRole;
}

export interface IUser {
  id: number | string;
  name?: string;
  full_name?: string;
  username?: string;
  email: string;
  password?: string;
  role: string;
  is_verified?: boolean;
  is_active?: string;
  is_deleted?: boolean;
  created_at?: Date | string;
  updated_at?: Date | string;
}
