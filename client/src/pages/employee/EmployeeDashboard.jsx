import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import EmployeeSidebar from "../../components/EmployeeSidebar";
import api from "../../services/api";

const EmployeeDashboard = () => {
  const navigate = useNavigate();

  const username = sessionStorage.getItem("username") || "User";
  const role = sessionStorage.getItem("role") || "Employee";

  const [dateFilter, setDateFilter] = useState("Today");

  const [orders, setOrders] = useState([]);
  const [customerCount, setCustomerCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const orderStatuses = [
    { value: "pending", label: "Pending" },
    { value: "washing", label: "Washing" },
    { value: "drying", label: "Drying" },
    { value: "ready", label: "Ready for Pickup" },
    { value: "completed", label: "Completed" },
  ];

  const getStatusLabel = (statusValue) => {
    const found = orderStatuses.find((item) => item.value === statusValue);
    return found ? found.label : statusValue;
  };

  const toLocalDateString = (rawDate) => {
    if (!rawDate) return "";
    const normalized =
      typeof rawDate === "string" ? rawDate.replace(" ", "T") : rawDate;
    const parsed = new Date(normalized);
    if (Number.isNaN(parsed.getTime())) return "";
    return parsed.toLocaleDateString("en-CA");
  };

  // MATCHES MYSQL YEARWEEK(date, 1) (MONDAY - SUNDAY)
  const isInCurrentWeek = (dateStr, now) => {
    if (!dateStr) return false;
    const [y, m, d] = dateStr.split("-").map(Number);
    const target = new Date(y, m - 1, d);
    const dayOfWeek = (now.getDay() + 6) % 7;
    const startOfWeek = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - dayOfWeek
    );
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    return target >= startOfWeek && target <= endOfWeek;
  };

  // FETCH TRANSACTIONS AND CUSTOMERS
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const [transactionsRes, customersRes] = await Promise.all([
          api.get("/transactions"),
          api.get("/transactions/customers"),
        ]);

        const formattedOrders = (transactionsRes.data || []).map((item) => ({
          rawId: item.id,
          id: `ORD-${String(item.id).padStart(3, "0")}`,
          customer: item.customer_name,
          contactNumber: item.contact_number || "—",
          amount: Number(item.total_amount || 0),
          payment: item.payment_status === "paid" ? "Paid" : "Pending",
          status: item.order_status || "pending",
          createdAt: item.created_at,
          date: item.date,
        }));

        const uniqueCustomers = new Set(
          (customersRes.data || []).map((c) => c.customer_id ?? c.id)
        );

        setOrders(formattedOrders);
        setCustomerCount(uniqueCustomers.size);
      } catch (err) {
        console.error("Dashboard error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load dashboard information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const now = new Date();
  const todayStr = now.toLocaleDateString("en-CA");

  const filteredOrders = orders.filter((order) => {
    const orderDate = toLocalDateString(order.createdAt || order.date);

    if (dateFilter === "All Time") return true;
    if (dateFilter === "Today") return orderDate === todayStr;
    if (dateFilter === "This Week") return isInCurrentWeek(orderDate, now);
    if (dateFilter === "This Month") {
      return orderDate.startsWith(todayStr.slice(0, 7));
    }
    if (dateFilter === "This Year") {
      return orderDate.startsWith(todayStr.slice(0, 4));
    }
    return true;
  });

  const inProgressOrders = filteredOrders.filter((order) =>
    ["pending", "washing", "drying"].includes(order.status)
  ).length;

  const readyForPickup = filteredOrders.filter(
    (order) => order.status === "ready"
  ).length;

  const recentOrders = filteredOrders.slice(0, 5);

  // NAVIGATION FUNCTIONS
  const NewTransaction = () => navigate("/EmployeeNewLaundryTransaction");
  const OrderStatus = () => navigate("/EmployeeOrderStatus");
  const TransactionRecords = () => navigate("/EmployeeTransactionRecords");

  return (
    <div className="flex min-h-screen bg-[#F4F1EA] font-['Fredoka']">

      {/* SIDEBAR */}
      <EmployeeSidebar />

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
              className="rounded-lg border-2 border-black bg-[#FFFDF9] px-4 py-2"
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

            {/* TODAY'S ORDERS */}
            <div className="rounded-lg bg-[#FFFDF9] border-2 border-black p-5 shadow-[2px_2px_0_0]">
              <p className="text-sm">
                {dateFilter === "Today" ? "Today's Orders" : `${dateFilter} Orders`}
              </p>
              <h3 className="mt-2 text-2xl font-bold">
                {loading ? "Loading..." : filteredOrders.length}
              </h3>
            </div>

            {/* IN PROGRESS */}
            <div className="rounded-lg bg-[#FFFDF9] border-2 border-black p-5 shadow-[2px_2px_0_0]">
              <p className="text-sm">In Progress</p>
              <h3 className="mt-2 text-2xl font-bold">
                {loading ? "Loading..." : inProgressOrders}
              </h3>
            </div>

            {/* READY FOR PICKUP */}
            <div className="rounded-lg bg-[#FFFDF9] border-2 border-black p-5 shadow-[2px_2px_0_0]">
              <p className="text-sm">Ready for Pickup</p>
              <h3 className="mt-2 text-2xl font-bold">
                {loading ? "Loading..." : readyForPickup}
              </h3>
            </div>

            {/* TOTAL CUSTOMERS */}
            <div className="rounded-lg bg-[#FFFDF9] border-2 border-black p-5 shadow-[2px_2px_0_0]">
              <p className="text-sm">Total Customers</p>
              <h3 className="mt-2 text-2xl font-bold">
                {loading ? "Loading..." : customerCount}
              </h3>
            </div>

          </div>

          {/* RECENT LAUNDRY ORDERS */}
          <div className="mb-8 rounded-lg bg-[#FFFDF9] p-6 border-2 border-black shadow-[2px_2px_0_0]">

            <div className="mb-4 flex items-center justify-between">

              <h2 className="text-lg font-bold text-gray-800">
                Recent Transactions
              </h2>

              <button
                onClick={OrderStatus}
                className="rounded-lg bg-[#0F766E] border-2 border-black shadow-[2px_2px_0_0_black] px-4 py-2 text-white hover:bg-[#115E59]"
              >
                View All
              </button>

            </div>

            <div className="overflow-x-auto">

              <table className="w-full text-left">

                <thead>
                  <tr className="border-b text-gray-600">
                    <th className="p-4">Order ID</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Contact Number</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Payment</th>
                    <th className="p-4">Order Status</th>
                    <th className="p-4">Date</th>
                  </tr>
                </thead>

                <tbody>

                  {recentOrders.map((order) => (
                    <tr key={order.rawId} className="border-b">

                      <td className="p-4">
                        {order.id}
                      </td>

                      <td className="p-4">
                        {order.customer}
                      </td>

                      <td className="p-4">
                        {order.contactNumber}
                      </td>

                      <td className="p-4">
                        ₱{order.amount.toLocaleString("en-PH", {
                          minimumFractionDigits: 2,
                        })}
                      </td>

                      <td className="p-4">
                        {order.payment}
                      </td>

                      <td className="p-4">
                        {getStatusLabel(order.status)}
                      </td>

                      <td className="p-4">
                        {order.date}
                      </td>

                    </tr>
                  ))}

                  {!loading && recentOrders.length === 0 && (
                    <tr>
                      <td colSpan="7" className="p-4 text-center text-gray-500">
                        No orders found.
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
                + New Laundry Transaction
              </button>

              <button
                onClick={OrderStatus}
                className="rounded-lg border-2 border-black bg-[#EAB308] px-4 py-3 text-white hover:bg-[#CA8A04]"
              >
                Update Order Status
              </button>

              <button
                onClick={TransactionRecords}
                className="rounded-lg border-2 border-black bg-[#C2410C] px-4 py-3 text-white hover:bg-[#9A3412]"
              >
                View Transaction Records
              </button>

            </div>

          </div>

        </div>

        {/* FOOTER */}
        <footer className="mt-8 rounded-lg border-2 border-black bg-[#FFFDF9] p-4 text-center shadow-[2px_2px_0_0]">
          Management System © 2026. All Rights Reserved.
        </footer>

      </main>

    </div>
  );
};

export default EmployeeDashboard;