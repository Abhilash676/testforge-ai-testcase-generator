import * as authService from "../services/authService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const signup = asyncHandler(async (req, res) => {
  const result = await authService.signup(req.body);
  res.status(201).json(result);
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  res.json(result);
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: {
    id: req.user._id.toString(),
    name: req.user.name,
    email: req.user.email,
    createdAt: req.user.createdAt
  } });
});
