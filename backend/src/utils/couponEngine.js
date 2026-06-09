const toMoney = (value) =>
  Math.max(0, Number(Number(value || 0).toFixed(2)));

const evaluateCoupon = (coupon, subtotal) => {
  const safeSubtotal = toMoney(subtotal);

  if (!coupon) {
    return {
      valid: false,
      message: "Coupon not found",
      discountAmount: 0,
      subtotal: safeSubtotal,
      grandTotal: safeSubtotal,
    };
  }

  if (!coupon.isActive) {
    return {
      valid: false,
      message: "Coupon is inactive",
      discountAmount: 0,
      subtotal: safeSubtotal,
      grandTotal: safeSubtotal,
    };
  }

  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return {
      valid: false,
      message: "Coupon has expired",
      discountAmount: 0,
      subtotal: safeSubtotal,
      grandTotal: safeSubtotal,
    };
  }

  if (
    Number(coupon.usageLimit || 0) > 0 &&
    Number(coupon.usedCount || 0) >= Number(coupon.usageLimit || 0)
  ) {
    return {
      valid: false,
      message: "Coupon usage limit reached",
      discountAmount: 0,
      subtotal: safeSubtotal,
      grandTotal: safeSubtotal,
    };
  }

  const minOrderAmount = toMoney(coupon.minOrderAmount || 0);
  if (safeSubtotal < minOrderAmount) {
    return {
      valid: false,
      message: `Minimum order amount is INR ${minOrderAmount}`,
      discountAmount: 0,
      subtotal: safeSubtotal,
      grandTotal: safeSubtotal,
    };
  }

  let discountAmount = 0;
  if (coupon.discountType === "percent") {
    discountAmount = (safeSubtotal * Number(coupon.discountValue || 0)) / 100;
    const maxDiscountAmount = toMoney(coupon.maxDiscountAmount || 0);
    if (maxDiscountAmount > 0) {
      discountAmount = Math.min(discountAmount, maxDiscountAmount);
    }
  } else {
    discountAmount = Number(coupon.discountValue || 0);
  }

  discountAmount = toMoney(Math.min(discountAmount, safeSubtotal));

  return {
    valid: true,
    message: "Coupon applied successfully",
    code: coupon.code,
    description: coupon.description || "",
    discountType: coupon.discountType,
    discountValue: Number(coupon.discountValue || 0),
    discountAmount,
    subtotal: safeSubtotal,
    grandTotal: toMoney(safeSubtotal - discountAmount),
  };
};

module.exports = {
  evaluateCoupon,
};