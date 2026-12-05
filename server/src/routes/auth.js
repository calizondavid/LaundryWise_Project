import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../config/db.js";
import { logActivity } from "../utils/logActivity.js";

const router = express.Router();

// USER LOGIN
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    // CHECK REQUIRED FIELDS
    if (!username?.trim() || !password) {
      return res.status(400).json({
        message: "Please enter your username and password.",
      });
    }

    // FIND USER IN DATABASE
    const [users] = await db.execute(
      `SELECT id, name, username, password, role, status
       FROM users
       WHERE username = ?`,
      [username.trim()]
    );

    if (users.length === 0) {
      return res.status(401).json({
        message: "Invalid username or password.",
      });
    }

    const user = users[0];

    // CHECK ACCOUNT STATUS
    if (user.status !== "Active") {
      return res.status(403).json({
        message: "Your account is inactive. Please contact the administrator.",
      });
    }

    // COMPARE PASSWORD WITH BCRYPT HASH
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid username or password.",
      });
    }

    // NORMALIZE USER ROLE
    const normalizedRole = user.role.toLowerCase();

    // GENERATE LOGIN TOKEN
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: normalizedRole,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    await logActivity(
      user.username,
      user.role,
      "User Login",
      `${user.username} logged into the system.`
    );

    // LOGIN SUCCESSFUL
    res.status(200).json({
      message: "Login successful.",
      token,
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        role: normalizedRole,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: "Unable to log in. Please try again.",
    });
  }
});

export default router;