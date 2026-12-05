import express from "express";
import db from "../config/db.js";
import { verifyToken, verifyAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(verifyToken);
router.use(verifyAdmin);

// GET ADMIN DASHBOARD DATA
router.get("/", async (req, res) => {
  try {
    const { dateFilter = "Today" } = req.query;

    // DATE FILTER CONDITIONS
    const dateConditions = {
      Today: {
        transaction: "DATE(created_at) = CURDATE()",
        recentTransaction: "DATE(t.created_at) = CURDATE()",
      },

      "This Week": {
        transaction: "YEARWEEK(created_at, 1) = YEARWEEK(CURDATE(), 1)",
        recentTransaction: "YEARWEEK(t.created_at, 1) = YEARWEEK(CURDATE(), 1)",
      },

      "This Month": {
        transaction: "YEAR(created_at) = YEAR(CURDATE()) AND MONTH(created_at) = MONTH(CURDATE())",
        recentTransaction: "YEAR(t.created_at) = YEAR(CURDATE()) AND MONTH(t.created_at) = MONTH(CURDATE())",
      },

      "This Year": {
        transaction: "YEAR(created_at) = YEAR(CURDATE())",
        recentTransaction: "YEAR(t.created_at) = YEAR(CURDATE())",
      },
      "All Time": {
        transaction: "1 = 1",
        recentTransaction: "1 = 1",
      }
    };

    // VALIDATE DATE FILTER
    if (!dateConditions[dateFilter]) {
      return res.status(400).json({
        message: "Invalid date filter.",
      });
    }

    const transactionDate = dateConditions[dateFilter].transaction;
    const recentTransactionDate = dateConditions[dateFilter].recentTransaction;

    // TOTAL REVENUE
    const [revenue] = await db.execute(`
      SELECT COALESCE(SUM(total_amount), 0) AS revenue
      FROM transactions
      WHERE payment_status = 'paid'
      AND ${transactionDate}
    `);

    // TOTAL TRANSACTIONS
    const [transactions] = await db.execute(`
      SELECT COUNT(*) AS transactions
      FROM transactions
      WHERE ${transactionDate}
    `);

    // TOTAL CUSTOMERS
    const [customers] = await db.execute(`
      SELECT COUNT(*) AS customers
      FROM customers
    `);

    // PENDING ORDERS
    const [pendingOrders] = await db.execute(`
      SELECT COUNT(*) AS pendingOrders
      FROM transactions
      WHERE order_status = 'pending'
      AND ${transactionDate}
    `);

    // RECENT TRANSACTIONS
    const [recentTransactions] = await db.execute(`
      SELECT
        CONCAT('TRX-', LPAD(t.id, 3, '0')) AS id,
        c.customer_name AS customer,
        t.total_amount AS amount,
        t.payment_status AS status
      FROM transactions t
      INNER JOIN customers c
        ON t.customer_id = c.id
      WHERE ${recentTransactionDate}
      ORDER BY t.created_at DESC
      LIMIT 5
    `);

    // CALCULATE NET PROFIT
    const totalRevenue = Number(revenue[0].revenue);
    const netProfit = totalRevenue;

    // SEND DASHBOARD DATA TO FRONTEND
    res.status(200).json({
      summary: {
        revenue: totalRevenue,
        profit: netProfit,
        transactions: transactions[0].transactions,
        customers: customers[0].customers,
        pendingOrders: pendingOrders[0].pendingOrders,
      },

      recentTransactions,
    });

  } catch (error) {
    console.error("Dashboard error:", error);

    res.status(500).json({
      message: "Unable to retrieve dashboard information.",
    });
  }
});

export default router;