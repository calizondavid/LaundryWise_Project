import { useState, useEffect } from "react";
import AdminSidebar from "../../components/AdminSidebar";
import api from "../../services/api";

export default function UserManagement() {
  const username = sessionStorage.getItem("username") || "User";
  const role = sessionStorage.getItem("role") || "Admin";

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);

  // SEARCH & FILTER STATES
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [newUser, setNewUser] = useState({
    name: "",
    username: "",
    password: "",
    role: "Employee",
  });

  // PARSE DATE SAFELY
  const parseDate = (rawDate) => {
    if (!rawDate) return null;
    const normalized =
      typeof rawDate === "string" ? rawDate.replace(" ", "T") : rawDate;
    const parsed = new Date(normalized);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  };

  // FORMAT DATE FOR DISPLAY
  const formatDate = (rawDate, fallback = "—") => {
    const parsed = parseDate(rawDate);
    if (!parsed) return rawDate ? String(rawDate) : fallback;
    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  };

  // FETCH USERS FROM DATABASE
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/users");

      setUsers(response.data.users);
    } catch (error) {
      console.error("Get users error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to retrieve users."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ADD NEW USER
  const handleAddUser = async (e) => {
    e.preventDefault();

    try {
      const response = await api.post("/users", newUser);

      const createdUser = {
        actions_logged: 0,
        last_active: null,
        created_at: new Date().toISOString(),
        ...response.data.user,
      };

      setUsers((previousUsers) => [
        createdUser,
        ...previousUsers,
      ]);

      setNewUser({
        name: "",
        username: "",
        password: "",
        role: "Employee",
      });

      setShowForm(false);

      alert("User added successfully!");
    } catch (error) {
      console.error("Add user error:", error);

      alert(
        error.response?.data?.message ||
          "Unable to add user."
      );
    }
  };

  // ACTIVATE OR DEACTIVATE USER
  const handleToggleStatus = async (id) => {
    const selectedUser = users.find((user) => user.id === id);

    if (!selectedUser) {
      return;
    }

    const newStatus =
      selectedUser.status === "Active" ? "Inactive" : "Active";

    try {
      await api.patch(`/users/${id}/status`, {
        status: newStatus,
      });

      setUsers((previousUsers) =>
        previousUsers.map((user) =>
          user.id === id
            ? {
                ...user,
                status: newStatus,
              }
            : user
        )
      );

      alert(`User ${newStatus.toLowerCase()} successfully!`);
    } catch (error) {
      console.error("Update status error:", error);

      alert(
        error.response?.data?.message ||
          "Unable to update user status."
      );
    }
  };

  // DELETE USER
  const handleDeleteUser = async (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await api.delete(`/users/${id}`);

        setUsers((previousUsers) =>
          previousUsers.filter((user) => user.id !== id)
        );

        alert("User deleted successfully!");
      } catch (error) {
        console.error("Delete user error:", error);

        alert(
          error.response?.data?.message ||
            "Unable to delete user."
        );
      }
    }
  };

  // CLEAR ALL FILTERS
  const hasActiveFilters =
    searchTerm !== "" ||
    roleFilter !== "All" ||
    statusFilter !== "All" ||
    startDate !== "" ||
    endDate !== "";

  const handleClearFilters = () => {
    setSearchTerm("");
    setRoleFilter("All");
    setStatusFilter("All");
    setStartDate("");
    setEndDate("");
  };

  // FILTER USERS BY SEARCH, ROLE, STATUS, AND DATE CREATED RANGE
  const filteredUsers = users.filter((user) => {
    const matchesSearch = `${user.id} ${user.name} ${user.username}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesRole =
      roleFilter === "All" || user.role === roleFilter;

    const matchesStatus =
      statusFilter === "All" || user.status === statusFilter;

    const createdDate = parseDate(user.created_at);

    const matchesStartDate =
      !startDate ||
      (createdDate && createdDate >= new Date(`${startDate}T00:00:00`));

    const matchesEndDate =
      !endDate ||
      (createdDate && createdDate <= new Date(`${endDate}T23:59:59.999`));

    return (
      matchesSearch &&
      matchesRole &&
      matchesStatus &&
      matchesStartDate &&
      matchesEndDate
    );
  });

  return (
    <div className="flex min-h-screen bg-[#F4F1EA] font-['Fredoka'] text-[#1C1B18]">

      {/* SIDEBAR */}
      <AdminSidebar />

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1 p-8">

        <div className="mb-8 flex items-center justify-between rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-6 shadow-[2px_2px_0_0_#1C1B18]">

          <div>
            <h1 className="text-3xl font-bold text-[#1C1B18]">
              User Management
            </h1>

            <p className="mt-1 text-[#5C5A54]">
              Welcome back, {username}!
            </p>
          </div>

          <div className="text-right">
            <p className="font-semibold text-[#1C1B18]">{role}</p>
            <p className="text-sm text-[#5C5A54]">
              System Administrator
            </p>
          </div>

        </div>

        <div className="rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-8 shadow-[2px_2px_0_0_#1C1B18]">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

            <div>
              <h2 className="text-2xl font-bold text-[#1C1B18]">
                System Users
              </h2>

              <p className="text-[#5C5A54]">
                Manage employee accounts and access.
              </p>
            </div>

            <button
              onClick={() => setShowForm(!showForm)}
              className="rounded-lg border-2 border-[#1C1B18] bg-[#0F766E] px-5 py-3 font-semibold text-[#FFFDF9] shadow-[2px_2px_0_0_#1C1B18] transition-colors hover:bg-[#115E59]"
            >
              + Add User
            </button>

          </div>

          {/* ADD USER FORM */}
          {showForm && (
            <form
              onSubmit={handleAddUser}
              className="mb-6 rounded-lg border-2 border-[#1C1B18] bg-[#FBF3D5] p-6 shadow-[2px_2px_0_0_#1C1B18]"
            >

              <h3 className="mb-4 text-lg font-bold text-[#1C1B18]">
                Add New User
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={newUser.name}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      name: e.target.value,
                    })
                  }
                  className="rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-3 text-[#1C1B18] placeholder-[#5C5A54] focus:outline-none"
                />

                <input
                  type="text"
                  required
                  placeholder="Username"
                  value={newUser.username}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      username: e.target.value,
                    })
                  }
                  className="rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-3 text-[#1C1B18] placeholder-[#5C5A54] focus:outline-none"
                />

                <input
                  type="password"
                  required
                  minLength="8"
                  placeholder="Password (at least 8 characters)"
                  value={newUser.password}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      password: e.target.value,
                    })
                  }
                  className="rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-3 text-[#1C1B18] placeholder-[#5C5A54] focus:outline-none"
                />

                <select
                  value={newUser.role}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      role: e.target.value,
                    })
                  }
                  className="rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-3 text-[#1C1B18] focus:outline-none"
                >
                  <option value="Employee">Employee</option>
                  <option value="Admin">Admin</option>
                </select>

              </div>

              <p className="mt-3 text-sm text-[#5C5A54]">
                Passwords are securely hashed before they are stored in the database.
              </p>

              <div className="mt-4 flex gap-3">

                <button
                  type="submit"
                  className="rounded-lg border-2 border-[#1C1B18] bg-[#0F766E] px-5 py-2 font-semibold text-[#FFFDF9] shadow-[2px_2px_0_0_#1C1B18] transition-colors hover:bg-[#115E59]"
                >
                  Add User
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border-2 border-[#1C1B18] bg-[#EAE6DC] px-5 py-2 font-semibold text-[#1C1B18] transition-colors hover:bg-[#DDD7C8]"
                >
                  Cancel
                </button>

              </div>

            </form>
          )}

          {/* SEARCH & FILTER BAR */}
          <div className="mb-6 space-y-4 rounded-lg border-2 border-[#1C1B18] bg-[#EAE6DC] p-5">

            {/* ROW 1: SEARCH INPUT */}
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-[220px] flex-1">
                <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                  Search User
                </label>
                <input
                  type="text"
                  placeholder="Search ID, name, or username..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] px-3 py-2.5 text-sm text-[#1C1B18] placeholder-[#5C5A54] focus:outline-none"
                />
              </div>

              {/* CLEAR FILTERS */}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="rounded-lg border border-[#1C1B18] bg-[#EAE6DC] px-3.5 py-2.5 text-sm font-semibold text-[#1C1B18] transition-colors hover:bg-[#DDD7C8]"
                >
                  Clear Filters
                </button>
              )}
            </div>

            {/* ROW 2: ROLE & STATUS DROPDOWNS */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

              {/* ROLE FILTER */}
              <div className="min-w-0">
                <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                  Role
                </label>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] px-3 py-2.5 text-sm text-[#1C1B18] focus:outline-none"
                >
                  <option value="All">All Roles</option>
                  <option value="Admin">Admin</option>
                  <option value="Employee">Employee</option>
                </select>
              </div>

              {/* STATUS FILTER */}
              <div className="min-w-0">
                <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] px-3 py-2.5 text-sm text-[#1C1B18] focus:outline-none"
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

            </div>

            {/* ROW 3: DATES ON THEIR OWN ROW */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

              {/* START DATE */}
              <div className="min-w-0">
                <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                  Created From
                </label>
                <input
                  type="date"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] px-3 py-2 text-sm text-[#1C1B18] focus:outline-none"
                />
              </div>

              {/* END DATE */}
              <div className="min-w-0">
                <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                  Created To
                </label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] px-3 py-2 text-sm text-[#1C1B18] focus:outline-none"
                />
              </div>

            </div>

          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <p className="mb-4 rounded-lg border border-[#C2410C] bg-[#FDF0EB] p-3 text-[#C2410C]">
              {error}
            </p>
          )}

          <div className="max-h-[450px] overflow-x-auto overflow-y-auto">

            <table className="w-full text-left">

              <thead className="sticky top-0 z-10 bg-[#EAE6DC] text-[#5C5A54] shadow-[inset_0_-1px_0_black]">
                <tr>
                  <th className="p-4">User ID</th>
                  <th className="p-4">Full Name</th>
                  <th className="p-4">Username</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions Logged</th>
                  <th className="p-4">Last Active</th>
                  <th className="p-4">Date Created</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (
                  <tr>
                    <td
                      colSpan="9"
                      className="p-6 text-center text-[#5C5A54]"
                    >
                      Loading users...
                    </td>
                  </tr>
                ) : filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-[#D6D3CD] transition-colors hover:bg-[#F9F6EE]"
                    >
                      <td className="p-4">{user.id}</td>

                      <td className="p-4 font-medium">{user.name}</td>

                      <td className="p-4">{user.username}</td>

                      <td className="p-4">{user.role}</td>

                      <td className="p-4">
                        <span
                          className={`rounded-sm border px-2.5 py-1 text-xs font-semibold ${
                            user.status === "Active"
                              ? "border-[#0F766E] bg-[#E6F4F1] text-[#0F766E]"
                              : "border-[#D6D3CD] bg-[#EAE6DC] text-[#5C5A54]"
                          }`}
                        >
                          {user.status}
                        </span>
                      </td>

                      <td className="p-4 font-medium">
                        {Number(user.actions_logged || 0)}
                      </td>

                      <td className="p-4 text-sm text-[#5C5A54]">
                        {formatDate(user.last_active, "No activity yet")}
                      </td>

                      <td className="p-4 text-sm text-[#5C5A54]">
                        {formatDate(user.created_at)}
                      </td>

                      <td className="p-4">
                        <div className="flex gap-2">

                          <button
                            onClick={() => handleToggleStatus(user.id)}
                            className="rounded-lg border border-[#1C1B18] bg-[#EAB308] px-3 py-2 text-sm font-medium text-[#1C1B18] transition-colors hover:bg-[#CA8A04]"
                          >
                            {user.status === "Active" ? "Deactivate" : "Activate"}
                          </button>

                          <button
                            onClick={() => handleDeleteUser(user.id)}
                            className="rounded-lg border border-[#1C1B18] bg-[#C2410C] px-3 py-2 text-sm font-medium text-[#FFFDF9] transition-colors hover:bg-[#9A3412]"
                          >
                            Delete
                          </button>

                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="9"
                      className="p-6 text-center text-[#5C5A54]"
                    >
                      No users found.
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

          <p className="mt-4 text-sm text-[#5C5A54]">
            Total Users: {filteredUsers.length}
          </p>

        </div>

        <div className="mt-8 rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-4 text-center shadow-[2px_2px_0_0_#1C1B18]">
          <p className="text-sm text-[#5C5A54]">
            Management System © 2026. All Rights Reserved.
          </p>
        </div>

      </main>
    </div>
  );
}