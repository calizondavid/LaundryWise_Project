import express from "express";
import bcrypt from "bcrypt";
import db from "../config/db.js";
import { logActivity } from "../utils/logActivity.js";

import {
  verifyToken,
  verifyAdmin,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ADMIN-ONLY ACCESS
router.use(verifyToken);
router.use(verifyAdmin);

// GET ALL USERS
router.get("/", async (req, res) => {
  try {
    const [users] = await db.execute(`
      SELECT
        u.id,
        u.name,
        u.username,
        u.role,
        u.status,
        u.created_at,
        COUNT(a.id) AS actions_logged,
        MAX(a.created_at) AS last_active
      FROM users u
      LEFT JOIN activity_logs a
        ON u.username = a.username
      GROUP BY
        u.id,
        u.name,
        u.username,
        u.role,
        u.status,
        u.created_at
      ORDER BY u.id DESC
    `);

    res.status(200).json({ users });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({
      message: "Unable to retrieve users.",
    });
  }
});

// ADD NEW USER
router.post("/", async (req, res) => {
  try {
    const { name, username, password, role } = req.body;

    // CHECK REQUIRED FIELDS
    if (
      !name?.trim() ||
      !username?.trim() ||
      !password ||
      !role
    ) {
      return res.status(400).json({
        message: "Please complete all required fields.",
      });
    }

    // CHECK PASSWORD LENGTH
    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters.",
      });
    }

    // CHECK ROLE
    if (!["Admin", "Employee"].includes(role)) {
      return res.status(400).json({
        message: "Invalid user role.",
      });
    }

    // HASH PASSWORD WITH BCRYPT
    const hashedPassword = await bcrypt.hash(password, 10);

    // INSERT USER INTO DATABASE
    const [result] = await db.execute(
      `INSERT INTO users
       (name, username, password, role)
       VALUES (?, ?, ?, ?)`,
      [
        name.trim(),
        username.trim(),
        hashedPassword,
        role,
      ]
    );

    await logActivity(req.user.username, req.user.role, "Added User", `Added ${role} account "${username.trim()}".`);

    res.status(201).json({
      message: "User added successfully.",
      user: {
        id: result.insertId,
        name: name.trim(),
        username: username.trim(),
        role,
        status: "Active",
      },
    });

  } catch (error) {
    console.error("Add user error:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Username already exists.",
      });
    }

    res.status(500).json({
      message: "Unable to add user.",
    });
  }
});

// UPDATE USER STATUS
router.patch("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!Number.isInteger(Number(id)) || Number(id) < 1) {
      return res.status(400).json({
        message: "Invalid user ID.",
      });
    }

    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        message: "Invalid user status.",
      });
    }

    // PREVENT ADMIN FROM DEACTIVATING THEIR OWN ACCOUNT
    if (
      Number(id) === Number(req.user.id) &&
      status === "Inactive"
    ) {
      return res.status(400).json({
        message: "You cannot deactivate your own account.",
      });
    }

    const [result] = await db.execute(
      "UPDATE users SET status = ? WHERE id = ?",
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    await logActivity(req.user.username, req.user.role, "Updated User Status", `Set user ID #${id} status to ${status}.`);

    res.status(200).json({
      message: "User status updated successfully.",
    });

  } catch (error) {
    console.error("Update status error:", error);

    res.status(500).json({
      message: "Unable to update user status.",
    });
  }
});

// DELETE USER
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!Number.isInteger(Number(id)) || Number(id) < 1) {
      return res.status(400).json({
        message: "Invalid user ID.",
      });
    }

    // PREVENT ADMIN FROM DELETING THEIR OWN ACCOUNT
    if (Number(id) === Number(req.user.id)) {
      return res.status(400).json({
        message: "You cannot delete your own account.",
      });
    }

    const [result] = await db.execute(
      "DELETE FROM users WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    await logActivity(req.user.username, req.user.role, "Deleted User", `Deleted user ID #${id}.`);

    res.status(200).json({
      message: "User deleted successfully.",
    });

  } catch (error) {
    console.error("Delete user error:", error);

    res.status(500).json({
      message: "Unable to delete user.",
    });
  }
});

export default router;