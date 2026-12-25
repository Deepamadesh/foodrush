export type UserRole = "customer" | "restaurant_owner" | "delivery_partner" | "super_admin";

export interface AuthenticatedUser {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  account_status: "active" | "suspended" | "pending";
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      accessToken?: string;
    }
  }
}

export {};
