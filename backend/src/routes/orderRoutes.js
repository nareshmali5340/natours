const express = require("express");
const {
  createOrder,
  getMyOrders,
  clearMyOrders,
  getAllOrders,
  updateOrderStatus,
  markOrderPaid,
  updateOrderPaymentStatus,
} = require("../controllers/orderController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createOrder);
router.get("/my", protect, getMyOrders);
router.delete("/my", protect, adminOnly, clearMyOrders);
router.patch("/:id/pay", protect, adminOnly, markOrderPaid);

router.get("/", protect, adminOnly, getAllOrders);
router.patch("/:id/status", protect, adminOnly, updateOrderStatus);
router.patch(
  "/:id/payment-status",
  protect,
  adminOnly,
  updateOrderPaymentStatus,
);

module.exports = router;
