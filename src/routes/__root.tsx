import { QueryClientProvider } from "@tanstack/react-query";
import { Outlet, HeadContent, Scripts, createRootRouteWithContext, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Toaster } from "sonner";

import appCss from "../styles.css?url";
import { FoodRushStoreProvider } from "@/context/foodrush-store";
import { FoodRushHeader } from "@/components/foodrush-header";
import { FoodRushFooter } from "@/components/foodrush-footer";
import { RushBot } from "@/components/rush-bot";

export const Route = createRootRouteWithContext<{
  queryClient: import("@tanstack/react-query").QueryClient;
}>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#ea580c" },
      { title: "FoodRush — Cravings Delivered. Happiness Unlocked." },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdminArea = pathname.startsWith("/admin");

  return (
    <QueryClientProvider client={queryClient}>
      <FoodRushStoreProvider>
        <div className="flex min-h-screen flex-col bg-background text-foreground">
          {!isAdminArea && <FoodRushHeader />}
          <main className="flex-1">
            <Outlet />
          </main>
          {!isAdminArea && <FoodRushFooter />}
          {!isAdminArea && <RushBot />}
        </div>
        <Toaster richColors position="top-center" />
      </FoodRushStoreProvider>
    </QueryClientProvider>
  );
}
