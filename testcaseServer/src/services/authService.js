import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";

const signToken = (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is required for authentication");
  }
  return jwt.sign({ sub: user._id.toString() }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d"
  });
};

const serializeUser = (user) => {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt
  };
};

export const signup = async (payload) => {
  const email = String(payload.email || "").trim().toLowerCase();
  if (await User.exists({ email })) {
    throw new ApiError(409, "An account with this email already exists");
  }

  try {
    const user = await User.create({ ...payload, email });
    return { token: signToken(user), user: serializeUser(user) };
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(409, "An account with this email already exists");
    }
    throw error;
  }
};

export const login = async ({ email, password }) => {
  const user = await User.findOne({ email: String(email || "").trim().toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password");
  }
  return { token: signToken(user), user: serializeUser(user) };
};
