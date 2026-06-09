const Coupon = require("../models/Coupon");
const { evaluateCoupon } = require("../utils/couponEngine");

const normalizeCode = (value) =>
  String(value || "")
    .trim()
    .toUpperCase();

const validateCoupon = async (req, res) => {
  const code = normalizeCode(req.body?.code);
  const subtotal = Number(req.body?.subtotal || 0);

  if (!code) {
    return res.status(400).json({ message: "Coupon code is required" });
  }

  const coupon = await Coupon.findOne({ code });
  const result = evaluateCoupon(coupon, subtotal);

  if (!result.valid) {
    return res.status(400).json({
      message: result.message,
      valid: false,
      discountAmount: 0,
    });
  }

  res.json({
    valid: true,
    ...result,
  });
};

const getCoupons = async (req, res) => {
  const coupons = await Coupon.find({}).sort({ createdAt: -1 });
  res.json(coupons);
};

const createCoupon = async (req, res) => {
  const payload = {
    code: normalizeCode(req.body?.code),
    description: String(req.body?.description || ""),
    discountType: req.body?.discountType,
    discountValue: Number(req.body?.discountValue || 0),
    minOrderAmount: Number(req.body?.minOrderAmount || 0),
    maxDiscountAmount: Number(req.body?.maxDiscountAmount || 0),
    usageLimit: Number(req.body?.usageLimit || 0),
    isActive: Boolean(req.body?.isActive ?? true),
    expiresAt: req.body?.expiresAt ? new Date(req.body.expiresAt) : null,
  };

  if (!payload.code) {
    return res.status(400).json({ message: "Coupon code is required" });
  }

  const existing = await Coupon.findOne({ code: payload.code });
  if (existing) {
    return res.status(409).json({ message: "Coupon code already exists" });
  }

  const created = await Coupon.create(payload);
  res.status(201).json(created);
};

const updateCoupon = async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) {
    return res.status(404).json({ message: "Coupon not found" });
  }

  const code = normalizeCode(req.body?.code);
  if (code && code !== coupon.code) {
    const exists = await Coupon.findOne({ code });
    if (exists) {
      return res.status(409).json({ message: "Coupon code already exists" });
    }
    coupon.code = code;
  }

  if (req.body?.description !== undefined) {
    coupon.description = String(req.body.description || "");
  }
  if (req.body?.discountType !== undefined) {
    coupon.discountType = req.body.discountType;
  }
  if (req.body?.discountValue !== undefined) {
    coupon.discountValue = Number(req.body.discountValue || 0);
  }
  if (req.body?.minOrderAmount !== undefined) {
    coupon.minOrderAmount = Number(req.body.minOrderAmount || 0);
  }
  if (req.body?.maxDiscountAmount !== undefined) {
    coupon.maxDiscountAmount = Number(req.body.maxDiscountAmount || 0);
  }
  if (req.body?.usageLimit !== undefined) {
    coupon.usageLimit = Number(req.body.usageLimit || 0);
  }
  if (req.body?.usedCount !== undefined) {
    coupon.usedCount = Number(req.body.usedCount || 0);
  }
  if (req.body?.isActive !== undefined) {
    coupon.isActive = Boolean(req.body.isActive);
  }
  if (req.body?.expiresAt !== undefined) {
    coupon.expiresAt = req.body.expiresAt ? new Date(req.body.expiresAt) : null;
  }

  const updated = await coupon.save();
  res.json(updated);
};

const deleteCoupon = async (req, res) => {
  const deleted = await Coupon.findByIdAndDelete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ message: "Coupon not found" });
  }
  res.json({ message: "Coupon deleted" });
};

module.exports = {
  validateCoupon,
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
};
