import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../../assets/Logo.png";
import backgroundImage from "../../assets/student.png";

const ROLE_ROUTES = {
  Student: "/student",
  Teacher: "/teacher/dashboard",
  Parent: "/parent",
  Admin: "/admin",
};

function LoginPage() {
  const [selectedRole, setSelectedRole] = useState("");
  const [emailOrId, setEmailOrId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleRoleChange = (e) => {
    setSelectedRole(e.target.value);
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedRole || !ROLE_ROUTES[selectedRole]) {
      setError("Please select your user role to continue.");
      return;
    }
    if (!emailOrId.trim() || !password.trim()) {
      setError("Please enter both your identifier and password.");
      return;
    }
    setError("");
    navigate(ROLE_ROUTES[selectedRole]);
  };

  const isStudent = selectedRole === "Student";
  const showSignUpLink = selectedRole === "Parent";

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 p-4">
      <div className="flex flex-col md:flex-row bg-white rounded-2xl shadow-lg overflow-hidden w-full max-w-4xl">
        {/* Left side with image and slogan */}
        <div
          className="md:w-1/2 min-h-[220px] md:min-h-[520px] relative bg-cover bg-center"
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
          <div className="text-center mb-6">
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
          <div className="mb-4">
            <label
              htmlFor="login-role"
              className="block text-xs font-semibold uppercase tracking-wide text-custom-blue mb-1"
            >
              Role
            </label>
            <select
              id="login-role"
              className="w-full border border-gray-300 rounded-lg p-3 bg-white text-custom-blue focus:border-blue-500 focus:outline-none"
              value={selectedRole}
              onChange={handleRoleChange}
            >
              <option value="">Select Role</option>
              <option value="Student">Student</option>
              <option value="Teacher">Teacher</option>
              <option value="Parent">Parent</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          {/* Email/ID Input */}
          <div className="mb-4">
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
              placeholder={isStudent ? "e.g. ST/4536/7" : "name@school.edu"}
              className="w-full border border-gray-300 rounded-lg p-3 bg-white text-custom-blue focus:border-blue-500 focus:outline-none"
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
                className="w-full border border-gray-300 rounded-lg p-3 pr-10 bg-white text-custom-blue focus:border-blue-500 focus:outline-none"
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
            className="w-full bg-custom-blue text-white rounded-full p-3 font-semibold hover:bg-blue-900 transition-colors mt-2"
          >
            Login
          </button>

          {/* Sign up & Prototype Notice */}
          <div className="text-center mt-4 space-y-2">
            {showSignUpLink && (
              <p className="text-sm text-custom-blue">
                Don&apos;t have an account?{" "}
                <Link to="/signup" className="text-blue-600 hover:underline font-medium">
                  Sign up here
                </Link>
              </p>
            )}
            <p className="text-xs text-gray-600">
              Demo prototype: select any role and enter demo credentials to preview its dashboard.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
