import { useCallback, useState } from "react";

export function useToast() {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const push = useCallback((type, title, message, ms = 6000) => {
    const id = crypto.randomUUID();
    setToasts((t) => [...t, { id, type, title, message }]);
    if (ms) setTimeout(() => dismiss(id), ms);
    return id;
  }, [dismiss]);

  return { toasts, push, dismiss };
}
