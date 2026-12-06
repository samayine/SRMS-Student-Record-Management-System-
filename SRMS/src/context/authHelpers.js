import { createContext, useContext } from "react";

export const AuthContext = createContext(null);

export const ROLE_HOME_PATHS = {
  admin: "/admin",
  teacher: "/teacher/dashboard",
  student: "/student",
  parent: "/parent",
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}
