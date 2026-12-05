import express from "express";
import db from "../config/db.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { logActivity } from "../utils/logActivity.js";

const router = express.Router();

router.use(verifyToken);

// ========================================
// UPDATE PAYMENT STATUS
// ========================================
router.patch("/:id/payment", async (req, res) => {
  try {
    const transactionId = Number(req.params.id);
    const { payment_status } = req.body;

    if (!Number.isInteger(transactionId) || transactionId <= 0) {
      return res.status(400).json({
        message: "Invalid transaction ID.",
      });
    }

    const allowedPaymentStatuses = ["paid", "pending"];

    if (!allowedPaymentStatuses.includes(payment_status)) {
      return res.status(400).json({
        message: "Invalid payment status.",
      });
    }

    const [result] = await db.query(
      `UPDATE transactions
       SET payment_status = ?
       WHERE id = ?`,
      [payment_status, transactionId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Transaction not found.",
      });
    }

    await logActivity(
      req.user.username,
      req.user.role,
      "Updated Payment Status",
      `Updated TRX-${String(transactionId).padStart(3, "0")} payment to ${payment_status}.`
    );

    return res.status(200).json({
      message: "Payment status updated successfully.",
    });
  } catch (error) {
    console.error("Update payment status error:", error);

    return res.status(500).json({
      message: "Failed to update payment status.",
    });
  }
});

// ========================================
// GET ALL CUSTOMERS & THEIR INDIVIDUAL ORDERS
// Customers with multiple orders appear once per order
// ========================================
router.get("/customers", async (req, res) => {
  try {
    const [customers] = await db.execute(`
      SELECT
        c.id AS customer_id,
        c.customer_name AS name,
        c.contact_number AS phone,
        c.address,
        c.created_at AS customer_created_at,
        t.id AS transaction_id,
        t.total_amount AS amount,
        t.order_status,
        t.payment_status,
        t.created_at AS transaction_date
      FROM customers c
      LEFT JOIN transactions t
        ON c.id = t.customer_id
      ORDER BY COALESCE(t.created_at, c.created_at) DESC, c.id DESC, t.id DESC
    `);

    res.status(200).json(customers);
  } catch (error) {
    console.error("Fetch customers error:", error);
    res.status(500).json({
      message: "Failed to load customers.",
    });
  }
});

// ========================================
// UPDATE CUSTOMER DETAILS (AND SELECTED ORDER IF PRESENT)
// ========================================
router.put("/customers/:id", async (req, res) => {
  try {
    const customerId = Number(req.params.id);
    const {
      name,
      phone,
      address,
      transaction_id,
      order_status,
      payment_status,
    } = req.body;

    if (!Number.isInteger(customerId) || customerId <= 0) {
      return res.status(400).json({
        message: "Invalid customer ID.",
      });
    }

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Customer name is required.",
      });
    }

    const [existingCustomer] = await db.execute(
      "SELECT id FROM customers WHERE id = ?",
      [customerId]
    );

    if (existingCustomer.length === 0) {
      return res.status(404).json({
        message: "Customer not found.",
      });
    }

    await db.execute(
      `UPDATE customers
       SET customer_name = ?, contact_number = ?, address = ?
       WHERE id = ?`,
      [name.trim(), phone?.trim() || null, address?.trim() || null, customerId]
    );

    let activityDetails = `Updated customer profile for ${name.trim()} (ID #${customerId}).`;

    if (transaction_id) {
      const validOrderStatuses = [
        "pending",
        "washing",
        "drying",
        "ready",
        "completed",
      ];
      const validPaymentStatuses = ["paid", "pending"];

      if (
        validOrderStatuses.includes(order_status) &&
        validPaymentStatuses.includes(payment_status)
      ) {
        await db.execute(
          `UPDATE transactions
           SET order_status = ?, payment_status = ?
           WHERE id = ? AND customer_id = ?`,
          [order_status, payment_status, Number(transaction_id), customerId]
        );

        activityDetails = `Updated customer profile for ${name.trim()} (ID #${customerId}) and order ORD-${String(transaction_id).padStart(3, "0")} (${order_status}, ${payment_status}).`;
      }
    }

    await logActivity(
      req.user.username,
      req.user.role,
      "Updated Customer",
      activityDetails
    );

    res.status(200).json({
      message: "Customer updated successfully.",
    });
  } catch (error) {
    console.error("Update customer error:", error);
    res.status(500).json({
      message: "Failed to update customer.",
    });
  }
});

// ========================================
// DELETE CUSTOMER (ONLY IF NO TRANSACTIONS EXIST)
// ========================================
router.delete("/customers/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [existingCustomer] = await db.execute(
      "SELECT customer_name FROM customers WHERE id = ?",
      [id]
    );

    if (existingCustomer.length === 0) {
      return res.status(404).json({
        message: "Customer not found.",
      });
    }

    const [customerTransactions] = await db.execute(
      "SELECT COUNT(*) AS count FROM transactions WHERE customer_id = ?",
      [id]
    );

    if (customerTransactions[0].count > 0) {
      return res.status(400).json({
        message: "Cannot delete customer with existing transaction records.",
      });
    }

    await db.execute("DELETE FROM customers WHERE id = ?", [id]);

    await logActivity(
      req.user.username,
      req.user.role,
      "Deleted Customer",
      `Deleted customer ${existingCustomer[0].customer_name}.`
    );

    res.status(200).json({
      message: "Customer deleted successfully.",
    });
  } catch (error) {
    console.error("Delete customer error:", error);
    res.status(500).json({
      message: "Failed to delete customer.",
    });
  }
});

