import { useState, useEffect } from "react";
import AdminSidebar from "../../components/AdminSidebar";
import api from "../../services/api";

export default function ActivityLogs() {
  const username = sessionStorage.getItem("username") || "User";
  const role = sessionStorage.getItem("role") || "Admin";

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [actionFilter, setActionFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // PARSE DATE SAFELY TO LOCAL YYYY-MM-DD
  const toLocalDateString = (rawDate) => {
    if (!rawDate) return "";
    const normalized =
      typeof rawDate === "string" ? rawDate.replace(" ", "T") : rawDate;
    const parsed = new Date(normalized);
    if (Number.isNaN(parsed.getTime())) return "";
    return parsed.toLocaleDateString("en-CA");
  };

  // FETCH ACTIVITY LOGS FROM DATABASE
  const fetchLogs = async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const response = await api.get("/activity-logs");

      setLogs(response.data);
    } catch (error) {
      console.error("Fetch activity logs error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Failed to load activity logs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  // DISTINCT ACTION TYPES FOR FILTER DROPDOWN
  const actionOptions = [...new Set(logs.map((log) => log.action))];

  // FILTER LOGS
  const filteredLogs = logs.filter((log) => {
    const formattedId = `LOG-${String(log.id).padStart(3, "0")}`;

    const matchesSearch =
      `${formattedId} ${log.full_name || ""} ${log.username} ${log.action} ${log.details}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesRole =
      roleFilter === "All" || log.role === roleFilter;

    const matchesAction =
      actionFilter === "All" || log.action === actionFilter;

    const logDate = toLocalDateString(log.created_at || log.timestamp);

    const matchesStartDate = !startDate || (logDate && logDate >= startDate);
    const matchesEndDate = !endDate || (logDate && logDate <= endDate);

    return (
      matchesSearch &&
      matchesRole &&
      matchesAction &&
      matchesStartDate &&
      matchesEndDate
    );
  });

  const hasActiveFilters =
    searchTerm !== "" ||
    roleFilter !== "All" ||
    actionFilter !== "All" ||
    startDate !== "" ||
    endDate !== "";

  const handleClearFilters = () => {
    setSearchTerm("");
    setRoleFilter("All");
    setActionFilter("All");
    setStartDate("");
    setEndDate("");
  };

  return (
    <div className="flex min-h-screen bg-[#F4F1EA] font-['Fredoka'] text-[#1C1B18]">

      {/* SIDEBAR */}
      <AdminSidebar />

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1 p-8">

        {/* PAGE HEADER */}
        <div className="mb-8 flex items-center justify-between rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-6 shadow-[2px_2px_0_0_#1C1B18]">

          <div>
            <h1 className="text-3xl font-bold text-[#1C1B18]">
              Activity Logs
            </h1>

            <p className="mt-1 text-[#5C5A54]">
              Welcome back, {username}!
            </p>
          </div>

          <div className="text-right">
            <p className="font-semibold text-[#1C1B18]">
              {role}
            </p>

            <p className="text-sm text-[#5C5A54]">
              System Administrator
            </p>
          </div>

        </div>

        {/* LOGS SECTION */}
        <div className="rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-8 shadow-[2px_2px_0_0_#1C1B18]">

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-[#1C1B18]">
              System Activity History
            </h2>

            <p className="text-[#5C5A54]">
              Monitor user actions, account status, and system events across the application.
            </p>
          </div>

          {/* ERROR MESSAGE */}
          {errorMessage && (
            <div className="mb-5 rounded-lg border border-[#C2410C] bg-[#FDF0EB] p-4 text-[#C2410C]">
              {errorMessage}
            </div>
          )}

          {/* SUMMARY */}
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">

            <div className="rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-5 shadow-[2px_2px_0_0_#1C1B18]">
              <p className="text-sm text-[#5C5A54]">
                Total Logs
              </p>

              <h3 className="mt-2 text-2xl font-bold text-[#1C1B18]">
                {logs.length}
              </h3>
            </div>

            <div className="rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-5 shadow-[2px_2px_0_0_#1C1B18]">
              <p className="text-sm text-[#5C5A54]">
                Admin Actions
              </p>

              <h3 className="mt-2 text-2xl font-bold text-[#854D0E]">
                {logs.filter((item) => item.role === "Admin").length}
              </h3>
            </div>

            <div className="rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-5 shadow-[2px_2px_0_0_#1C1B18]">
              <p className="text-sm text-[#5C5A54]">
                Employee Actions
              </p>

              <h3 className="mt-2 text-2xl font-bold text-[#0F766E]">
                {logs.filter((item) => item.role === "Employee").length}
              </h3>
            </div>

          </div>


          {/* SEARCH & FILTER BAR */}
          <div className="mb-6 space-y-4 rounded-lg border-2 border-[#1C1B18] bg-[#EAE6DC] p-5">

            {/* ROW 1: SEARCH INPUT */}
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-[220px] flex-1">
                <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                  Search Logs
                </label>
                <input
                  type="text"
                  placeholder="Search log ID, name, user, or details..."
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

            {/* ROW 2: ROLE & ACTION DROPDOWNS */}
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

              {/* ACTION FILTER */}
              <div className="min-w-0">
                <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                  Action
                </label>
                <select
                  value={actionFilter}
                  onChange={(e) => setActionFilter(e.target.value)}
                  className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] px-3 py-2.5 text-sm text-[#1C1B18] focus:outline-none"
                >
                  <option value="All">All Actions</option>
                  {actionOptions.map((action) => (
                    <option key={action} value={action}>
                      {action}
                    </option>
                  ))}
                </select>
              </div>

            </div>

            {/* ROW 3: DATES ON THEIR OWN ROW */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

              {/* START DATE */}
              <div className="min-w-0">
                <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                  Date From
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
                  Date To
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

          {/* LOGS TABLE */}
          <div className="max-h-[450px] overflow-auto">
            <table className="w-full border-collapse text-left">

              <thead className="sticky top-0 z-10 bg-[#EAE6DC] text-[#5C5A54] shadow-[inset_0_-1px_0_black]">
                <tr>
                  <th className="p-4">Log ID</th>
                  <th className="p-4">Full Name</th>
                  <th className="p-4">Username</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Account Status</th>
                  <th className="p-4">Action</th>
                  <th className="p-4">Details</th>
                  <th className="p-4">Date & Time</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan="8"
                      className="p-6 text-center text-[#5C5A54]"
                    >
                      Loading activity logs...
                    </td>
                  </tr>
                ) : filteredLogs.length > 0 ? (
                  filteredLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="border-b border-[#D6D3CD] transition-colors hover:bg-[#F9F6EE]"
                    >
                      <td className="p-4 font-medium">
                        LOG-{String(log.id).padStart(3, "0")}
                      </td>

                      <td className="p-4 font-medium text-[#1C1B18]">
                        {log.full_name || "—"}
                      </td>

                      <td className="p-4 text-[#5C5A54]">
                        {log.username}
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-sm border px-2.5 py-1 text-xs font-semibold ${
                            log.role === "Admin"
                              ? "border-[#EAB308] bg-[#FEF5D6] text-[#854D0E]"
                              : "border-[#0F766E] bg-[#E6F4F1] text-[#0F766E]"
                          }`}
                        >
                          {log.role}
                        </span>
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-sm border px-2.5 py-1 text-xs font-semibold ${
                            log.user_status === "Active"
                              ? "border-[#0F766E] bg-[#E6F4F1] text-[#0F766E]"
                              : log.user_status === "Inactive"
                              ? "border-[#D6D3CD] bg-[#EAE6DC] text-[#5C5A54]"
                              : "border-[#C2410C] bg-[#FDF0EB] text-[#C2410C]"
                          }`}
                        >
                          {log.user_status || "Active"}
                        </span>
                      </td>

                      <td className="p-4 font-medium text-[#1C1B18]">
                        {log.action}
                      </td>

                      <td className="p-4 text-[#5C5A54]">
                        {log.details}
                      </td>

                      <td className="p-4 text-sm text-[#5C5A54]">
                        {log.timestamp}
                      </td>

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="8"
                      className="p-6 text-center text-[#5C5A54]"
                    >
                      No activity logs found.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>

          <p className="mt-4 text-sm text-[#5C5A54]">
            Showing {filteredLogs.length} log(s).
          </p>

        </div>

        {/* FOOTER */}
        <div className="mt-8 rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-4 text-center shadow-[2px_2px_0_0_#1C1B18]">
          <p className="text-sm text-[#5C5A54]">
            Management System © 2026. All Rights Reserved.
          </p>
        </div>

      </main>
    </div>
  );
}