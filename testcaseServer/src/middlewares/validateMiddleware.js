import { ApiError } from "../utils/ApiError.js";

export const validate = (schema) => (req, res, next) => {
  const result = schema(req.body || {});
  if (!result.ok) {
    return next(new ApiError(400, "Request validation failed", result.errors));
  }
  req.body = result.value;
  return next();
};
