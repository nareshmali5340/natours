const crypto = require("crypto");
const Razorpay = require("razorpay");

const isPlaceholderValue = (value) => {
  const text = String(value || "").toLowerCase();
  return (
    !text ||
    text.includes("xxxxx") ||
    text.includes("replace") ||
    text.includes("your_")
  );
};

const hasRealRazorpayConfig = () => {
  const keyId = String(process.env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = String(process.env.RAZORPAY_KEY_SECRET || "").trim();
  return !isPlaceholderValue(keyId) && !isPlaceholderValue(keySecret);
};

const isMockRazorpayMode = () => {
  return String(process.env.RAZORPAY_MOCK || "").toLowerCase() === "true";
};

const getRazorpayKey = async (req, res) => {
  const mockMode = isMockRazorpayMode();

  if (!mockMode && !hasRealRazorpayConfig()) {
    return res.status(500).json({
      message:
        "Razorpay is not configured. Set valid RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend .env.",
    });
  }

  res.json({
    key: process.env.RAZORPAY_KEY_ID || "",
    mockMode,
  });
};

const createRazorpayOrder = async (req, res) => {
  const { amount } = req.body;

  const parsedAmount = Number(amount);
  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    return res.status(400).json({ message: "Invalid amount for payment" });
  }

  const mockMode = isMockRazorpayMode();
  if (mockMode) {
    return res.json({
      id: `mock_order_${Date.now()}`,
      amount: Math.round(parsedAmount * 100),
      currency: "INR",
      receipt: `mock_receipt_${Date.now()}`,
      mockMode: true,
    });
  }

  if (!hasRealRazorpayConfig()) {
    return res.status(500).json({
      message:
        "Razorpay is not configured. Add valid RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend .env.",
    });
  }

  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

  const options = {
    amount: Math.round(parsedAmount * 100),
    currency: "INR",
    receipt: `receipt_${Date.now()}`,
  };

  try {
    const order = await razorpay.orders.create(options);
    return res.json(order);
  } catch (error) {
    const description =
      error?.error?.description ||
      error?.message ||
      "Failed to create Razorpay order";
    const normalizedDescription = String(description).toLowerCase();

    const isAuthError = /authentication failed|invalid key|bad request/i.test(
      normalizedDescription,
    );

    const isTlsOrNetworkError =
      /ssl|tls|boringssl|alert number|handshake|socket|econnreset|etimedout|network/i.test(
        normalizedDescription,
      );

    if (isTlsOrNetworkError) {
      return res.status(503).json({
        message:
          "Razorpay is temporarily unreachable due to SSL/network issue. Please use COD now, or set RAZORPAY_MOCK=true for demo mode.",
      });
    }

    if (isAuthError) {
      return res.status(400).json({
        message:
          "Razorpay credentials invalid. Update RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend .env.",
      });
    }

    return res.status(400).json({
      message: description,
    });
  }
};

const verifyRazorpayPayment = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    req.body;

  if (
    isMockRazorpayMode() &&
    String(razorpay_order_id || "").startsWith("mock_order_")
  ) {
    return res.json({
      success: true,
      message: "Mock payment verified",
    });
  }

  if (!hasRealRazorpayConfig()) {
    return res.status(500).json({
      message:
        "Razorpay verification unavailable. Configure valid keys in backend .env.",
    });
  }

  const signature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  const isValid = signature === razorpay_signature;

  return res.json({
    success: isValid,
    message: isValid ? "Payment verified" : "Invalid payment signature",
  });
};

module.exports = {
  getRazorpayKey,
  createRazorpayOrder,
  verifyRazorpayPayment,
};
