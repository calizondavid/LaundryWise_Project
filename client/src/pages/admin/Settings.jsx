
import { useState } from "react";
import AdminSidebar from "../../components/AdminSidebar";


export default function Settings() {


  const username = sessionStorage.getItem("username") || "User";
  const role = sessionStorage.getItem("role") || "Admin";

  const [settings, setSettings] = useState({
    shopName: "LaundryWise Laundry Shop",
    shopAddress: "Las Piñas City",
    contactNumber: "09123456789",
    email: "laundrywise@example.com",
    currency: "PHP",
    weightUnit: "kg",
  });

  const [successMessage, setSuccessMessage] = useState("");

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
  const SettingsPage = () => navigate("/Settings");

  // LOGOUT FUNCTION
  const handleLogout = () => {
    sessionStorage.removeItem("isLoggedIn");
    sessionStorage.removeItem("username");
    sessionStorage.removeItem("role");
    sessionStorage.removeItem("token");

    navigate("/login", { replace: true });
  };

  // SAVE SETTINGS FUNCTION
  const handleSaveSettings = (e) => {
    e.preventDefault();
    setSuccessMessage("Settings have been updated successfully!");
  };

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
              Settings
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

        {/* SYSTEM SETTINGS SECTION */}
        <div className="rounded-lg bg-white p-8 shadow">

          <h2 className="mb-2 text-2xl font-bold text-gray-800">
            System Settings
          </h2>

          <p className="mb-6 text-gray-500">
            Manage your laundry shop information and system preferences.
          </p>

          {/* SUCCESS MESSAGE */}
          {successMessage && (
            <div className="mb-6 rounded-lg bg-green-100 p-4 text-green-700">
              {successMessage}
            </div>
          )}

          {/* SETTINGS FORM */}
          <form onSubmit={handleSaveSettings}>

            {/* LAUNDRY SHOP INFORMATION */}
            <h3 className="mb-4 border-b pb-2 text-lg font-bold text-gray-800">
              Laundry Shop Information
            </h3>

            <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block font-medium text-gray-700">
                  Shop Name
                </label>

                <input
                  required
                  value={settings.shopName}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      shopName: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

              <div>
                <label className="mb-2 block font-medium text-gray-700">
                  Contact Number
                </label>

                <input
                  required
                  value={settings.contactNumber}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      contactNumber: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

              <div>
                <label className="mb-2 block font-medium text-gray-700">
                  Shop Address
                </label>

                <input
                  required
                  value={settings.shopAddress}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      shopAddress: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

              <div>
                <label className="mb-2 block font-medium text-gray-700">
                  Email Address
                </label>

                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      email: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

            </div>

            {/* SYSTEM PREFERENCES */}
            <h3 className="mb-4 border-b pb-2 text-lg font-bold text-gray-800">
              System Preferences
            </h3>

            <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block font-medium text-gray-700">
                  Currency
                </label>

                <select
                  value={settings.currency}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      currency: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                >
                  <option value="PHP">Philippine Peso (₱)</option>
                  <option value="USD">US Dollar ($)</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block font-medium text-gray-700">
                  Weight Unit
                </label>

                <select
                  value={settings.weightUnit}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      weightUnit: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                >
                  <option value="kg">Kilograms (kg)</option>
                  <option value="lb">Pounds (lb)</option>
                </select>
              </div>

            </div>

            {/* SAVE SETTINGS BUTTON */}
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Save Settings
            </button>

          </form>

          {/* ACCOUNT INFORMATION */}
          <div className="mt-8 border-t border-gray-200 pt-6">

            <h3 className="mb-2 text-lg font-bold text-gray-800">
              Account Information
            </h3>

            <p className="text-gray-600">
              Username: {username}
            </p>

            <p className="text-gray-600">
              Role: {role}
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Password changes and account security should be managed through a secure backend.
            </p>

          </div>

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
