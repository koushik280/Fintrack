import { useState, useEffect } from "react";
import type { User } from "../types/interfaces/inteface";

export const useProfileForm = (user: User | null) => {
  const [form, setForm] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
  });

  useEffect(() => {
    if (user) {
      setForm((prev) => {
        if (prev.name === user.name && prev.email === user.email) {
          return prev;
        }
        return { name: user.name, email: user.email };
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return [form, setForm] as const;
};
