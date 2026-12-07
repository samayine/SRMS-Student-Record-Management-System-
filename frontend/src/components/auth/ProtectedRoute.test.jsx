import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthContext } from "../../context/authHelpers";
import ProtectedRoute from "./ProtectedRoute";

function renderWithAuth(authValue, initialPath = "/admin") {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/" element={<div>Login Page</div>} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <div>Admin Secret Area</div>
              </ProtectedRoute>
            }
          />
          <Route path="/student" element={<div>Student Home</div>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe("ProtectedRoute", () => {
  it("shows session verification state while loading", () => {
    renderWithAuth({ user: null, loading: true });
    expect(screen.getByText(/Verifying session/i)).toBeInTheDocument();
  });

  it("redirects unauthenticated users to login", () => {
    renderWithAuth({ user: null, loading: false });
    expect(screen.getByText("Login Page")).toBeInTheDocument();
  });

  it("renders 403 access denied with portal link for mismatched role", () => {
    renderWithAuth({
      user: { id: "1", role: "student", fullName: "Abebe" },
      loading: false,
    });
    expect(screen.getByText(/403 — Access Denied/i)).toBeInTheDocument();
    const link = screen.getByRole("link", { name: /Go to Your Portal/i });
    expect(link).toHaveAttribute("href", "/student");
  });

  it("renders protected children when role is allowed", () => {
    renderWithAuth({
      user: { id: "2", role: "admin", fullName: "Admin User" },
      loading: false,
    });
    expect(screen.getByText("Admin Secret Area")).toBeInTheDocument();
  });
});
