const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Coupon = require("../models/Coupon");
const { evaluateCoupon } = require("../utils/couponEngine");

const toOrderItems = (cartItems) =>
  cartItems.map((item) => ({
    product: item.product._id,
    name: item.product.name,
    image: item.product.images?.[0] || "",
    price: item.product.price,
    quantity: item.quantity,
    size: item.size || "",
  }));

const createOrder = async (req, res) => {
  const {
    shippingAddress,
    paymentMethod = "COD",
    razorpayOrderId,
    couponCode = "",
  } = req.body;
  const cart = await Cart.findOne({ user: req.user._id }).populate(
    "items.product",
  );

  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ message: "Cart is empty" });
  }

  const orderItems = toOrderItems(cart.items);
  const subtotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  let coupon = null;
  let discountAmount = 0;
  let appliedCouponCode = "";

  const normalizedCouponCode = String(couponCode || "")
    .trim()
    .toUpperCase();

  if (normalizedCouponCode) {
    coupon = await Coupon.findOne({ code: normalizedCouponCode });
    const result = evaluateCoupon(coupon, subtotal);

    if (!result.valid) {
      return res.status(400).json({ message: result.message });
    }

    discountAmount = Number(result.discountAmount || 0);
    appliedCouponCode = result.code;
  }

  const shippingCharge = subtotal >= 500 ? 0 : 30;
  const gstAmount = Math.max(0, (subtotal - discountAmount) * 0.05);
  const totalPrice = subtotal - discountAmount + shippingCharge + gstAmount;

  if (paymentMethod === "RAZORPAY" && !razorpayOrderId) {
    return res
      .status(400)
      .json({ message: "Razorpay order id is required for RAZORPAY payment" });
  }

  const paymentStatus = paymentMethod === "COD" ? "pending" : "paid";

  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress,
    subtotal,
    shippingCharge,
    gstAmount,
    discountAmount,
    couponCode: appliedCouponCode || undefined,
    totalPrice,
    paymentMethod,
    paymentStatus,
    razorpayOrderId: razorpayOrderId || undefined,
  });

  if (coupon && appliedCouponCode) {
    coupon.usedCount = Number(coupon.usedCount || 0) + 1;
    await coupon.save();
  }

  cart.items = [];
  await cart.save();

  res.status(201).json(order);
};

const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({
    createdAt: -1,
  });
  res.json(orders);
};

const clearMyOrders = async (req, res) => {
  const result = await Order.deleteMany({ user: req.user._id });
  res.json({
    message: "All your orders have been cleared",
    deletedCount: Number(result?.deletedCount || 0),
  });
};

const getAllOrders = async (req, res) => {
  const orders = await Order.find({})
    .populate("user", "name email")
    .sort({ createdAt: -1 });
  res.json(orders);
};

const updateOrderStatus = async (req, res) => {
  const { status } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  order.status = status || order.status;
  const updated = await order.save();
  res.json(updated);
};

const markOrderPaid = async (req, res) => {
  const { razorpayPaymentId } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  order.paymentStatus = "paid";
  order.razorpayPaymentId = razorpayPaymentId;
  const updated = await order.save();
  res.json(updated);
};

const updateOrderPaymentStatus = async (req, res) => {
  const { paymentStatus } = req.body;
  const allowedStatuses = ["pending", "paid", "failed"];

  if (!allowedStatuses.includes(paymentStatus)) {
    return res.status(400).json({ message: "Invalid payment status" });
  }

  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  order.paymentStatus = paymentStatus;
  const updated = await order.save();
  res.json(updated);
};

module.exports = {
  createOrder,
  getMyOrders,
  clearMyOrders,
  getAllOrders,
  updateOrderStatus,
  markOrderPaid,
  updateOrderPaymentStatus,
};
