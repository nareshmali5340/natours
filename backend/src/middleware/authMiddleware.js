const jwt = require("jsonwebtoken");
const User = require("../models/User");

const FALLBACK_ADMIN_ID = "64b64cfa12ab34cd56ef7890";

const isDbUnavailableError = (error) =>
  /buffering timed out|querySrv|server selection|ECONNREFUSED|ENOTFOUND|EAI_AGAIN/i.test(
    String(error?.message || ""),
  );

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization || "";

  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized. Token missing." });
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.fallback || String(decoded.id || "").startsWith("fallback-")) {
      const normalizedFallbackId =
        String(decoded.id || "") === "fallback-admin"
          ? FALLBACK_ADMIN_ID
          : String(decoded.id || FALLBACK_ADMIN_ID);

      req.user = {
        _id: normalizedFallbackId,
        name: decoded.name || "Demo User",
        email: decoded.email || "",
        role: decoded.role || "user",
      };
      next();
      return;
    }

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ message: "Unauthorized user" });
    }

    req.user = user;
    next();
  } catch (error) {
    if (isDbUnavailableError(error)) {
      return res.status(503).json({
        message: "Authentication service temporarily unavailable",
      });
    }
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }

  next();
};

module.exports = { protect, adminOnly };
