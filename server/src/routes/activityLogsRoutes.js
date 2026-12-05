import express from "express";
import db from "../config/db.js";
import { verifyToken, verifyAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(verifyToken);
router.use(verifyAdmin);

// GET ALL ACTIVITY LOGS
router.get("/", async (req, res) => {
  try {
    const [logs] = await db.execute(`
      SELECT
        a.id,
        a.username,
        COALESCE(u.name, 'Deleted User') AS full_name,
        a.role,
        COALESCE(u.status, 'Deleted') AS user_status,
        a.action,
        a.details,
        a.created_at,
        DATE_FORMAT(a.created_at, '%b %d, %Y %h:%i %p') AS timestamp
      FROM activity_logs a
      LEFT JOIN users u
        ON a.username = u.username
      ORDER BY a.created_at DESC, a.id DESC
    `);

    res.status(200).json(logs);
  } catch (error) {
    console.error("Fetch activity logs error:", error);
    res.status(500).json({
      message: "Failed to retrieve activity logs.",
    });
  }
});

export default router;