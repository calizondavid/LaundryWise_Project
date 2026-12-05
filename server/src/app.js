
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import usersRoutes from "./routes/usersRoutes.js";
import employeeDashboardRoutes from "./routes/employeeDashboardRoutes.js";
import servicesRoutes from "./routes/servicesRoutes.js";
import transactionsRoutes from "./routes/transactionsRoutes.js";
import activityLogsRoutes from "./routes/activityLogsRoutes.js";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use(express.json());

// ========================================
// API ROUTES
// ========================================
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/employee-dashboard", employeeDashboardRoutes);
app.use("/api/services", servicesRoutes);
app.use("/api/transactions", transactionsRoutes);
app.use("/api/activity-logs", activityLogsRoutes);

// ========================================
// HEALTH CHECK
// ========================================
app.get("/api/health", (req, res) => {
  res.status(200).json({
    message: "LaundryWise API is running.",
  });
});

// ========================================
// START SERVER
// ========================================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
