import db from "../config/db.js";

export async function logActivity(username, role, action, details) {
  try {
    const formattedRole = role
      ? role.charAt(0).toUpperCase() + role.slice(1).toLowerCase()
      : "User";

    await db.execute(
      `INSERT INTO activity_logs (username, role, action, details)
       VALUES (?, ?, ?, ?)`,
      [username || "System", formattedRole, action, details]
    );
  } catch (error) {
    console.error("Activity log error:", error);
  }
}