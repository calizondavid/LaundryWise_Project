import { useState, useEffect } from "react";
import EmployeeSidebar from "../../components/EmployeeSidebar";
import api from "../../services/api";

export default function CustomerManagement() {
  const username = sessionStorage.getItem("username") || "User";
  const role = sessionStorage.getItem("role") || "Employee";

  const [customerOrders, setCustomerOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // SEARCH & FILTER STATES
  const [searchTerm, setSearchTerm] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // EDIT CUSTOMER / ORDER STATE
  const [editingRow, setEditingRow] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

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

  // FORMAT DATE FOR DISPLAY
  const formatDate = (rawDate, fallback = "—") => {
    if (!rawDate) return fallback;
    const normalized =
      typeof rawDate === "string" ? rawDate.replace(" ", "T") : rawDate;
    const parsed = new Date(normalized);
    if (Number.isNaN(parsed.getTime())) return String(rawDate);
    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  };

  // FETCH CUSTOMERS & INDIVIDUAL ORDERS FROM DATABASE
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const response = await api.get("/transactions/customers");

      const formattedRows = (response.data || []).map((item) => ({
        customerId: item.customer_id ?? item.id,
        name: item.name || item.customer_name || "",
        phone: item.phone || item.contact_number || "",
        address: item.address || "",
        transactionId: item.transaction_id || null,
        amount:
          item.amount !== null && item.amount !== undefined
            ? Number(item.amount)
            : null,
        orderStatus: item.order_status || null,
        payment:
          item.payment_status === "paid"
            ? "Paid"
            : item.payment_status === "pending"
            ? "Pending"
            : null,
        date: item.transaction_date || item.customer_created_at || null,
      }));

      setCustomerOrders(formattedRows);
    } catch (error) {
      console.error("Fetch customers error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Failed to load customers. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // OPEN EDIT FORM FOR SELECTED CUSTOMER ROW
  const handleStartEdit = (row) => {
    setErrorMessage("");
    setEditingRow({
      customerId: row.customerId,
      transactionId: row.transactionId,
      name: row.name,
      phone: row.phone,
      address: row.address,
      amount: row.amount,
      orderStatus: row.orderStatus || "pending",
      paymentStatus: row.payment === "Paid" ? "paid" : "pending",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // SAVE EDITED CUSTOMER & ORDER DETAILS
  const handleUpdateCustomer = async (e) => {
    e.preventDefault();
    if (!editingRow) return;

    try {
      setSavingEdit(true);
      setErrorMessage("");

      await api.put(`/transactions/customers/${editingRow.customerId}`, {
        name: editingRow.name,
        phone: editingRow.phone,
        address: editingRow.address,
        transaction_id: editingRow.transactionId,
        order_status: editingRow.orderStatus,
        payment_status: editingRow.paymentStatus,
      });

      setEditingRow(null);
      await fetchCustomers();
      alert("Customer updated successfully!");
    } catch (error) {
      console.error("Update customer error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Failed to update customer."
      );
    } finally {
      setSavingEdit(false);
    }
  };

  // DELETE CUSTOMER
  const handleDeleteCustomer = async (customerId) => {
    if (window.confirm("Are you sure you want to delete this customer?")) {
      try {
        setErrorMessage("");

        await api.delete(`/transactions/customers/${customerId}`);

        setCustomerOrders((previousRows) =>
          previousRows.filter((row) => row.customerId !== customerId)
        );

        if (editingRow?.customerId === customerId) {
          setEditingRow(null);
        }
      } catch (error) {
        console.error("Delete customer error:", error);

        setErrorMessage(
          error.response?.data?.message ||
            "Failed to delete customer."
        );
      }
    }
  };

  const hasActiveFilters =
    searchTerm !== "" ||
    orderStatusFilter !== "All" ||
    paymentFilter !== "All" ||
    startDate !== "" ||
    endDate !== "";

  const handleClearFilters = () => {
    setSearchTerm("");
    setOrderStatusFilter("All");
    setPaymentFilter("All");
    setStartDate("");
    setEndDate("");
  };

  // FILTER CUSTOMER ORDER ROWS
  const filteredRows = customerOrders.filter((row) => {
    const matchesSearch =
      `${row.customerId} ${row.name} ${row.phone} ${row.address}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesOrderStatus =
      orderStatusFilter === "All" ||
      (orderStatusFilter === "No Orders" && !row.orderStatus) ||
      row.orderStatus === orderStatusFilter;

    const matchesPayment =
      paymentFilter === "All" ||
      (paymentFilter === "No Orders" && !row.payment) ||
      row.payment === paymentFilter;

    const rowDate = toLocalDateString(row.date);
    const matchesStartDate = !startDate || (rowDate && rowDate >= startDate);
    const matchesEndDate = !endDate || (rowDate && rowDate <= endDate);

    return (
      matchesSearch &&
      matchesOrderStatus &&
      matchesPayment &&
      matchesStartDate &&
      matchesEndDate
    );
  });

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
              Customer Management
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

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-[#1C1B18]">
                Customer & Order Records
              </h2>
              <p className="text-[#5C5A54]">
                View, edit, and manage customer profiles and individual laundry orders.
              </p>
            </div>
          </div>

          {/* EDIT CUSTOMER & ORDER FORM */}
          {editingRow && (
            <form
              onSubmit={handleUpdateCustomer}
              className="mb-6 rounded-lg border-2 border-[#1C1B18] bg-[#FBF3D5] p-6 shadow-[2px_2px_0_0_#1C1B18]"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#1C1B18]">
                  Edit Customer #{editingRow.customerId}
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Customer Name"
                    value={editingRow.name}
                    onChange={(e) =>
                      setEditingRow({
                        ...editingRow,
                        name: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-3 text-sm text-[#1C1B18] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    placeholder="Phone Number"
                    value={editingRow.phone}
                    onChange={(e) =>
                      setEditingRow({
                        ...editingRow,
                        phone: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-3 text-sm text-[#1C1B18] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                    Address
                  </label>
                  <input
                    type="text"
                    placeholder="Address"
                    value={editingRow.address}
                    onChange={(e) =>
                      setEditingRow({
                        ...editingRow,
                        address: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-3 text-sm text-[#1C1B18] focus:outline-none"
                  />
                </div>

                {editingRow.transactionId && (
                  <>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                        Order Amount
                      </label>
                      <input
                        type="text"
                        disabled
                        value={`₱${Number(editingRow.amount || 0).toLocaleString("en-PH", {
                          minimumFractionDigits: 2,
                        })}`}
                        className="w-full rounded-lg border border-[#D6D3CD] bg-[#EAE6DC] p-3 text-sm font-semibold text-[#5C5A54]"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                        Order Status
                      </label>
                      <select
                        value={editingRow.orderStatus}
                        onChange={(e) =>
                          setEditingRow({
                            ...editingRow,
                            orderStatus: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-3 text-sm text-[#1C1B18] focus:outline-none"
                      >
                        {orderStatuses.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                        Payment Status
                      </label>
                      <select
                        value={editingRow.paymentStatus}
                        onChange={(e) =>
                          setEditingRow({
                            ...editingRow,
                            paymentStatus: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-3 text-sm text-[#1C1B18] focus:outline-none"
                      >
                        <option value="paid">Paid</option>
                        <option value="pending">Pending</option>
                      </select>
                    </div>
                  </>
                )}
              </div>

              <div className="mt-4 flex gap-3">
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="rounded-lg border-2 border-[#1C1B18] bg-[#0F766E] px-5 py-2 font-semibold text-[#FFFDF9] shadow-[2px_2px_0_0_#1C1B18] transition-colors hover:bg-[#115E59] disabled:opacity-60"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  onClick={() => setEditingRow(null)}
                  className="rounded-lg border-2 border-[#1C1B18] bg-[#EAE6DC] px-5 py-2 font-semibold text-[#1C1B18] transition-colors hover:bg-[#DDD7C8]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* ERROR MESSAGE */}
          {errorMessage && (
            <div className="mb-5 rounded-lg border border-[#C2410C] bg-[#FDF0EB] p-4 text-[#C2410C]">
              {errorMessage}
            </div>
          )}

          {/* SEARCH AND FILTER */}
          <div className="mb-6 space-y-4 rounded-lg border-2 border-[#1C1B18] bg-[#EAE6DC] p-5">

            {/* ROW 1: SEARCH INPUT */}
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-[220px] flex-1">
                <label className="mb-1 block text-xs font-semibold text-[#5C5A54]">
                  Search Customers
                </label>
                <input
                  type="text"
                  placeholder="Search ID, name, phone, or address..."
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
                  <option value="No Orders">No Orders</option>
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
                  <option value="No Orders">No Orders</option>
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

          {/* CUSTOMER TABLE */}
          <div className="max-h-[450px] overflow-auto">
            <table className="w-full border-collapse text-left">

              <thead className="sticky top-0 z-10 bg-[#EAE6DC] text-[#5C5A54] shadow-[inset_0_-1px_0_black]">
                <tr>
                  <th className="p-4">Customer ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Phone Number</th>
                  <th className="p-4">Address</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Order Status</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="9" className="p-6 text-center text-[#5C5A54]">
                      Loading customers...
                    </td>
                  </tr>
                ) : filteredRows.length > 0 ? (
                  filteredRows.map((row) => (
                    <tr
                      key={`${row.customerId}-${row.transactionId ?? "none"}`}
                      className="border-b border-[#D6D3CD] transition-colors hover:bg-[#F9F6EE]"
                    >
                      <td className="p-4 font-medium">{row.customerId}</td>

                      <td className="p-4 font-medium text-[#1C1B18]">
                        {row.name}
                      </td>

                      <td className="p-4 text-[#5C5A54]">
                        {row.phone || "—"}
                      </td>

                      <td className="p-4 text-[#5C5A54]">
                        {row.address || "—"}
                      </td>

                      <td className="p-4 font-semibold">
                        {row.amount !== null
                          ? `₱${row.amount.toLocaleString("en-PH", {
                              minimumFractionDigits: 2,
                            })}`
                          : "—"}
                      </td>

                      <td className="p-4">
                        {row.orderStatus ? (
                          <span
                            className={`rounded-sm border px-2.5 py-1 text-xs font-semibold ${getOrderStatusStyle(
                              row.orderStatus
                            )}`}
                          >
                            {getOrderStatusLabel(row.orderStatus)}
                          </span>
                        ) : (
                          <span className="text-sm text-[#5C5A54]">—</span>
                        )}
                      </td>

                      <td className="p-4">
                        {row.payment ? (
                          <span
                            className={`rounded-sm border px-2.5 py-1 text-xs font-semibold ${
                              row.payment === "Paid"
                                ? "border-[#0F766E] bg-[#E6F4F1] text-[#0F766E]"
                                : "border-[#EAB308] bg-[#FEF5D6] text-[#854D0E]"
                            }`}
                          >
                            {row.payment}
                          </span>
                        ) : (
                          <span className="text-sm text-[#5C5A54]">—</span>
                        )}
                      </td>

                      <td className="p-4 text-sm text-[#5C5A54]">
                        {formatDate(row.date)}
                      </td>

                      <td className="p-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleStartEdit(row)}
                            className="rounded-lg border border-[#1C1B18] bg-[#EAB308] px-3 py-2 text-sm font-medium text-[#1C1B18] transition-colors hover:bg-[#CA8A04]"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDeleteCustomer(row.customerId)}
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
                    <td colSpan="9" className="p-6 text-center text-[#5C5A54]">
                      No customer records found.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>

          <p className="mt-4 text-sm text-[#5C5A54]">
            Showing {filteredRows.length} record(s).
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