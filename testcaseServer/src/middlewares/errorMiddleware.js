export const errorMiddleware = (err, req, res, next) => {
  const statusCode = err.statusCode ||
    (err.name === "ValidationError" || err.name === "MulterError" ? 400 : 500);
  const payload = { message: err.message || "Internal server error" };
  if (err.code === "LIMIT_FILE_SIZE") {
    payload.message = "Uploaded ZIP exceeds the configured size limit";
    res.status(413).json(payload);
    return;
  }
  if (err.details) {
    payload.details = err.details;
  }
  if (statusCode >= 500 && process.env.NODE_ENV !== "production") {
    payload.stack = err.stack;
  }
  res.status(statusCode).json(payload);
};
