import {
  comparePassword,
  countAdmins,
  createUser,
  findUserByEmail,
  resetUserPassword,
  setResetOtp,
  toPublicUser,
} from "../models/User.js";
import { signToken } from "../middleware/auth.js";
import { generateOTP, otpExpiry } from "../utils/otp.js";
import { sendVerificationOTP } from "../utils/email.js";

// ======================= Register =======================

export const register = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long.",
      });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const user = await createUser({ name, email, password });
    const publicUser = toPublicUser(user);
    const token = signToken(publicUser);

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      user: publicUser,
      token,
    });
  } catch (error) {
    console.log("Register Error:", error);
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ======================= Login =======================

export const login = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await findUserByEmail(email, { withPassword: true });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const valid = await comparePassword(user, password);
    if (!valid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const publicUser = toPublicUser(user);
    const token = signToken(publicUser);

    return res.status(200).json({
      success: true,
      message: "Logged in successfully.",
      user: publicUser,
      token,
    });
  } catch (error) {
    console.log("Login Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ======================= Admin Auth & Setup =======================

export const getAdminStatus = async (_req, res) => {
  try {
    const adminCount = await countAdmins();
    return res.status(200).json({
      success: true,
      hasAdmin: adminCount > 0,
    });
  } catch (error) {
    console.log("Admin Status Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const adminSetup = async (req, res) => {
  try {
    const adminCount = await countAdmins();
    if (adminCount > 0) {
      return res.status(403).json({
        success: false,
        message:
          "An admin account already exists. Please sign in with an admin account.",
      });
    }

    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long.",
      });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const user = await createUser({ name, email, password, role: "admin" });
    const publicUser = toPublicUser(user);
    const token = signToken(publicUser);

    return res.status(201).json({
      success: true,
      message: "Admin account created successfully.",
      user: publicUser,
      token,
    });
  } catch (error) {
    console.log("Admin Setup Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const adminLogin = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await findUserByEmail(email, { withPassword: true });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const valid = await comparePassword(user, password);
    if (!valid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access required.",
      });
    }

    const publicUser = toPublicUser(user);
    const token = signToken(publicUser);

    return res.status(200).json({
      success: true,
      message: "Admin logged in successfully.",
      user: publicUser,
      token,
    });
  } catch (error) {
    console.log("Admin Login Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ======================= Current User =======================

export const getCurrentUser = async (req, res) => {
  if (!req.user) {
    return res
      .status(401)
      .json({ success: false, message: "Not authorized." });
  }
  return res.status(200).json({ success: true, user: req.user });
};

// ======================= Forgot Password =======================

export const forgotPassword = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const otp = generateOTP();
    await setResetOtp(user.id, otp, otpExpiry(5));
    await sendVerificationOTP(email, user.name, otp);

    return res.status(200).json({
      success: true,
      message: "Password reset OTP sent successfully.",
    });
  } catch (error) {
    console.log("Forgot Password Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.publicMessage || "Internal Server Error",
    });
  }
};

// ======================= Reset Password =======================

export const resetPassword = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const otp = req.body.otp?.trim();
    const newPassword = req.body.newPassword?.trim();

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email, OTP and new password are required.",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long.",
      });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (String(user.reset_otp || "") !== otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP.",
      });
    }

    if (!user.reset_otp_expire || new Date(user.reset_otp_expire) < new Date()) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired.",
      });
    }

    await resetUserPassword(user.id, newPassword);

    return res.status(200).json({
      success: true,
      message: "Reset Password Successfully",
    });
  } catch (error) {
    console.log("Reset Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
