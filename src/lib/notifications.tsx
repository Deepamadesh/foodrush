import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

export type Notification = {
  id: string;
  user_id: string;
  title: string;
  body: string;
  order_id: string | null;
  read: boolean;
  created_at: string;
};

type NotificationState = {
  notifications: Notification[];
  unread: number;
  markAllRead: () => void;
  markRead: (id: string) => void;
};

const NotificationContext = createContext<NotificationState>({
  notifications: [],
  unread: 0,
  markAllRead: () => {},
  markRead: () => {},
});

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const fetchNotifications = useCallback(
    async (userId: string, isActive: () => boolean = () => true) => {
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(30);
      if (!isActive()) return;
      if (error) {
        toast.error("Could not load notifications.");
        return;
      }
      setNotifications(data ?? []);
    },
    [],
  );

  useEffect(() => {
    setNotifications([]);
    if (!user) return;
    let active = true;
    fetchNotifications(user.id, () => active);

    const channel = supabase
      .channel(`notifications-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const n = payload.new as Notification;
          setNotifications((prev) => {
            if (prev.some((x) => x.id === n.id)) return prev;
            return [n, ...prev];
          });
        },
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [user, fetchNotifications]);

  const markRead = useCallback(
    async (id: string) => {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      const { error } = await supabase.from("notifications").update({ read: true }).eq("id", id);
      if (error) {
        toast.error("Could not update notification.");
        if (user) fetchNotifications(user.id);
      }
    },
    [user, fetchNotifications],
  );

  const markAllRead = useCallback(async () => {
    if (!user) return;
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    const { error } = await supabase
      .from("notifications")
      .update({ read: true })
      .eq("user_id", user.id)
      .eq("read", false);
    if (error) {
      toast.error("Could not update notifications.");
      fetchNotifications(user.id);
    }
  }, [user, fetchNotifications]);

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider value={{ notifications, unread, markAllRead, markRead }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}
