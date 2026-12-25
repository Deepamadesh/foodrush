import { createApp } from "./app.js";
import { env, isSupabaseConfigured } from "./config/env.js";

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`[FoodRush API] Running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  if (!isSupabaseConfigured) {
    console.warn("[FoodRush API] Supabase env vars not set yet. Copy backend/.env.example to backend/.env to connect.");
  }
});
