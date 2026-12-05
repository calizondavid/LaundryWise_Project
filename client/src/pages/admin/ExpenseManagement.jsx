
import { useState } from "react";
import AdminSidebar from "../../components/AdminSidebar";


export default function ExpenseManagement() {

  const username = sessionStorage.getItem("username") || "User";
  const role = sessionStorage.getItem("role") || "Admin";

  const [expenses, setExpenses] = useState([
    {
      id: 1,
      description: "Electricity Bill",
      category: "Utilities",
      amount: 2500,
      date: "2026-11-18",
    },
    {
      id: 2,
      description: "Detergent Supplies",
      category: "Supplies",
      amount: 1200,
      date: "2026-11-17",
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [newExpense, setNewExpense] = useState({
    description: "",
    category: "Utilities",
    amount: "",
    date: new Date().toISOString().slice(0, 10),
  });

  // NAVIGATION FUNCTIONS
  const Dashboard = () => navigate("/AdminDashboard");
  const CustomerManagement = () => navigate("/CustomerManagement");
  const UserManagement = () => navigate("/UserManagement");
  const ServicesPricing = () => navigate("/ServicesAndPricing");
  const NewTransaction = () => navigate("/NewLaundryTransaction");
  const TransactionRecords = () => navigate("/TransactionRecords");
  const OrderStatus = () => navigate("/OrderStatus");
  const ExpenseManagement = () => navigate("/ExpenseManagement");
  const Reports = () => navigate("/Reports");
  const ActivityLogs = () => navigate("/ActivityLogs");
  const Settings = () => navigate("/Settings");

  // LOGOUT FUNCTION
  const handleLogout = () => {
    sessionStorage.removeItem("isLoggedIn");
    sessionStorage.removeItem("username");
    sessionStorage.removeItem("role");
    sessionStorage.removeItem("token");

    navigate("/login", { replace: true });
  };

  // ADD EXPENSE
  const handleAddExpense = (e) => {
    e.preventDefault();

    setExpenses([
      ...expenses,
      {
        id: Date.now(),
        ...newExpense,
        amount: Number(newExpense.amount),
      },
    ]);

    setNewExpense({
      description: "",
      category: "Utilities",
      amount: "",
      date: new Date().toISOString().slice(0, 10),
    });

    setShowForm(false);
  };

  // DELETE EXPENSE
  const handleDeleteExpense = (id) => {
    if (window.confirm("Are you sure you want to delete this expense?")) {
      setExpenses(
        expenses.filter((expense) => expense.id !== id)
      );
    }
  };

  // FILTER EXPENSES
  const filteredExpenses = expenses.filter((expense) =>
    `${expense.description} ${expense.category}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  // CALCULATE TOTAL EXPENSES
  const totalExpenses = expenses.reduce(
    (total, expense) => total + expense.amount,
    0
  );

  return (
    <div className="flex min-h-screen bg-gray-100">

      {/* SIDEBAR */}
      <AdminSidebar />
      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1 p-8">

        {/* PAGE HEADER */}
        <div className="mb-8 flex items-center justify-between rounded-lg bg-white p-6 shadow">

          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Expense Management
            </h1>

            <p className="mt-1 text-gray-500">
              Welcome back, {username}!
            </p>
          </div>

          <div className="text-right">
            <p className="font-semibold text-gray-800">
              {role}
            </p>

            <p className="text-sm text-gray-500">
              System Administrator
            </p>
          </div>

        </div>

        {/* EXPENSE MANAGEMENT SECTION */}
        <div className="rounded-lg bg-white p-8 shadow">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                Business Expenses
              </h2>

              <p className="text-gray-500">
                Record and monitor laundry shop operating expenses.
              </p>
            </div>

            <button
              onClick={() => setShowForm(!showForm)}
              className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
            >
              + Add Expense
            </button>

          </div>

          {/* TOTAL EXPENSES */}
          <div className="mb-6 rounded-lg bg-red-50 p-5">

            <p className="text-sm text-gray-600">
              Total Recorded Expenses
            </p>

            <h3 className="mt-2 text-3xl font-bold text-red-600">
              ₱
              {totalExpenses.toLocaleString("en-PH", {
                minimumFractionDigits: 2,
              })}
            </h3>

          </div>

          {/* ADD EXPENSE FORM */}
          {showForm && (
            <form
              onSubmit={handleAddExpense}
              className="mb-6 rounded-lg border bg-gray-50 p-6"
            >

              <h3 className="mb-4 text-lg font-bold text-gray-800">
                Add New Expense
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                <input
                  required
                  placeholder="Expense Description"
                  value={newExpense.description}
                  onChange={(e) =>
                    setNewExpense({
                      ...newExpense,
                      description: e.target.value,
                    })
                  }
                  className="rounded-lg border border-gray-300 p-3"
                />

                <select
                  value={newExpense.category}
                  onChange={(e) =>
                    setNewExpense({
                      ...newExpense,
                      category: e.target.value,
                    })
                  }
                  className="rounded-lg border border-gray-300 p-3"
                >
                  <option>Utilities</option>
                  <option>Supplies</option>
                  <option>Maintenance</option>
                  <option>Rent</option>
                  <option>Salaries</option>
                  <option>Other</option>
                </select>

                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Amount (₱)"
                  value={newExpense.amount}
                  onChange={(e) =>
                    setNewExpense({
                      ...newExpense,
                      amount: e.target.value,
                    })
                  }
                  className="rounded-lg border border-gray-300 p-3"
                />

                <input
                  required
                  type="date"
                  value={newExpense.date}
                  onChange={(e) =>
                    setNewExpense({
                      ...newExpense,
                      date: e.target.value,
                    })
                  }
                  className="rounded-lg border border-gray-300 p-3"
                />

              </div>

              <div className="mt-4 flex gap-3">

                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700"
                >
                  Save Expense
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg bg-gray-500 px-5 py-2 font-semibold text-white hover:bg-gray-600"
                >
                  Cancel
                </button>

              </div>

            </form>
          )}

          {/* SEARCH EXPENSES */}
          <input
            placeholder="Search expense description or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="mb-5 w-full rounded-lg border border-gray-300 p-3 md:w-96"
          />

          {/* EXPENSE TABLE */}
          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead>
                <tr className="bg-gray-100 text-gray-700">
                  <th className="p-4">Expense ID</th>
                  <th className="p-4">Description</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredExpenses.length > 0 ? (
                  filteredExpenses.map((expense) => (
                    <tr
                      key={expense.id}
                      className="border-b border-gray-200 hover:bg-gray-50"
                    >
                      <td className="p-4">
                        {expense.id}
                      </td>

                      <td className="p-4">
                        {expense.description}
                      </td>

                      <td className="p-4">
                        {expense.category}
                      </td>

                      <td className="p-4 font-semibold">
                        ₱{expense.amount.toFixed(2)}
                      </td>

                      <td className="p-4">
                        {expense.date}
                      </td>

                      <td className="p-4">
                        <button
                          onClick={() => handleDeleteExpense(expense.id)}
                          className="rounded-lg bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </td>

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="6"
                      className="p-6 text-center text-gray-500"
                    >
                      No expense records found.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>

          </div>

          <p className="mt-4 text-sm text-gray-500">
            Showing {filteredExpenses.length} expense record(s).
          </p>

        </div>

        {/* FOOTER */}
        <div className="mt-8 rounded-lg bg-white p-4 text-center shadow">
          <p className="text-sm text-gray-500">
            Management System © 2026. All Rights Reserved.
          </p>
        </div>

      </main>
    </div>
  );
}
