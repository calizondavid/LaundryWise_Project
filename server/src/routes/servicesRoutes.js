
import express from "express";
import db from "../config/db.js";
import { verifyToken, verifyAdmin } from "../middleware/authMiddleware.js";
import { logActivity } from "../utils/logActivity.js";

const router = express.Router();

router.use(verifyToken);

// GET ALL SERVICES
router.get("/", async (req, res) => {
  try {
    const [services] = await db.execute(`
      SELECT id, name, price, unit, status
      FROM services
      ORDER BY id ASC
    `);

    res.status(200).json(services);

  } catch (error) {
    console.error("Get services error:", error);

    res.status(500).json({
      message: "Unable to retrieve services.",
    });
  }
});

// GET ACTIVE SERVICES
router.get("/active", async (req, res) => {
  try {
    const [services] = await db.execute(`
      SELECT id, name, price, unit, status
      FROM services
      WHERE status = 'Active'
      ORDER BY name ASC
    `);

    res.status(200).json(services);

  } catch (error) {
    console.error("Get active services error:", error);

    res.status(500).json({
      message: "Unable to retrieve active services.",
    });
  }
});

// ADD NEW SERVICE
router.post("/", verifyAdmin, async (req, res) => {
  try {
    const { name, price, unit } = req.body;

    if (!name?.trim() || price === "" || price === undefined || !unit) {
      return res.status(400).json({
        message: "Please complete all service fields.",
      });
    }

    const servicePrice = Number(price);

    if (!Number.isFinite(servicePrice) || servicePrice <= 0) {
      return res.status(400).json({
        message: "Please enter a valid service price.",
      });
    }

    if (!["kg", "piece", "load"].includes(unit)) {
      return res.status(400).json({
        message: "Invalid service unit.",
      });
    }

    const [result] = await db.execute(
      `INSERT INTO services (name, price, unit, status)
       VALUES (?, ?, ?, 'Active')`,
      [name.trim(), servicePrice, unit]
    );

    await logActivity(req.user.username, req.user.role, "Added Service", `Added service "${name.trim()}" (₱${servicePrice.toFixed(2)}/${unit}).`);

    res.status(201).json({
      message: "Service added successfully.",
      id: result.insertId,
    });

  } catch (error) {
    console.error("Add service error:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "This service name already exists.",
      });
    }

    res.status(500).json({
      message: "Unable to add service.",
    });
  }
});

// UPDATE SERVICE
router.put("/:id", verifyAdmin, async (req, res) => {
  try {
    const { name, price, unit } = req.body;
    const { id } = req.params;

    if (!name?.trim() || price === "" || price === undefined || !unit) {
      return res.status(400).json({
        message: "Please complete all service fields.",
      });
    }

    const servicePrice = Number(price);

    if (!Number.isFinite(servicePrice) || servicePrice <= 0) {
      return res.status(400).json({
        message: "Please enter a valid service price.",
      });
    }

    if (!["kg", "piece", "load"].includes(unit)) {
      return res.status(400).json({
        message: "Invalid service unit.",
      });
    }

    const [result] = await db.execute(
      `UPDATE services
       SET name = ?, price = ?, unit = ?
       WHERE id = ?`,
      [name.trim(), servicePrice, unit, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Service not found.",
      });
    }

    await logActivity(req.user.username, req.user.role, "Updated Service", `Updated service "${name.trim()}".`);

    res.status(200).json({
      message: "Service updated successfully.",
    });

  } catch (error) {
    console.error("Update service error:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "This service name already exists.",
      });
    }

    res.status(500).json({
      message: "Unable to update service.",
    });
  }
});

// TOGGLE SERVICE STATUS
router.patch("/:id/status", verifyAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        message: "Invalid service status.",
      });
    }

    const [result] = await db.execute(
      `UPDATE services
       SET status = ?
       WHERE id = ?`,
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Service not found.",
      });
    }

    await logActivity(req.user.username, req.user.role, "Updated Service Status", `Set service ID #${id} status to ${status}.`);

    res.status(200).json({
      message: "Service status updated successfully.",
    });

  } catch (error) {
    console.error("Update service status error:", error);

    res.status(500).json({
      message: "Unable to update service status.",
    });
  }
});

// DELETE SERVICE
router.delete("/:id", verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.execute(
      "DELETE FROM services WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Service not found.",
      });
    }

    await logActivity(req.user.username, req.user.role, "Deleted Service", `Deleted service ID #${id}.`);

    res.status(200).json({
      message: "Service deleted successfully.",
    });

  } catch (error) {
    console.error("Delete service error:", error);

    res.status(500).json({
      message: "Unable to delete service.",
    });
  }
});

export default router;
