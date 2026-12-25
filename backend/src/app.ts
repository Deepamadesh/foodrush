import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env, isRazorpayConfigured, isSupabaseConfigured } from "./config/env.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { rateLimit } from "./middleware/rateLimit.js";
import { authRouter } from "./routes/authRoutes.js";
import {
  addressesRouter,
  favoritesRouter,
  loyaltyRouter,
  notificationsRouter,
  reviewsRouter,
  supportRouter,
  usersRouter,
} from "./routes/customerRoutes.js";
import {
  categoriesRouter,
  couponsRouter,
  foodRouter,
  restaurantsRouter,
} from "./routes/catalogRoutes.js";
import { cartRouter, ordersRouter, paymentsRouter, trackingRouter } from "./routes/orderRoutes.js";
import { deliveryRouter } from "./routes/deliveryRoutes.js";
import { adminRouter, analyticsRouter } from "./routes/adminRoutes.js";
import { groupOrdersRouter, rushbotRouter, uploadsRouter } from "./routes/extrasRoutes.js";
import { sendError, sendSuccess } from "./utils/response.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(",").map((s) => s.trim()),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "8mb" }));
  app.use(rateLimit({ windowMs: 60_000, max: 180 }));

  app.get("/api/health", (_req, res) => {
    return sendSuccess(res, {
      service: "foodrush-backend",
      status: "healthy",
      supabase_configured: isSupabaseConfigured,
      razorpay_configured: isRazorpayConfigured,
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/users", usersRouter);
  app.use("/api/addresses", addressesRouter);
  app.use("/api/restaurants", restaurantsRouter);
  app.use("/api/categories", categoriesRouter);
  app.use("/api/food", foodRouter);
  app.use("/api/cart", cartRouter);
  app.use("/api/orders", ordersRouter);
  app.use("/api/order-tracking", trackingRouter);
  app.use("/api/delivery", deliveryRouter);
  app.use("/api/reviews", reviewsRouter);
  app.use("/api/favorites", favoritesRouter);
  app.use("/api/coupons", couponsRouter);
  app.use("/api/payments", paymentsRouter);
  app.use("/api/notifications", notificationsRouter);
  app.use("/api/loyalty", loyaltyRouter);
  app.use("/api/group-orders", groupOrdersRouter);
  app.use("/api/support", supportRouter);
  app.use("/api/rushbot", rushbotRouter);
  app.use("/api/uploads", uploadsRouter);
  app.use("/api/analytics", analyticsRouter);
  app.use("/api/admin", adminRouter);

  app.use((_req, res) => {
    return sendError(res, "API endpoint not found", 404, "ROUTE_NOT_FOUND");
  });

  app.use(errorHandler);
  return app;
}
