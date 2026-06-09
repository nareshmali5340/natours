const mongoose = require("mongoose");

const isDbReady = () => mongoose.connection.readyState === 1;

const requireDbReady = (req, res, next) => {
  if (isDbReady()) {
    next();
    return;
  }

  res.status(503).json({
    message:
      "Service temporarily unavailable. Database connection is not ready.",
  });
};

module.exports = { isDbReady, requireDbReady };
