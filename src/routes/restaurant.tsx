// /restaurant redirects to /restaurant-panel for backwards compatibility
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/restaurant")({
  beforeLoad: () => {
    throw redirect({ to: "/restaurant-panel" });
  },
  component: () => null,
});
