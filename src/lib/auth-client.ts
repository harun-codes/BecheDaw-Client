import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  ...(process.env.NODE_ENV === "development"
    ? {
        baseURL:
          process.env.NEXT_PUBLIC_AUTH_URL ??
          "http://localhost:5000"
      }
    : {}),

  fetchOptions: {
    credentials: "include"
  },

  sessionOptions: {
    refetchInterval: 0,
    refetchOnWindowFocus: true,
    refetchWhenOffline: false
  },

  plugins: [
    jwtClient()
  ]
});

export const {
  signIn,
  signUp,
  signOut,
  useSession
} = authClient;