import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { ROLE_HOME_PATHS, useAuth } from "../../context/authHelpers";
import Logo from "../../assets/Logo.png";
import backgroundImage from "../../assets/student.png";

const DEMO_ACCOUNTS = [
  { label: "Admin", role: "admin", identifier: "admin@srms-academy.edu", password: "Password123!" },
  { label: "Teacher", role: "teacher", identifier: "teacher@srms-academy.edu", password: "Password123!" },
  { label: "Student", role: "student", identifier: "ST/4536/7", password: "Password123!" },
  { label: "Parent", role: "parent", identifier: "parent@srms-academy.edu", password: "Password123!" },
];

function LoginPage() {
  const [selectedRole, setSelectedRole] = useState("");
  const [emailOrId, setEmailOrId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleRoleChange = (e) => {
    setSelectedRole(e.target.value);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRole) {
      setError("Please select your user role to continue.");
      return;
    }
    if (!emailOrId.trim() || !password.trim()) {
      setError("Please enter both your identifier and password.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const user = await login({
        identifier: emailOrId.trim(),
        password,
        role: selectedRole,
      });
      navigate(ROLE_HOME_PATHS[user.role] || "/");
    } catch (err) {
      setError(err.message || "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demo) => {
    setSelectedRole(demo.role);
    setEmailOrId(demo.identifier);
    setPassword(demo.password);
    setError("");
    setSubmitting(true);
    try {
      const user = await login({
        identifier: demo.identifier,
        password: demo.password,
        role: demo.role,
      });
      navigate(ROLE_HOME_PATHS[user.role] || "/");
    } catch (err) {
      setError(err.message || "Demo login failed. Ensure the API server is running.");
    } finally {
      setSubmitting(false);
    }
  };

  const isStudent = selectedRole === "student";
  const showSignUpLink = selectedRole === "parent";

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 p-4">
      <div className="flex flex-col md:flex-row bg-white rounded-2xl shadow-lg overflow-hidden w-full max-w-4xl">
        {/* Left side with image and slogan */}
        <div
          className="md:w-1/2 min-h-[220px] md:min-h-[540px] relative bg-cover bg-center"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        >
          <div className="absolute inset-0 flex flex-col justify-center items-center text-center text-white p-6 bg-black/55">
            <h1 className="text-2xl md:text-3xl font-bold">
              Student Record Management System
            </h1>
            <p className="text-base md:text-lg italic mt-2">
              It&apos;s never too late to study
            </p>
          </div>
        </div>

        {/* Right side with login form */}
        <form
          onSubmit={handleSubmit}
          className="md:w-1/2 p-8 md:p-10 flex flex-col justify-center bg-[#E6F0F3]"
        >
          <div className="text-center mb-5">
            <img src={Logo} alt="SRMS Logo" className="w-16 mx-auto mb-2" />
            <h2 className="text-2xl font-semibold text-custom-blue">
              Welcome Back
            </h2>
            <p className="text-sm text-custom-blue/80">
              Sign in to access your portal
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Role Selector */}
          <div className="mb-3">
            <label
              htmlFor="login-role"
              className="block text-xs font-semibold uppercase tracking-wide text-custom-blue mb-1"
            >
              Role
            </label>
            <select
              id="login-role"
              className="w-full border border-gray-300 rounded-lg p-2.5 bg-white text-custom-blue focus:border-blue-500 focus:outline-none"
              value={selectedRole}
              onChange={handleRoleChange}
            >
              <option value="">Select Role</option>
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
              <option value="parent">Parent</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {/* Email/ID Input */}
          <div className="mb-3">
            <label
              htmlFor="login-identifier"
              className="block text-xs font-semibold uppercase tracking-wide text-custom-blue mb-1"
            >
              {isStudent ? "Student ID" : "Email"}
            </label>
            <input
              id="login-identifier"
              type={isStudent ? "text" : "email"}
              name="emailOrId"
              value={emailOrId}
              onChange={(e) => {
                setEmailOrId(e.target.value);
                setError("");
              }}
              placeholder={isStudent ? "e.g. ST/4536/7" : "name@srms-academy.edu"}
              className="w-full border border-gray-300 rounded-lg p-2.5 bg-white text-custom-blue focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Password Input */}
          <div className="mb-4">
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold uppercase tracking-wide text-custom-blue mb-1"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                placeholder="Enter your password"
                className="w-full border border-gray-300 rounded-lg p-2.5 pr-10 bg-white text-custom-blue focus:border-blue-500 focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-custom-blue"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-custom-blue text-white rounded-full p-2.5 font-semibold hover:bg-blue-900 transition-colors disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Login"}
          </button>

          {/* 1-click Demo Role Access */}
          <div className="mt-5 pt-4 border-t border-gray-300/80">
            <p className="text-xs font-medium text-gray-600 text-center mb-2">
              Quick Demo Sign-In
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {DEMO_ACCOUNTS.map((demo) => (
                <button
                  key={demo.role}
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDemoLogin(demo)}
                  className="px-2.5 py-1.5 rounded-lg border border-custom-blue/30 bg-white text-custom-blue text-xs font-medium hover:bg-custom-blue hover:text-white transition-colors disabled:opacity-50"
                >
                  {demo.label}
                </button>
              ))}
            </div>
          </div>

          {showSignUpLink && (
            <p className="text-sm text-center mt-4 text-custom-blue">
              Don&apos;t have an account?{" "}
              <Link to="/signup" className="text-blue-600 hover:underline font-medium">
                Sign up here
              </Link>
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
