import { useNavigate, useLocation } from "react-router-dom";

export default function AdminSidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const username = sessionStorage.getItem("username") || "User";
  const role = sessionStorage.getItem("role") || "Admin";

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

  const handleLogout = () => {
    sessionStorage.removeItem("isLoggedIn");
    sessionStorage.removeItem("username");
    sessionStorage.removeItem("role");
    sessionStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  const navButtonClass = (path) =>
    location.pathname === path
      ? "w-full rounded-lg bg-[#FFFDF9] px-4 py-3 text-left font-medium border-2 shadow-[2px_2px_0_0]"
      : "w-full rounded-lg px-4 py-3 text-left text-[#1C1B18] hover:bg-[#DDD7C8]";

  return (
    <aside className="flex w-64 flex-col bg-[#EAE6DC] p-5 text-black border-r-2 border-black font-['Fredoka']">

      <div className="mb-8 border-b border-[#D6D3CD] pb-5">
        <h1 className="text-2xl font-bold">Management</h1>
        <p className="mt-1 text-sm text-[#5C5A54]">
          Management System
        </p>
      </div>

      <div className="mb-8 rounded-lg bg-[#E2DDD0] border-2 shadow-[2px_2px_0_0] p-4">
        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-full border-[#D6D3CD] bg-[#1C1B18] text-[#FFFDF9] font-bold">
            {username.charAt(0).toUpperCase()}
          </div>

          <div>
            <p className="font-semibold text-[#1C1B18]">{username}</p>
            <p className="text-sm text-gray-400">{role}</p>
          </div>

        </div>
      </div>

      <nav className="flex-1 space-y-2">

        <p className="mb-3 text-xs font-semibold uppercase text-[#5C5A54] tracking-wider">
          Main Menu
        </p>

        <button
          onClick={Dashboard}
          className={navButtonClass("/AdminDashboard")}
        >
          Dashboard
        </button>

        <button
          onClick={CustomerManagement}
          className={navButtonClass("/CustomerManagement")}
        >
          Customer Management
        </button>

        <button
          onClick={UserManagement}
          className={navButtonClass("/UserManagement")}
        >
          User Management
        </button>

        <button
          onClick={ServicesPricing}
          className={navButtonClass("/ServicesAndPricing")}
        >
          Services & Pricing
        </button>

        <p className="mb-3 mt-6 text-xs font-semibold uppercase tracking-wider text-[#5C5A54]">
          Transactions
        </p>

        <button
          onClick={NewTransaction}
          className={navButtonClass("/NewLaundryTransaction")}
        >
          New Transaction
        </button>

        <button
          onClick={TransactionRecords}
          className={navButtonClass("/TransactionRecords")}
        >
          Transaction Records
        </button>

        <button
          onClick={OrderStatus}
          className={navButtonClass("/OrderStatus")}
        >
          Order Status
        </button>

        <button
          onClick={ExpenseManagement}
          className={navButtonClass("/ExpenseManagement")}
        >
          Expense Management
        </button>

        <p className="mb-3 mt-6 text-xs font-semibold uppercase tracking-wider text-[#5C5A54]">
          Administration
        </p>

        <button
          onClick={Reports}
          className={navButtonClass("/Reports")}
        >
          Reports
        </button>

        <button
          onClick={ActivityLogs}
          className={navButtonClass("/ActivityLogs")}
        >
          Activity Logs
        </button>

        <button
          onClick={Settings}
          className={navButtonClass("/Settings")}
        >
          Settings
        </button>

      </nav>

      <div className="mt-6 border-t border-gray-600 pt-5">
        <button
          onClick={handleLogout}
          className="w-full text-white rounded-lg border-2 border-black bg-[#C2410C] px-4 py-3 font-semibold hover:bg-[#9A3412]"
        >
          Logout
        </button>
      </div>

    </aside>
  );
}