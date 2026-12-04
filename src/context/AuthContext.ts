
import { createContext } from "react";
import type { User } from "../services/auth";

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (token: string, user: User, refreshToken?: string) => void;
  signOut: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);