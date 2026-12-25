import type { NextFunction, Request, Response } from "express";
import { getSupabaseAdmin } from "../config/supabase.js";
import type { UserRole } from "../types/index.js";
import { AppError } from "../utils/errors.js";

/**
 * Verifies Supabase JWT access token and loads the authoritative role
 * directly from PostgreSQL `public.users`. Never trusts frontend role claims.
 */
export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError("Missing or invalid Authorization header", 401, "UNAUTHORIZED");
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError("Access token is required", 401, "UNAUTHORIZED");
    }

    const supabase = getSupabaseAdmin();
    const { data: authData, error: authError } = await supabase.auth.getUser(token);
    if (authError || !authData.user) {
      throw new AppError("Invalid or expired access token", 401, "INVALID_TOKEN");
    }

    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("id, email, full_name, phone, role, account_status")
      .eq("id", authData.user.id)
      .single();

    if (profileError || !profile) {
      throw new AppError("User profile not found", 403, "PROFILE_NOT_FOUND");
    }

    if (profile.account_status === "suspended") {
      throw new AppError("Account has been suspended. Contact support.", 403, "ACCOUNT_SUSPENDED");
    }

    req.user = {
      id: profile.id as string,
      email: profile.email as string,
      full_name: profile.full_name as string,
      phone: (profile.phone as string | null) ?? null,
      role: profile.role as UserRole,
      account_status: profile.account_status as "active" | "suspended" | "pending",
    };
    req.accessToken = token;
    next();
  } catch (err) {
    next(err);
  }
}

export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError("Authentication required", 401, "UNAUTHORIZED"));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          "You do not have permission to perform this action",
          403,
          "FORBIDDEN",
        ),
      );
    }
    return next();
  };
}
