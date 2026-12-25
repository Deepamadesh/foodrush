import { Router } from "express";
import { getSupabaseAdmin, getSupabaseAnon } from "../config/supabase.js";
import { authenticate } from "../middleware/auth.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { validateBody } from "../middleware/validate.js";
import { ForgotPasswordSchema, LoginSchema, RegisterSchema } from "../validators/schemas.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { sendSuccess } from "../utils/response.js";

export const authRouter = Router();
authRouter.use(rateLimit({ windowMs: 60_000, max: 30 }));

authRouter.post(
  "/register",
  validateBody(RegisterSchema),
  asyncHandler(async (req, res) => {
    const { full_name, email, password, phone, role } = req.body;
    const supabase = getSupabaseAnon();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name, phone, role } },
    });
    if (error || !data.user) {
      throw new AppError(error?.message || "Registration failed", 400, "REGISTER_FAILED");
    }
    return sendSuccess(
      res,
      { user_id: data.user.id, email: data.user.email, session: data.session },
      "Account created successfully",
      201,
    );
  }),
);

authRouter.post(
  "/login",
  validateBody(LoginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const supabase = getSupabaseAnon();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.session || !data.user) {
      throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
    }

    const admin = getSupabaseAdmin();
    const { data: profile } = await admin
      .from("users")
      .select("id, full_name, email, phone, avatar_url, role, account_status")
      .eq("id", data.user.id)
      .single();

    return sendSuccess(res, { session: data.session, profile }, "Signed in successfully");
  }),
);

authRouter.post(
  "/logout",
  authenticate,
  asyncHandler(async (_req, res) => {
    return sendSuccess(res, null, "Signed out");
  }),
);

authRouter.post(
  "/forgot-password",
  validateBody(ForgotPasswordSchema),
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAnon();
    await supabase.auth.resetPasswordForEmail(req.body.email);
    // Always return success to prevent email enumeration
    return sendSuccess(res, null, "If an account exists, a password reset link has been sent.");
  }),
);

authRouter.get(
  "/me",
  authenticate,
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("users")
      .select("*, customer_profiles(*), delivery_partner_profiles(*)")
      .eq("id", req.user!.id)
      .single();
    return sendSuccess(res, data);
  }),
);
