import { useState, useEffect } from "react";
import EmployeeSidebar from "../../components/EmployeeSidebar";
import api from "../../services/api";

export default function OrderStatus() {
  const username = sessionStorage.getItem("username") || "User";
  const role = sessionStorage.getItem("role") || "Employee";

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [periodFilter, setPeriodFilter] = useState("Today");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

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

  // PARSE DATE SAFELY TO LOCAL YYYY-MM-DD
  const toLocalDateString = (rawDate) => {
    if (!rawDate) return "";
    const normalized =
      typeof rawDate === "string" ? rawDate.replace(" ", "T") : rawDate;
    const parsed = new Date(normalized);
    if (Number.isNaN(parsed.getTime())) return "";
    return parsed.toLocaleDateString("en-CA");
  };

  // FETCH ORDERS FROM DATABASE
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const response = await api.get("/transactions");

      const formattedOrders = response.data.map((item) => ({
        rawId: item.id,
        id: `ORD-${String(item.id).padStart(3, "0")}`,
        customer: item.customer_name,
        contactNumber: item.contact_number || "—",
        amount: Number(item.total_amount || 0),
        payment: item.payment_status === "paid" ? "Paid" : "Pending",
        createdAt: item.created_at,
        date: item.date,
        status: item.order_status || "pending",
      }));

      setOrders(formattedOrders);
    } catch (error) {
      console.error("Fetch orders error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Failed to load orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (rawId, newStatus) => {
    try {
      setErrorMessage("");

      await api.patch(`/transactions/${rawId}/status`, {
        order_status: newStatus,
      });

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.rawId === rawId
            ? { ...order, status: newStatus }
            : order
        )
      );
    } catch (error) {
      console.error("Update order status error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Failed to update order status."
      );
    }
  };

  const hasActiveFilters =
    searchTerm !== "" ||
    statusFilter !== "All" ||
    paymentFilter !== "All" ||
    periodFilter !== "Today" ||
    startDate !== "" ||
    endDate !== "";

  const handleClearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setPaymentFilter("All");
    setPeriodFilter("Today");
    setStartDate("");
    setEndDate("");
  };

  const todayStr = new Date().toLocaleDateString("en-CA");

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      `${order.id} ${order.customer} ${order.contactNumber}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || order.status === statusFilter;

    const matchesPayment =
      paymentFilter === "All" || order.payment === paymentFilter;

    const orderDate = toLocalDateString(order.createdAt || order.date);

    const matchesPeriod =
      periodFilter === "All Time" ||
      (periodFilter === "Today" && orderDate === todayStr) ||
      (periodFilter === "This Month" &&
        orderDate.startsWith(todayStr.slice(0, 7))) ||
      (periodFilter === "This Year" &&
        orderDate.startsWith(todayStr.slice(0, 4)));

    const matchesStartDate = !startDate || (orderDate && orderDate >= startDate);
    const matchesEndDate = !endDate || (orderDate && orderDate <= endDate);

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPayment &&
      matchesPeriod &&
      matchesStartDate &&
      matchesEndDate
    );
  });

  const getStatusStyle = (status) => {
    switch (status) {
      case "pending":
        return "bg-[#FDF0EB] text-[#C2410C] border-2 border-[#C2410C]";

      case "washing":
        return "bg-[#E6F4F1] text-[#0F766E] border-2 border-[#0F766E]";

      case "drying":
        return "bg-[#FEF5D6] text-[#854D0E] border-2 border-[#EAB308]";

      case "ready":
        return "bg-[#0F766E] text-[#FFFDF9] border-2 border-[#1C1B18]";

      case "completed":
        return "bg-[#EAE6DC] text-[#5C5A54] border-2 border-[#D6D3CD]";

      default:
        return "bg-[#EAE6DC] text-[#5C5A54] border-2 border-[#D6D3CD]";
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F4F1EA] font-['Fredoka'] text-[#1C1B18]">

      {/* SIDEBAR */}
      <EmployeeSidebar />

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1 p-8">

        {/* HEADER */}
        <div className="mb-8 flex items-center justify-between rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-6 shadow-[2px_2px_0_0_#1C1B18]">
          <div>
            <h1 className="text-3xl font-bold text-[#1C1B18]">
              Order Status
            </h1>

            <p className="mt-1 text-[#5C5A54]">
              Welcome back, {username}!
            </p>
          </div>

          <div className="text-right">
            <p className="font-semibold text-[#1C1B18]">{role}</p>
            <p className="text-sm text-[#5C5A54]">System User</p>
          </div>
        </div>

        {/* PAGE CONTENT */}
        <div className="rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-8 shadow-[2px_2px_0_0_#1C1B18]">

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-[#1C1B18]">
              Laundry Order Monitoring
            </h2>

            <p className="text-[#5C5A54]">
              Monitor and update the progress of customer laundry orders.
            </p>
          </div>

          {/* ERROR MESSAGE */}
          {errorMessage && (
            <div className="mb-5 rounded-lg border border-[#C2410C] bg-[#FDF0EB] p-4 text-[#C2410C]">
              {errorMessage}
            </div>
          )}

          {/* ORDER SUMMARY */}
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">

            <div className="rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-5 shadow-[2px_2px_0_0_#1C1B18]">
              <p className="text-sm text-[#5C5A54]">Total Orders</p>
              <h3 className="mt-2 text-2xl font-bold text-[#1C1B18]">
                {orders.length}
              </h3>
            </div>

            <div className="rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-5 shadow-[2px_2px_0_0_#1C1B18]">
              <p className="text-sm text-[#5C5A54]">In Progress</p>
              <h3 className="mt-2 text-2xl font-bold text-[#854D0E]">
                {orders.filter((order) =>
                  ["pending", "washing", "drying"].includes(order.status)
                ).length}
              </h3>
            </div>

            <div className="rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-5 shadow-[2px_2px_0_0_#1C1B18]">
              <p className="text-sm text-[#5C5A54]">Ready for Pickup</p>
              <h3 className="mt-2 text-2xl font-bold text-[#0F766E]">
                {orders.filter((order) =>
                  order.status === "ready"
                ).length}
              </h3>
            </div>

          </div>

          {/* SEARCH AND FILTER */}
          <div className="mb-6 space-y-4 rounded-lg border-2 border-[#1C1B18] bg-[#EAE6DC] p-5">

            {/* SEARCH INPUT */}
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-[220px] flex-1">
                <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                  Search Orders
                </label>
                <input
                  type="text"
                  placeholder="Search order ID, customer, or contact..."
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

            {/* DROPDOWNS & DATES */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-5">

              {/* PERIOD FILTER */}
              <div className="min-w-0">
                <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                  Period
                </label>
                <select
                  value={periodFilter}
                  onChange={(e) => {
                    setPeriodFilter(e.target.value);
                    setStartDate("");
                    setEndDate("");
                  }}
                  className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] px-3 py-2.5 text-sm text-[#1C1B18] focus:outline-none"
                >
                  <option value="Today">Today</option>
                  <option value="This Month">This Month</option>
                  <option value="This Year">This Year</option>
                  <option value="All Time">All Time</option>
                </select>
              </div>

              {/* ORDER STATUS FILTER */}
              <div className="min-w-0">
                <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                  Order Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] px-3 py-2.5 text-sm text-[#1C1B18] focus:outline-none"
                >
                  <option value="All">All Order Status</option>

                  {orderStatuses.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* PAYMENT FILTER */}
              <div className="min-w-0">
                <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                  Payment
                </label>
                <select
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value)}
                  className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] px-3 py-2.5 text-sm text-[#1C1B18] focus:outline-none"
                >
                  <option value="All">All Payment</option>
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>

              {/* DATES TOGETHER */}
              <div className="grid grid-cols-2 gap-3 sm:col-span-3 lg:col-span-2">

                {/* START DATE */}
                <div className="min-w-0">
                  <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                    Date From
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    max={endDate || undefined}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      if (e.target.value) setPeriodFilter("All Time");
                    }}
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
                    onChange={(e) => {
                      setEndDate(e.target.value);
                      if (e.target.value) setPeriodFilter("All Time");
                    }}
                    className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] px-3 py-2 text-sm text-[#1C1B18] focus:outline-none"
                  />
                </div>

              </div>

            </div>

          </div>

          {/* ORDER TABLE */}
          <div className="max-h-[450px] overflow-auto">
            <table className="w-full border-collapse text-left">

              <thead className="sticky top-0 z-10 bg-[#EAE6DC] text-[#5C5A54] shadow-[inset_0_-1px_0_black]">
                <tr>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Contact Number</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Date Received</th>
                  <th className="p-4">Current Status</th>
                  <th className="p-4">Update Status</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" className="p-6 text-center text-[#5C5A54]">
                      Loading laundry orders...
                    </td>
                  </tr>
                ) : filteredOrders.length > 0 ? (
                  filteredOrders.map((order) => (
                    <tr
                      key={order.rawId}
                      className="border-b border-[#D6D3CD] transition-colors hover:bg-[#F9F6EE]"
                    >
                      <td className="p-4 font-medium">
                        {order.id}
                      </td>

                      <td className="p-4">{order.customer}</td>

                      <td className="p-4 text-[#5C5A54]">{order.contactNumber}</td>

                      <td className="p-4 font-semibold">
                        ₱{order.amount.toLocaleString("en-PH", {
                          minimumFractionDigits: 2,
                        })}
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-sm border px-2.5 py-1 text-xs font-semibold ${
                            order.payment === "Paid"
                              ? "border-[#0F766E] bg-[#E6F4F1] text-[#0F766E]"
                              : "border-[#EAB308] bg-[#FEF5D6] text-[#854D0E]"
                          }`}
                        >
                          {order.payment}
                        </span>
                      </td>

                      <td className="p-4 text-[#5C5A54]">{order.date}</td>

                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                            order.status
                          )}`}
                        >
                          {getStatusLabel(order.status)}
                        </span>
                      </td>

                      <td className="p-4">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(order.rawId, e.target.value)
                          }
                          className="rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-2 text-sm text-[#1C1B18] focus:outline-none"
                        >
                          {orderStatuses.map((status) => (
                            <option key={status.value} value={status.value}>
                              {status.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="p-6 text-center text-[#5C5A54]">
                      No laundry orders found.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>

          <p className="mt-4 text-sm text-[#5C5A54]">
            Showing {filteredOrders.length} order(s).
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