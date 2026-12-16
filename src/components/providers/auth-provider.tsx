
"use client";

import {
  createContext,
  useContext,
  type ReactNode
} from "react";

import { authClient } from "@/lib/auth-client";

type AuthSessionState = ReturnType<typeof authClient.useSession>;

const AuthContext = createContext<AuthSessionState | null>(null);

export function AuthProvider({
  children
}: {
  children: ReactNode;
}) {
  const sessionState = authClient.useSession();

  return (
    <AuthContext.Provider value={sessionState}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