// ========================================
// GET ALL TRANSACTIONS
// Used by Transaction Records and Order Status
// ========================================
router.get("/", async (req, res) => {
  try {
    const [transactions] = await db.execute(`
      SELECT
        t.id,
        c.customer_name,
        c.contact_number,
        t.total_amount,
        t.payment_status,
        t.order_status,
        t.created_at,
        DATE_FORMAT(t.created_at, '%b %d, %Y') AS date
      FROM transactions t
      INNER JOIN customers c
        ON t.customer_id = c.id
      ORDER BY t.created_at DESC, t.id DESC
    `);

    res.status(200).json(transactions);
  } catch (error) {
    console.error("Fetch transactions error:", error);
    res.status(500).json({
      message: "Failed to retrieve transactions.",
    });
  }
});

// ========================================
// UPDATE ORDER STATUS
// ========================================
router.patch("/:id/status", async (req, res) => {
  try {
    const transactionId = Number(req.params.id);
    const { order_status } = req.body;

    if (!Number.isInteger(transactionId) || transactionId <= 0) {
      return res.status(400).json({
        message: "Invalid transaction ID.",
      });
    }

    const allowedStatuses = [
      "pending",
      "washing",
      "drying",
      "ready",
      "completed",
    ];

    if (!allowedStatuses.includes(order_status)) {
      return res.status(400).json({
        message: "Invalid order status.",
      });
    }

    const [result] = await db.query(
      `UPDATE transactions
       SET order_status = ?
       WHERE id = ?`,
      [order_status, transactionId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Transaction not found.",
      });
    }

    await logActivity(
      req.user.username,
      req.user.role,
      "Updated Order Status",
      `Updated ORD-${String(transactionId).padStart(3, "0")} status to ${order_status}.`
    );

    return res.status(200).json({
      message: "Order status updated successfully.",
    });
  } catch (error) {
    console.error("Update order status error:", error);

    return res.status(500).json({
      message: "Failed to update order status.",
    });
  }
});

// ========================================
// CREATE NEW LAUNDRY TRANSACTION
// AUTOMATICALLY CREATE OR UPDATE CUSTOMER
// ========================================
router.post("/", async (req, res) => {
  const {
    customerName,
    phone,
    address,
    service,
    quantity,
    paymentMethod,
    notes,
  } = req.body;

  // Validate customer details
  if (
    typeof customerName !== "string" ||
    !customerName.trim() ||
    typeof phone !== "string" ||
    !phone.trim() ||
    typeof address !== "string" ||
    !address.trim() ||
    typeof service !== "string" ||
    !service.trim()
  ) {
    return res.status(400).json({
      message: "Please complete all required fields.",
    });
  }

  // Validate quantity
  const parsedQuantity = Number(quantity);

  if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
    return res.status(400).json({
      message: "Quantity must be greater than zero.",
    });
  }

  // Validate payment method
  const allowedPayments = ["Cash", "GCash", "Bank Transfer"];

  if (!allowedPayments.includes(paymentMethod)) {
    return res.status(400).json({
      message: "Invalid payment method.",
    });
  }

  let connection;

  try {
    connection = await db.getConnection();

    await connection.beginTransaction();

    // Find selected active service
    const [services] = await connection.query(
      `SELECT id, name, price, unit
       FROM services
       WHERE name = ?
         AND status = 'Active'
       LIMIT 1`,
      [service.trim()]
    );

    if (services.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: "Selected service was not found or is inactive.",
      });
    }

    const selectedService = services[0];

    // Validate service unit
    const allowedUnits = ["kg", "piece", "load"];

    if (!allowedUnits.includes(selectedService.unit)) {
      await connection.rollback();

      return res.status(400).json({
        message: "Invalid service unit.",
      });
    }

    const unitPrice = Number(selectedService.price);

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      await connection.rollback();

      return res.status(400).json({
        message: "Invalid service price.",
      });
    }

    const totalAmount = Number((parsedQuantity * unitPrice).toFixed(2));

    // ========================================
    // CREATE OR UPDATE CUSTOMER
    // Phone number is the unique identifier
    // ========================================
    const [existingCustomers] = await connection.query(
      `SELECT id
       FROM customers
       WHERE contact_number = ?
       LIMIT 1`,
      [phone.trim()]
    );

    let customerId;

    if (existingCustomers.length > 0) {
      customerId = existingCustomers[0].id;

      await connection.query(
        `UPDATE customers
         SET customer_name = ?,
             address = ?
         WHERE id = ?`,
        [customerName.trim(), address.trim(), customerId]
      );
    } else {
      const [customerResult] = await connection.query(
        `INSERT INTO customers (
          customer_name,
          contact_number,
          address
        )
        VALUES (?, ?, ?)`,
        [customerName.trim(), phone.trim(), address.trim()]
      );

      customerId = customerResult.insertId;
    }

    if (!customerId) {
      throw new Error("Unable to retrieve customer ID.");
    }

    // ========================================
    // SAVE TRANSACTION
    // ========================================
    const [transactionResult] = await connection.query(
      `INSERT INTO transactions (
        customer_id,
        total_amount
      )
      VALUES (?, ?)`,
      [customerId, totalAmount]
    );

    await connection.commit();
    await logActivity(
      req.user.username,
      req.user.role,
      "Created Transaction",
      `Created TRX-${String(transactionResult.insertId).padStart(3, "0")} for ${customerName.trim()} (₱${totalAmount.toFixed(2)}).`
    );

    return res.status(201).json({
      message: "Laundry transaction saved successfully!",
      transactionId: transactionResult.insertId,
      customerId,
      totalAmount,
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Rollback error:", rollbackError);
      }
    }

    console.error("Create transaction error:", error);

    return res.status(500).json({
      message: "Failed to save laundry transaction.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

export default router;