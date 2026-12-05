import { useState, useEffect } from "react";
import AdminSidebar from "../../components/AdminSidebar";
import api from "../../services/api";

export default function TransactionRecords() {
  const username = sessionStorage.getItem("username") || "User";
  const role = sessionStorage.getItem("role") || "Admin";

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const orderStatuses = [
    { value: "pending", label: "Pending" },
    { value: "washing", label: "Washing" },
    { value: "drying", label: "Drying" },
    { value: "ready", label: "Ready for Pickup" },
    { value: "completed", label: "Completed" },
  ];

  const getOrderStatusLabel = (statusValue) => {
    const found = orderStatuses.find((item) => item.value === statusValue);
    return found ? found.label : statusValue;
  };

  const getOrderStatusStyle = (status) => {
    switch (status) {
      case "pending":
        return "border-[#C2410C] bg-[#FDF0EB] text-[#C2410C]";
      case "washing":
        return "border-[#0F766E] bg-[#E6F4F1] text-[#0F766E]";
      case "drying":
        return "border-[#EAB308] bg-[#FEF5D6] text-[#854D0E]";
      case "ready":
        return "border-[#1C1B18] bg-[#0F766E] text-[#FFFDF9]";
      case "completed":
        return "border-[#D6D3CD] bg-[#EAE6DC] text-[#5C5A54]";
      default:
        return "border-[#D6D3CD] bg-[#EAE6DC] text-[#5C5A54]";
    }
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

  // FETCH TRANSACTIONS FROM DATABASE
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const response = await api.get("/transactions");

      const formattedTransactions = response.data.map((item) => ({
        rawId: item.id,
        id: `TRX-${String(item.id).padStart(3, "0")}`,
        customer: item.customer_name,
        amount: Number(item.total_amount),
        orderStatus: item.order_status || "pending",
        payment: item.payment_status === "paid" ? "Paid" : "Pending",
        createdAt: item.created_at,
        date: item.date,
      }));

      setTransactions(formattedTransactions);
    } catch (error) {
      console.error("Fetch transactions error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Failed to load transaction records. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  // UPDATE PAYMENT STATUS IN DATABASE
  const handlePaymentChange = async (rawId, newPayment) => {
    try {
      setErrorMessage("");

      await api.patch(`/transactions/${rawId}/payment`, {
        payment_status: newPayment.toLowerCase(),
      });

      setTransactions((previousTransactions) =>
        previousTransactions.map((transaction) =>
          transaction.rawId === rawId
            ? { ...transaction, payment: newPayment }
            : transaction
        )
      );
    } catch (error) {
      console.error("Update payment status error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Failed to update payment status."
      );
    }
  };

  const hasActiveFilters =
    searchTerm !== "" ||
    paymentFilter !== "All" ||
    orderStatusFilter !== "All" ||
    startDate !== "" ||
    endDate !== "";

  const handleClearFilters = () => {
    setSearchTerm("");
    setPaymentFilter("All");
    setOrderStatusFilter("All");
    setStartDate("");
    setEndDate("");
  };

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch =
      `${transaction.id} ${transaction.customer} ${getOrderStatusLabel(transaction.orderStatus)}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesPayment =
      paymentFilter === "All" || transaction.payment === paymentFilter;

    const matchesOrderStatus =
      orderStatusFilter === "All" ||
      transaction.orderStatus === orderStatusFilter;

    const txDate = toLocalDateString(transaction.createdAt || transaction.date);
    const matchesStartDate = !startDate || (txDate && txDate >= startDate);
    const matchesEndDate = !endDate || (txDate && txDate <= endDate);

    return (
      matchesSearch &&
      matchesPayment &&
      matchesOrderStatus &&
      matchesStartDate &&
      matchesEndDate
    );
  });

  // EXPORT CURRENTLY FILTERED TRANSACTIONS TO CSV
  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) return;

    const escapeCSV = (value) => {
      const text = String(value ?? "");
      return `"${text.replace(/"/g, '""')}"`;
    };

    const headers = [
      "Transaction ID",
      "Customer",
      "Amount (PHP)",
      "Order Status",
      "Payment",
      "Date",
    ];

    const rows = filteredTransactions.map((tx) => [
      tx.id,
      tx.customer,
      tx.amount.toFixed(2),
      getOrderStatusLabel(tx.orderStatus),
      tx.payment,
      tx.date,
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const today = new Date().toLocaleDateString("en-CA");

    link.href = url;
    link.setAttribute("download", `transaction-records-${today}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-screen bg-[#F4F1EA] font-['Fredoka'] text-[#1C1B18]">

      {/* SIDEBAR */}
      <AdminSidebar />

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1 p-8">

        {/* HEADER */}
        <div className="mb-8 flex items-center justify-between rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-6 shadow-[2px_2px_0_0_#1C1B18]">
          <div>
            <h1 className="text-3xl font-bold text-[#1C1B18]">
              Transaction Records
            </h1>

            <p className="mt-1 text-[#5C5A54]">
              Welcome back, {username}!
            </p>
          </div>

          <div className="text-right">
            <p className="font-semibold text-[#1C1B18]">{role}</p>
            <p className="text-sm text-[#5C5A54]">System Administrator</p>
          </div>
        </div>

        {/* PAGE CONTENT */}
        <div className="rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-8 shadow-[2px_2px_0_0_#1C1B18]">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-[#1C1B18]">
                Laundry Transaction History
              </h2>

              <p className="text-[#5C5A54]">
                View and monitor recorded laundry transactions.
              </p>
            </div>

            <button
              type="button"
              onClick={handleExportCSV}
              disabled={loading || filteredTransactions.length === 0}
              className="rounded-lg border-2 border-[#1C1B18] bg-[#0F766E] px-5 py-3 font-semibold text-[#FFFDF9] shadow-[2px_2px_0_0_#1C1B18] transition-colors hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Export CSV
            </button>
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
              <p className="text-sm text-[#5C5A54]">Total Transactions</p>
              <h3 className="mt-2 text-2xl font-bold text-[#1C1B18]">
                {transactions.length}
              </h3>
            </div>

            <div className="rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-5 shadow-[2px_2px_0_0_#1C1B18]">
              <p className="text-sm text-[#5C5A54]">Paid Transactions</p>
              <h3 className="mt-2 text-2xl font-bold text-[#0F766E]">
                {transactions.filter((item) => item.payment === "Paid").length}
              </h3>
            </div>

            <div className="rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-5 shadow-[2px_2px_0_0_#1C1B18]">
              <p className="text-sm text-[#5C5A54]">Pending Payments</p>
              <h3 className="mt-2 text-2xl font-bold text-[#C2410C]">
                {transactions.filter((item) => item.payment === "Pending").length}
              </h3>
            </div>

          </div>

          {/* SEARCH AND FILTER */}
          <div className="mb-6 space-y-4 rounded-lg border-2 border-[#1C1B18] bg-[#EAE6DC] p-5">

            {/* ROW 1: SEARCH INPUT */}
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-[220px] flex-1">
                <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                  Search Transactions
                </label>
                <input
                  type="text"
                  placeholder="Search transaction ID or customer..."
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

            {/* ROW 2: STATUS DROPDOWNS */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

              {/* PAYMENT FILTER */}
              <div className="min-w-0">
                <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                  Payment Status
                </label>
                <select
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value)}
                  className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] px-3 py-2.5 text-sm text-[#1C1B18] focus:outline-none"
                >
                  <option value="All">All Payment Status</option>
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>

              {/* ORDER STATUS FILTER */}
              <div className="min-w-0">
                <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                  Order Status
                </label>
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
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

          {/* TRANSACTION TABLE */}
          <div className="max-h-[450px] overflow-auto">
            <table className="w-full border-collapse text-left">

              <thead className="sticky top-0 z-10 bg-[#EAE6DC] text-[#5C5A54] shadow-[inset_0_-1px_0_black]">
                <tr>
                  <th className="p-4">Transaction ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Order Status</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Update Payment</th>
                  <th className="p-4">Date</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="p-6 text-center text-[#5C5A54]">
                      Loading transaction records...
                    </td>
                  </tr>
                ) : filteredTransactions.length > 0 ? (
                  filteredTransactions.map((transaction) => (
                    <tr
                      key={transaction.rawId}
                      className="border-b border-[#D6D3CD] transition-colors hover:bg-[#F9F6EE]"
                    >
                      <td className="p-4 font-medium">
                        {transaction.id}
                      </td>

                      <td className="p-4">{transaction.customer}</td>

                      <td className="p-4 font-semibold">
                        ₱{transaction.amount.toLocaleString("en-PH", {
                          minimumFractionDigits: 2,
                        })}
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-sm border px-2.5 py-1 text-xs font-semibold ${getOrderStatusStyle(
                            transaction.orderStatus
                          )}`}
                        >
                          {getOrderStatusLabel(transaction.orderStatus)}
                        </span>
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-sm border px-2.5 py-1 text-xs font-semibold ${
                            transaction.payment === "Paid"
                              ? "border-[#0F766E] bg-[#E6F4F1] text-[#0F766E]"
                              : "border-[#EAB308] bg-[#FEF5D6] text-[#854D0E]"
                          }`}
                        >
                          {transaction.payment}
                        </span>
                      </td>

                      <td className="p-4">
                        <select
                          value={transaction.payment}
                          onChange={(e) =>
                            handlePaymentChange(transaction.rawId, e.target.value)
                          }
                          className="rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-2 text-sm text-[#1C1B18] focus:outline-none"
                        >
                          <option value="Paid">Paid</option>
                          <option value="Pending">Pending</option>
                        </select>
                      </td>

                      <td className="p-4 text-[#5C5A54]">{transaction.date}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="p-6 text-center text-[#5C5A54]">
                      No transaction records found.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>

          <p className="mt-4 text-sm text-[#5C5A54]">
            Showing {filteredTransactions.length} transaction(s).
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