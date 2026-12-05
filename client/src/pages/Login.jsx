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

    <div className="min-h-screen bg-[#F4F1EA] flex items-center justify-center px-4">

      <div className="w-full max-w-md bg-[#FFFDF9] border-2 rounded-2xl p-8 shadow-[5px_5px_0_0] font-['Fredoka']">

        {/* Logo and Title */}
        <div className="text-center mb-8">

          <h1 className="text-5xl font-bold text-black">
            Welcome Back!
          </h1>

          <p className="text-gray-700 mt-2">
            Laundry Shop Management System
          </p>

        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin}>

          {/* Username */}
          <div className="mb-4">

            <label className="block mb-2 text-white">
              Username
            </label>

            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg"
            />

          </div>

          {/* Password */}
          <div className="mb-4">

            <label className="block mb-2 text-white">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg"
            />

          </div>

          {/* Error Message */}
          {error && (

            <p className="text-red-500 text-sm mb-4">
              {error}
            </p>

          )}

          {/* Login Button */}
          <button
            type="submit"
            className="w-full bg-[#0F766E] shadow-[2px_2px_0_0] shadow-black hover:bg-[#ff8c42] border-2 border-black text-white font-semibold py-3 rounded-lg"
          >
            Login
          </button>

        </form>

        {/* Footer */}
        <p className="text-center text-sm text-gray-400 mt-8">
          © 2026 LaundryWise. All rights reserved.
        </p>

      </div>

    </div>

  );

}

export default Login;
