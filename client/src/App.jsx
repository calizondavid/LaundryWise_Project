import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// LOGIN
import Login from "./pages/Login";

// PROTECTED ROUTE
import ProtectedRoute from "./components/ProtectedRoute";

// ADMIN PAGES
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminCustomerManagement from "./pages/admin/CustomerManagement";
import UserManagement from "./pages/admin/UserManagement";
import ServicesAndPricing from "./pages/admin/ServicesAndPricing";
import AdminNewLaundryTransaction from "./pages/admin/NewLaundryTransaction";
import AdminTransactionRecords from "./pages/admin/TransactionRecords";
import AdminOrderStatus from "./pages/admin/OrderStatus";
import ExpenseManagement from "./pages/admin/ExpenseManagement";
import Reports from "./pages/admin/Reports";
import ActivityLogs from "./pages/admin/ActivityLogs";
import Settings from "./pages/admin/Settings";

// EMPLOYEE PAGES
import EmployeeDashboard from "./pages/employee/EmployeeDashboard";
import EmployeeCustomerManagement from "./pages/employee/CustomerManagement";
import EmployeeNewLaundryTransaction from "./pages/employee/NewLaundryTransaction";
import EmployeeTransactionRecords from "./pages/employee/TransactionRecords";
import EmployeeOrderStatus from "./pages/employee/OrderStatus";


function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* DEFAULT ROUTE */}
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        {/* LOGIN */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* ================= ADMIN ROUTES ================= */}

        <Route
          path="/AdminDashboard"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/CustomerManagement"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminCustomerManagement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/UserManagement"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <UserManagement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/ServicesAndPricing"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <ServicesAndPricing />
            </ProtectedRoute>
          }
        />

        <Route
          path="/NewLaundryTransaction"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminNewLaundryTransaction />
            </ProtectedRoute>
          }
        />

        <Route
          path="/TransactionRecords"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminTransactionRecords />
            </ProtectedRoute>
          }
        />

        <Route
          path="/OrderStatus"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminOrderStatus />
            </ProtectedRoute>
          }
        />

        <Route
          path="/ExpenseManagement"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <ExpenseManagement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/Reports"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Reports />
            </ProtectedRoute>
          }
        />

        <Route
          path="/ActivityLogs"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <ActivityLogs />
            </ProtectedRoute>
          }
        />

        <Route
          path="/Settings"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Settings />
            </ProtectedRoute>
          }
        />

        {/* ================= EMPLOYEE ROUTES ================= */}

        <Route
          path="/EmployeeDashboard"
          element={
            <ProtectedRoute allowedRoles={["employee"]}>
              <EmployeeDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/EmployeeCustomerManagement"
          element={
            <ProtectedRoute allowedRoles={["employee"]}>
              <EmployeeCustomerManagement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/EmployeeNewLaundryTransaction"
          element={
            <ProtectedRoute allowedRoles={["employee"]}>
              <EmployeeNewLaundryTransaction />
            </ProtectedRoute>
          }
        />

        <Route
          path="/EmployeeTransactionRecords"
          element={
            <ProtectedRoute allowedRoles={["employee"]}>
              <EmployeeTransactionRecords />
            </ProtectedRoute>
          }
        />

        <Route
          path="/EmployeeOrderStatus"
          element={
            <ProtectedRoute allowedRoles={["employee"]}>
              <EmployeeOrderStatus />
            </ProtectedRoute>
          }
        />

        {/* UNKNOWN ROUTES */}
        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
