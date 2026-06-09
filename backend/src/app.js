const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const adminRoutes = require("./routes/adminRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const couponRoutes = require("./routes/couponRoutes");
const {
  isDbReady,
  requireDbReady,
} = require("./middleware/dbAvailabilityMiddleware");
const {
  notFoundHandler,
  errorHandler,
} = require("./middleware/errorMiddleware");

const app = express();

app.use(cors());
app.use(express.json({ limit: "8mb" }));
app.use(morgan("dev"));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "NATURE MART API running",
    database: isDbReady() ? "connected" : "degraded",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", requireDbReady, cartRoutes);
app.use("/api/orders", requireDbReady, orderRoutes);
app.use("/api/reviews", requireDbReady, reviewRoutes);
app.use("/api/admin", requireDbReady, adminRoutes);
app.use("/api/payments", requireDbReady, paymentRoutes);
app.use("/api/coupons", requireDbReady, couponRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
