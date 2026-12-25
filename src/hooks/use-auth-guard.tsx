import { useState, useCallback } from "react";
import { useAuth } from "@/hooks/use-auth";
import { AuthModal } from "@/components/auth-modal";

interface UseAuthGuardReturn {
  guard: (action: () => void) => void;
  AuthModalElement: React.ReactNode;
}

export function useAuthGuard(): UseAuthGuardReturn {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  const guard = useCallback(
    (action: () => void) => {
      if (user) {
        action();
      } else {
        setPendingAction(() => action);
        setOpen(true);
      }
    },
    [user],
  );

  const handleSuccess = useCallback(() => {
    pendingAction?.();
    setPendingAction(null);
  }, [pendingAction]);

  const AuthModalElement = (
    <AuthModal
      open={open}
      onClose={() => {
        setOpen(false);
        setPendingAction(null);
      }}
      onSuccess={handleSuccess}
    />
  );

  return { guard, AuthModalElement };
}
