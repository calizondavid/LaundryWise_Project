import { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";
import AdminSidebar from "../../components/AdminSidebar";
import api from "../../services/api";

export default function Reports() {
  const username = sessionStorage.getItem("username") || "User";
  const role = sessionStorage.getItem("role") || "Admin";

  const [reportPeriod, setReportPeriod] = useState("This Month");
  const [summary, setSummary] = useState({
    revenue: 0,
    profit: 0,
    transactions: 0,
  });
  const [allTransactions, setAllTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const periods = ["Today", "This Week", "This Month", "This Year", "All Time"];

  // FETCH DASHBOARD SUMMARY + TRANSACTIONS FOR CHARTS
  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        setErrorMessage("");

        const [dashboardRes, transactionsRes] = await Promise.all([
          api.get("/dashboard", {
            params: { dateFilter: reportPeriod },
          }),
          api.get("/transactions"),
        ]);

        setSummary({
          revenue: Number(dashboardRes.data.summary.revenue),
          profit: Number(dashboardRes.data.summary.profit),
          transactions: Number(dashboardRes.data.summary.transactions),
        });

        setAllTransactions(transactionsRes.data || []);
      } catch (error) {
        console.error("Fetch report error:", error);

        setErrorMessage(
          error.response?.data?.message ||
            "Failed to load financial report. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [reportPeriod]);

  // PARSE DATE SAFELY
  const parseDate = (rawDate) => {
    if (!rawDate) return null;
    if (typeof rawDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(rawDate.trim())) {
      return new Date(`${rawDate.trim()}T00:00:00`);
    }
    const parsed = new Date(rawDate);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  };

  // MATCH ISO WEEK (SAME AS MYSQL YEARWEEK(..., 1))
  const getYearWeek = (date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
    return `${d.getUTCFullYear()}-${weekNo}`;
  };

  // FILTER TRANSACTIONS BY SELECTED REPORT PERIOD
  const filteredTransactions = allTransactions.filter((item) => {
    if (reportPeriod === "All Time") return true;

    const txDate = parseDate(item.created_at || item.date);
    if (!txDate) return false;

    const now = new Date();

    if (reportPeriod === "Today") {
      return (
        txDate.getFullYear() === now.getFullYear() &&
        txDate.getMonth() === now.getMonth() &&
        txDate.getDate() === now.getDate()
      );
    }

    if (reportPeriod === "This Week") {
      return getYearWeek(txDate) === getYearWeek(now);
    }

    if (reportPeriod === "This Month") {
      return (
        txDate.getFullYear() === now.getFullYear() &&
        txDate.getMonth() === now.getMonth()
      );
    }

    if (reportPeriod === "This Year") {
      return txDate.getFullYear() === now.getFullYear();
    }

    return true;
  });

  // BUSINESS PERFORMANCE METRICS
  const paidTransactions = filteredTransactions.filter(
    (item) => item.payment_status === "paid"
  );
  const pendingTransactions = filteredTransactions.filter(
    (item) => item.payment_status !== "paid"
  );

  const pendingAmount = pendingTransactions.reduce(
    (sum, item) => sum + Number(item.total_amount || 0),
    0
  );

  const collectionRate =
    filteredTransactions.length > 0
      ? Math.round((paidTransactions.length / filteredTransactions.length) * 100)
      : 0;

  // CHART 1: DAILY OR MONTHLY REVENUE TREND
  const isMonthlyGrouping =
    reportPeriod === "This Year" || reportPeriod === "All Time";

  const trendMap = new Map();

  paidTransactions.forEach((item) => {
    const txDate = parseDate(item.created_at || item.date);
    if (!txDate) return;

    const sortKey = isMonthlyGrouping
      ? `${txDate.getFullYear()}-${String(txDate.getMonth() + 1).padStart(2, "0")}`
      : `${txDate.getFullYear()}-${String(txDate.getMonth() + 1).padStart(2, "0")}-${String(
          txDate.getDate()
        ).padStart(2, "0")}`;

    const label = isMonthlyGrouping
      ? txDate.toLocaleDateString("en-US", { month: "short", year: "numeric" })
      : txDate.toLocaleDateString("en-US", { month: "short", day: "numeric" });

    const existing = trendMap.get(sortKey) || { sortKey, label, revenue: 0 };
    existing.revenue += Number(item.total_amount || 0);
    trendMap.set(sortKey, existing);
  });

  const revenueTrendData = Array.from(trendMap.values()).sort((a, b) =>
    a.sortKey.localeCompare(b.sortKey)
  );

  // CHART 2: PAID VS. PENDING PERFORMANCE
  const paymentPerformanceData = [
    {
      name: "Paid (Collected)",
      amount: summary.revenue,
      count: paidTransactions.length,
      color: "#0F766E",
    },
    {
      name: "Pending (Uncollected)",
      amount: pendingAmount,
      count: pendingTransactions.length,
      color: "#EAB308",
    },
  ];

  return (
    <div className="flex min-h-screen bg-[#F4F1EA] font-['Fredoka']">
      {/* SIDEBAR */}
      <AdminSidebar />

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1 p-8">
        {/* PAGE HEADER */}
        <div className="mb-8 flex items-center justify-between rounded-lg border-2 border-black bg-[#FFFDF9] p-6 shadow-[2px_2px_0_0]">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Reports</h1>
            <p className="mt-1 text-gray-500">Welcome back, {username}!</p>
          </div>

          <div className="text-right">
            <p className="font-semibold text-gray-800">{role}</p>
            <p className="text-sm text-gray-500">System Administrator</p>
          </div>
        </div>

        {/* FINANCIAL REPORTS SECTION */}
        <div className="rounded-lg border-2 border-black bg-[#FFFDF9] p-8 shadow-[2px_2px_0_0]">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                Daily & Monthly Financial Reports
              </h2>
              <p className="text-gray-500">
                Summary of laundry transactions, collected revenue, and business performance.
              </p>
            </div>

            {/* REPORT PERIOD FILTER */}
            <select
              value={reportPeriod}
              onChange={(e) => setReportPeriod(e.target.value)}
              className="rounded-lg border-2 border-black bg-[#FFFDF9] px-4 py-2 font-medium"
            >
              {periods.map((period) => (
                <option key={period} value={period}>
                  {period}
                </option>
              ))}
            </select>
          </div>

          {/* ERROR MESSAGE */}
          {errorMessage && (
            <div className="mb-5 rounded-lg border-2 border-black bg-red-100 p-4 text-red-700">
              {errorMessage}
            </div>
          )}

          {/* REPORT SUMMARY CARDS */}
          <h3 className="mb-4 text-lg font-bold text-gray-800">
            {reportPeriod} Summary
          </h3>

          <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border-2 border-black bg-[#FFFDF9] p-6 shadow-[2px_2px_0_0]">
              <p className="text-sm text-gray-600">Collected Revenue</p>
              <h3 className="mt-2 text-2xl font-bold text-[#0F766E]">
                {loading
                  ? "Loading..."
                  : `₱${summary.revenue.toLocaleString("en-PH", {
                      minimumFractionDigits: 2,
                    })}`}
              </h3>
            </div>

            <div className="rounded-lg border-2 border-black bg-[#FFFDF9] p-6 shadow-[2px_2px_0_0]">
              <p className="text-sm text-gray-600">Net Profit</p>
              <h3 className="mt-2 text-2xl font-bold text-green-700">
                {loading
                  ? "Loading..."
                  : `₱${summary.profit.toLocaleString("en-PH", {
                      minimumFractionDigits: 2,
                    })}`}
              </h3>
            </div>

            <div className="rounded-lg border-2 border-black bg-[#FFFDF9] p-6 shadow-[2px_2px_0_0]">
              <p className="text-sm text-gray-600">Pending Receivables</p>
              <h3 className="mt-2 text-2xl font-bold text-[#C2410C]">
                {loading
                  ? "Loading..."
                  : `₱${pendingAmount.toLocaleString("en-PH", {
                      minimumFractionDigits: 2,
                    })}`}
              </h3>
            </div>

            <div className="rounded-lg border-2 border-black bg-[#FFFDF9] p-6 shadow-[2px_2px_0_0]">
              <p className="text-sm text-gray-600">Total Transactions</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-800">
                {loading ? "Loading..." : summary.transactions}
              </h3>
            </div>
          </div>

          {/* CHARTS SECTION */}
          <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* CHART 1: DAILY / MONTHLY REVENUE */}
            <div className="rounded-lg border-2 border-black bg-[#F4F1EA] p-6 shadow-[2px_2px_0_0]">
              <h3 className="text-lg font-bold text-gray-800">
                {isMonthlyGrouping ? "Monthly Revenue Report" : "Daily Revenue Report"}
              </h3>
              <p className="mb-4 text-sm text-gray-600">
                Paid laundry earnings grouped by {isMonthlyGrouping ? "month" : "day"}.
              </p>

              {loading ? (
                <div className="flex h-64 items-center justify-center text-gray-500">
                  Loading chart...
                </div>
              ) : revenueTrendData.length > 0 ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={revenueTrendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#D6D3CD" />
                      <XAxis dataKey="label" tick={{ fill: "#1C1B18", fontSize: 12 }} />
                      <YAxis tick={{ fill: "#1C1B18", fontSize: 12 }} />
                      <Tooltip
                        formatter={(value) => [
                          `₱${Number(value).toLocaleString("en-PH", {
                            minimumFractionDigits: 2,
                          })}`,
                          "Revenue",
                        ]}
                        contentStyle={{
                          backgroundColor: "#FFFDF9",
                          border: "2px solid #000",
                          borderRadius: "8px",
                        }}
                      />
                      <Bar
                        dataKey="revenue"
                        fill="#0F766E"
                        stroke="#000"
                        strokeWidth={2}
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-64 items-center justify-center text-gray-500">
                  No paid transactions recorded for this period.
                </div>
              )}
            </div>

            {/* CHART 2: BUSINESS & COLLECTION PERFORMANCE */}
            <div className="rounded-lg border-2 border-black bg-[#F4F1EA] p-6 shadow-[2px_2px_0_0]">
              <h3 className="text-lg font-bold text-gray-800">
                Payment Collection Performance
              </h3>
              <p className="mb-4 text-sm text-gray-600">
                Collected revenue vs. pending balances ({collectionRate}% paid rate).
              </p>

              {loading ? (
                <div className="flex h-64 items-center justify-center text-gray-500">
                  Loading chart...
                </div>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={paymentPerformanceData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#D6D3CD" />
                      <XAxis dataKey="name" tick={{ fill: "#1C1B18", fontSize: 12 }} />
                      <YAxis tick={{ fill: "#1C1B18", fontSize: 12 }} />
                      <Tooltip
                        formatter={(value, _name, item) => [
                          `₱${Number(value).toLocaleString("en-PH", {
                            minimumFractionDigits: 2,
                          })} (${item.payload.count} orders)`,
                          "Total",
                        ]}
                        contentStyle={{
                          backgroundColor: "#FFFDF9",
                          border: "2px solid #000",
                          borderRadius: "8px",
                        }}
                      />
                      <Bar
                        dataKey="amount"
                        stroke="#000"
                        strokeWidth={2}
                        radius={[6, 6, 0, 0]}
                      >
                        {paymentPerformanceData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* FINANCIAL & PERFORMANCE BREAKDOWN */}
          <h3 className="mb-4 text-lg font-bold text-gray-800">
            Performance & Financial Breakdown
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b-2 border-black bg-[#EAE6DC] text-gray-800">
                  <th className="p-4">Metric</th>
                  <th className="p-4">Value</th>
                </tr>
              </thead>

              <tbody>
                <tr className="border-b border-gray-300">
                  <td className="p-4">Collected Revenue (Paid Transactions)</td>
                  <td className="p-4 font-semibold text-[#0F766E]">
                    {loading
                      ? "Loading..."
                      : `₱${summary.revenue.toLocaleString("en-PH", {
                          minimumFractionDigits: 2,
                        })}`}
                  </td>
                </tr>

                <tr className="border-b border-gray-300">
                  <td className="p-4">Pending Payments (Uncollected)</td>
                  <td className="p-4 font-semibold text-[#C2410C]">
                    {loading
                      ? "Loading..."
                      : `₱${pendingAmount.toLocaleString("en-PH", {
                          minimumFractionDigits: 2,
                        })}`}
                  </td>
                </tr>

                <tr className="border-b border-gray-300">
                  <td className="p-4 font-bold">Net Profit</td>
                  <td className="p-4 font-bold text-green-700">
                    {loading
                      ? "Loading..."
                      : `₱${summary.profit.toLocaleString("en-PH", {
                          minimumFractionDigits: 2,
                        })}`}
                  </td>
                </tr>

                <tr className="border-b border-gray-300">
                  <td className="p-4">Total Laundry Transactions</td>
                  <td className="p-4 font-medium">
                    {loading
                      ? "Loading..."
                      : `${summary.transactions} (${paidTransactions.length} Paid, ${pendingTransactions.length} Pending)`}
                  </td>
                </tr>

                <tr>
                  <td className="p-4">Payment Collection Rate</td>
                  <td className="p-4 font-semibold text-gray-800">
                    {loading ? "Loading..." : `${collectionRate}%`}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* FOOTER */}
        <div className="mt-8 rounded-lg border-2 border-black bg-[#FFFDF9] p-4 text-center shadow-[2px_2px_0_0]">
          <p className="text-sm text-gray-500">
            Management System © 2026. All Rights Reserved.
          </p>
        </div>
      </main>
    </div>
  );
}