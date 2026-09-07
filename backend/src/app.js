const express = require("express");
const path = require("path");
const fs = require("fs");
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

const candidateFrontendPaths = [
  path.resolve(__dirname, "..", "public"),
  path.resolve(__dirname, "..", "..", "frontend"),
];

const frontendPath =
  candidateFrontendPaths.find((candidatePath) =>
    fs.existsSync(candidatePath),
  ) || candidateFrontendPaths[0];
const frontendIndexPath = path.join(frontendPath, "index.html");

app.use(cors());
app.use(express.json({ limit: "8mb" }));
app.use(morgan("dev"));

app.use(express.static(frontendPath));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "NATURE MART API running",
    database: isDbReady() ? "connected" : "degraded",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", requireDbReady, orderRoutes);
app.use("/api/reviews", requireDbReady, reviewRoutes);
app.use("/api/admin", requireDbReady, adminRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/coupons", couponRoutes);

// Serve frontend static files from the workspace-level `frontend` folder
// For any non-API route, return the frontend's index.html (supports client routing)
// Fallback handler for non-API routes: serve frontend index without using route patterns
app.use((req, res, next) => {
  if (req.path.startsWith("/api/")) return next();

  if (fs.existsSync(frontendIndexPath)) {
    res.sendFile(frontendIndexPath);
    return;
  }

  res.status(200).type("html").send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>NATURE MART</title>
    <style>
      body { font-family: Arial, sans-serif; margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f6faf6; color: #16311f; }
      .card { max-width: 640px; padding: 32px; border-radius: 18px; background: #fff; box-shadow: 0 16px 40px rgba(0,0,0,.08); border: 1px solid #dce8dd; }
      h1 { margin: 0 0 12px; font-size: 2rem; }
      p { margin: 0 0 12px; line-height: 1.6; }
      a { color: #1f9d56; font-weight: 700; text-decoration: none; }
    </style>
  </head>
  <body>
    <main class="card">
      <h1>NATURE MART</h1>
      <p>The app is running, but the frontend bundle was not found at runtime.</p>
      <p>Reload after redeploying the latest commit, or open the API health check at <a href="/api/health">/api/health</a>.</p>
    </main>
  </body>
</html>`);
});

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
