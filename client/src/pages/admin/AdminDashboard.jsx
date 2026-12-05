import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "../../components/AdminSidebar";
import api from "../../services/api";


const AdminDashboard = () => {
  const navigate = useNavigate();

  const username = sessionStorage.getItem("username");
  const role = sessionStorage.getItem("role");

  const [dateFilter, setDateFilter] = useState("Today");

  // DASHBOARD SUMMARY
  const [summary, setSummary] = useState({
    revenue: 0,
    profit: 0,
    transactions: 0,
    customers: 0,
    pendingOrders: 0,
  });

  // RECENT TRANSACTIONS
  const [recentTransactions, setRecentTransactions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH DASHBOARD DATA
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/dashboard", {
          params: {
            dateFilter: dateFilter,
          },
        });

        setSummary({
          revenue: Number(response.data.summary.revenue),
          profit: Number(response.data.summary.profit),
          transactions: Number(response.data.summary.transactions),
          customers: Number(response.data.summary.customers),
          pendingOrders: Number(response.data.summary.pendingOrders),
        });

        setRecentTransactions(response.data.recentTransactions);

      } catch (error) {
        console.error("Dashboard error:", error);

        setError(
          error.response?.data?.message ||
          "Unable to load dashboard information."
        );

      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [dateFilter]);

  // NAVIGATION FUNCTIONS
  const CustomerManagement = () => navigate("/CustomerManagement");
  const NewTransaction = () => navigate("/NewLaundryTransaction");
  const TransactionRecords = () => navigate("/TransactionRecords");
  const Reports = () => navigate("/Reports");

  return (
    <div className="flex min-h-screen bg-[#F4F1EA] font-['Fredoka']">

      {/* SIDEBAR */}
      <AdminSidebar />

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1 p-8">

        {/* HEADER */}
        <div className="mb-8 flex items-center justify-between rounded-lg bg-[#FFFDF9] border-2 border-black p-6 shadow-[2px_2px_0_0]">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Dashboard
            </h1>

            <p className="mt-1 text-gray-500">
              Welcome back, {username}!
            </p>
          </div>

          <div className="text-right">
            <p className="font-semibold text-gray-800">{role}</p>
            <p className="text-sm text-gray-500">System User</p>
          </div>
        </div>

        <div>

          {/* BUSINESS OVERVIEW */}
          <div className="mb-6 flex items-center justify-between">

            <h2 className="text-xl font-bold text-gray-800">
              Business Overview
            </h2>

            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="rounded-lg border border-2 bg-[#FFFDF9] px-4 py-2"
            >
              <option value="Today">Today</option>
              <option value="This Week">This Week</option>
              <option value="This Month">This Month</option>
              <option value="This Year">This Year</option>
              <option value="All Time">All Time</option>
            </select>

          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="mb-4 rounded-lg bg-red-100 p-4 text-red-700">
              {error}
            </div>
          )}

          {/* SUMMARY CARDS */}
          <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-2">

            {/* REVENUE */}
            <div className="rounded-lg bg-[#FFFDF9] border-2 border-black p-5 shadow-[2px_2px_0_0]">
              <p className="text-sm">Revenue</p>
              <h3 className="mt-2 text-2xl font-bold">
                {loading
                  ? "Loading..."
                  : `₱${summary.revenue.toLocaleString("en-PH", {
                      minimumFractionDigits: 2,
                    })}`}
              </h3>
            </div>

            {/* PROFIT */}
            <div className="rounded-lg bg-[#FFFDF9] border-2 border-black p-5 shadow-[2px_2px_0_0]">
              <p className="text-sm">Profit</p>
              <h3 className="mt-2 text-2xl font-bold">
                {loading
                  ? "Loading..."
                  : `₱${summary.profit.toLocaleString("en-PH", {
                      minimumFractionDigits: 2,
                    })}`}
              </h3>
            </div>

            {/* TRANSACTIONS */}
            <div className="rounded-lg bg-[#FFFDF9] border-2 border-black p-5 shadow-[2px_2px_0_0]">
              <p className="text-sm">Transactions</p>
              <h3 className="mt-2 text-2xl font-bold">
                {loading ? "Loading..." : summary.transactions}
              </h3>
            </div>

            {/* CUSTOMERS */}
            <div className="rounded-lg bg-[#FFFDF9] border-2 border-black p-5 shadow-[2px_2px_0_0]">
              <p className="text-sm">Customers</p>
              <h3 className="mt-2 text-2xl font-bold">
                {loading ? "Loading..." : summary.customers}
              </h3>
            </div>

            {/* PENDING ORDERS */}
            <div className="rounded-lg bg-[#FFFDF9] md:col-span-2 border-2 border-black p-5 shadow-[2px_2px_0_0]">
              <p className="text-sm">Pending Orders</p>
              <h3 className="mt-2 text-2xl font-bold">
                {loading ? "Loading..." : summary.pendingOrders}
              </h3>
            </div>

          </div>

          {/* RECENT TRANSACTIONS */}
          <div className="mb-8 rounded-lg bg-[#FFFDF9] p-6 border-2 border-black shadow-[2px_2px_0_0]">

            <div className="mb-4 flex items-center justify-between">

              <h2 className="text-lg font-bold text-gray-800">
                Recent Transactions
              </h2>

              <button
                onClick={TransactionRecords}
                className="rounded-lg bg-[#0F766E] border-2 border-black shadow-[2px_2px_0_0_black] px-4 py-2 text-white"
              >
                View All
              </button>

            </div>

            <div className="overflow-x-auto">

              <table className="w-full text-left">

                <thead>
                  <tr className="border-b text-gray-600">
                    <th className="p-4">Transaction ID</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Payment Status</th>
                  </tr>
                </thead>

                <tbody>

                  {recentTransactions.map((transaction) => (
                    <tr key={transaction.id} className="border-b">

                      <td className="p-4">
                        {transaction.id}
                      </td>

                      <td className="p-4">
                        {transaction.customer}
                      </td>

                      <td className="p-4">
                        ₱{Number(transaction.amount).toLocaleString("en-PH", {
                          minimumFractionDigits: 2,
                        })}
                      </td>

                      <td className="p-4">
                        {transaction.status === "paid" ? "Paid" : "Pending"}
                      </td>

                    </tr>
                  ))}

                  {!loading && recentTransactions.length === 0 && (
                    <tr>
                      <td colSpan="4" className="p-4 text-center text-gray-500">
                        No transactions found.
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>

            </div>

          </div>

          {/* QUICK ACCESS */}
          <div className="rounded-lg bg-white p-6 border-2 border-black shadow-[2px_2px_0_0]">

            <h2 className="mb-4 text-lg font-bold text-gray-800">
              Quick Access
            </h2>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

              <button
                onClick={NewTransaction}
                className="rounded-lg border-2 border-black bg-[#0F766E] px-4 py-3 text-white hover:bg-[#115E59]"
              >
                + New Transaction
              </button>

              <button
                onClick={CustomerManagement}
                className="rounded-lg border-2 border-black bg-[#EAB308] px-4 py-3 text-white hover:bg-[#CA8A04]"
              >
                Customer Management
              </button>

              <button
                onClick={Reports}
                className="rounded-lg border-2 border-black bg-[#C2410C] px-4 py-3 text-white hover:bg-[#9A3412]"
              >
                View Reports
              </button>

            </div>

          </div>

        </div>

        {/* FOOTER */}
        <footer className="mt-8 rounded-lg bg-[#FFFDF9] p-4 text-center shadowmt-8 rounded-lg border-2 border-black bg-[#FFFDF9] p-4 text-center shadow-[2px_2px_0_0]">
          Management System © 2026. All Rights Reserved.
        </footer>

      </main>

    </div>
  );
};

export default AdminDashboard;