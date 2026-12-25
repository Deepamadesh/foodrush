import { Bell, CheckCheck, Package, Truck, UtensilsCrossed } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useNotifications } from "@/lib/notifications";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

const NOTIFICATION_ICONS: Record<string, React.ReactNode> = {
  order_placed: <Package className="size-4 text-blue-500" />,
  order_accepted: <UtensilsCrossed className="size-4 text-indigo-500" />,
  order_preparing: <UtensilsCrossed className="size-4 text-amber-500" />,
  order_out_for_delivery: <Truck className="size-4 text-orange-500" />,
  order_delivered: <CheckCheck className="size-4 text-green-500" />,
};

function getIcon(title: string) {
  const lower = title.toLowerCase();
  if (lower.includes("placed")) return NOTIFICATION_ICONS["order_placed"];
  if (lower.includes("accepted")) return NOTIFICATION_ICONS["order_accepted"];
  if (lower.includes("preparing")) return NOTIFICATION_ICONS["order_preparing"];
  if (lower.includes("delivery")) return NOTIFICATION_ICONS["order_out_for_delivery"];
  if (lower.includes("delivered")) return NOTIFICATION_ICONS["order_delivered"];
  return <Package className="size-4 text-primary" />;
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function NotificationBell() {
  const { notifications, unread, markAllRead, markRead } = useNotifications();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative hover:bg-primary/10 hover:text-primary transition-colors"
          aria-label="Notifications"
        >
          <Bell className="size-5" />
          {unread > 0 && (
            <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-white shadow-sm animate-in zoom-in-50 duration-200">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0 rounded-2xl overflow-hidden shadow-xl border-border">
        {/* Header */}
        <div className="flex items-center justify-between bg-gradient-to-r from-navy-deep to-navy-deep/90 px-4 py-3">
          <div className="flex items-center gap-2">
            <Bell className="size-4 text-white/70" />
            <p className="font-semibold text-sm text-white">Notifications</p>
            {unread > 0 && (
              <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                {unread}
              </span>
            )}
          </div>
          {unread > 0 && (
            <button
              onClick={markAllRead}
              className="text-xs text-white/60 hover:text-white transition-colors flex items-center gap-1"
            >
              <CheckCheck className="size-3" /> Mark all read
            </button>
          )}
        </div>

        <div className="max-h-80 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center px-4">
              <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                <Bell className="size-6 text-muted-foreground/30" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">No notifications yet</p>
              <p className="text-xs text-muted-foreground/60">
                Order updates will appear here in real-time
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  className={`transition-colors hover:bg-muted/40 ${!n.read ? "bg-primary/5" : ""}`}
                >
                  {n.order_id ? (
                    <Link
                      to="/orders/$id"
                      params={{ id: n.order_id }}
                      onClick={() => markRead(n.id)}
                      className="block px-4 py-3"
                    >
                      <NotificationItem n={n} />
                    </Link>
                  ) : (
                    <button
                      onClick={() => markRead(n.id)}
                      className="block w-full text-left px-4 py-3"
                    >
                      <NotificationItem n={n} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {notifications.length > 0 && (
          <div className="border-t border-border px-4 py-2.5 bg-muted/20">
            <p className="text-xs text-center text-muted-foreground">
              {notifications.length} notification{notifications.length !== 1 ? "s" : ""}
            </p>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

function NotificationItem({
  n,
}: {
  n: { title: string; body: string; read: boolean; created_at: string };
}) {
  return (
    <div className="flex items-start gap-3">
      <div
        className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full ${
          n.read ? "bg-muted" : "bg-primary/10"
        }`}
      >
        {getIcon(n.title)}
      </div>
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm font-medium leading-tight ${!n.read ? "text-foreground" : "text-muted-foreground"}`}
        >
          {n.title}
        </p>
        <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{n.body}</p>
        <p className="mt-1 text-xs text-muted-foreground/60">{timeAgo(n.created_at)}</p>
      </div>
      {!n.read && <div className="mt-2 size-2 shrink-0 rounded-full bg-primary" />}
    </div>
  );
}
