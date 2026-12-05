import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import db from "./config/db.js";

dotenv.config();

async function createAdmin() {
  try {
    const name = "System Administrator";
    const username = "admin";
    const password = "LaundryWise@2026";

    // Check if admin already exists
    const [existingAdmin] = await db.execute(
      "SELECT id FROM users WHERE username = ?",
      [username]
    );

    if (existingAdmin.length > 0) {
      console.log("Admin account already exists.");
      return;
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Insert admin into database
    await db.execute(
      `INSERT INTO users (name, username, password, role)
       VALUES (?, ?, ?, ?)`,
      [name, username, hashedPassword, "Admin"]
    );

    console.log("Admin account created successfully.");
  } catch (error) {
    console.error("Error creating admin:", error);
  } finally {
    await db.end();
  }
}

createAdmin();