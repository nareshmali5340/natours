const notFoundHandler = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

const errorHandler = (err, req, res, next) => {
  const statusCode =
    res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;

  const rawMessage = String(err?.message || "");
  const isDbTimeoutError =
    /buffering timed out|querySrv|server selection|ECONNREFUSED|ENOTFOUND|EAI_AGAIN/i.test(
      rawMessage,
    );

  const safeMessage = isDbTimeoutError
    ? "Service temporarily unavailable. Please retry in a few moments."
    : rawMessage || "Something went wrong";

  res.status(statusCode).json({
    message: safeMessage,
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
};

module.exports = { notFoundHandler, errorHandler };
