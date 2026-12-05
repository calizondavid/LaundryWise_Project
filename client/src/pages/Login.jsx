import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();

    setError("");

    if (username.trim() === "" || password === "") {
      setError("Please enter your username and password.");
      return;
    }

    try {
      setLoading(true);

      // Send login details to the backend
      const response = await api.post("/auth/login", {
        username: username.trim(),
        password: password,
      });

      const { token, user } = response.data;

      // Save login information
      sessionStorage.setItem("token", token);
      sessionStorage.setItem("isLoggedIn", "true");
      sessionStorage.setItem("username", user.username);
      sessionStorage.setItem("role", user.role);

      // Redirect based on user role
      if (user.role === "admin") {
        navigate("/AdminDashboard", { replace: true });
      } else if (user.role === "employee") {
        navigate("/EmployeeDashboard", { replace: true });
      } else {
        setError("Invalid user role.");
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to connect to the server. Please try again."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F1EA] px-4 font-['Fredoka'] text-[#1C1B18]">
      <div className="w-full max-w-md rounded-2xl border-2 border-[#1C1B18] bg-[#FFFDF9] p-8 shadow-[5px_5px_0_0_#1C1B18]">

        {/* Logo and Title */}
        <div className="mb-8 text-center">
          <h1 className="text-5xl font-bold text-[#1C1B18]">
            Welcome Back!
          </h1>

          <p className="mt-2 text-[#5C5A54]">
            Laundry Shop Management System
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin}>

          {/* Username */}
          <div className="mb-4">
            <label className="mb-1.5 block text-sm font-semibold text-[#1C1B18]">
              Username
            </label>

            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] px-4 py-3 text-sm text-[#1C1B18] placeholder-[#5C5A54] focus:outline-none"
            />
          </div>

          {/* Password */}
          <div className="mb-4">
            <label className="mb-1.5 block text-sm font-semibold text-[#1C1B18]">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] px-4 py-3 text-sm text-[#1C1B18] placeholder-[#5C5A54] focus:outline-none"
            />
          </div>

          {/* Error Message */}
          {error && (
            <p className="mb-4 text-sm text-[#C2410C]">
              {error}
            </p>
          )}

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg border-2 border-[#1C1B18] bg-[#0F766E] py-3 font-semibold text-[#FFFDF9] shadow-[2px_2px_0_0_#1C1B18] transition-colors hover:bg-[#115E59] disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        {/* Footer */}
        <p className="mt-8 text-center text-sm text-[#5C5A54]">
          © 2026 LaundryWise. All rights reserved.
        </p>

      </div>
    </div>
  );
}

export default Login;