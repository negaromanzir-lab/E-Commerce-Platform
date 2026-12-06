import jwt from "jsonwebtoken";

import { findUserById, toPublicUser } from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "swap-dev-secret";

export function signToken(user) {
  return jwt.sign(
    { id: user.id || user._id, role: user.role || "user" },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
  );
}

function extractToken(req) {
  const header = req.headers.authorization || "";
  if (header.toLowerCase().startsWith("bearer ")) {
    return header.slice(7).trim();
  }
  return req.body?.token || req.query?.token || null;
}

export async function optionalAuth(req, _res, next) {
  const token = extractToken(req);
  if (!token) return next();

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await findUserById(payload.id);
    if (user) req.user = toPublicUser(user);
  } catch {
    // Ignore invalid tokens for optional auth.
  }

  return next();
}

export async function protect(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: "Not authorized. Please log in." });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await findUserById(payload.id);
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "User no longer exists." });
    }
    req.user = toPublicUser(user);
    return next();
  } catch {
    return res
      .status(401)
      .json({ success: false, message: "Session expired. Please log in." });
  }
}

export function adminOnly(req, res, next) {
  if (req.user?.role !== "admin") {
    return res
      .status(403)
      .json({ success: false, message: "Admin access required." });
  }
  return next();
}
