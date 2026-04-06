import type { User } from "./inteface";

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
 isInitialized: boolean;
}
