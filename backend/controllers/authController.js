import crypto from "crypto";
import bcrypt from "bcrypt";
import User from "../models/User.js";
import AlumniProfile from "../models/AlumniProfile.js";
import StudentProfile from "../models/StudentProfile.js";
import { generateAccessToken, generateRefreshToken } from "../utils/token.js";
import { sendEmail } from "../utils/email.js";

export const register = async (req, res) => {
  let user;

  try {
    const {
      name,
      email,
      password,
      role,
      graduationYear,
      degree,
      company,
      jobTitle,
      studentId
    } = req.body;

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashed,
      role,
      isVerified: true
    });

    if (role === "alumni") {
      await AlumniProfile.create({
        userId: user._id,
        graduationYear: graduationYear || undefined,
        degree: degree?.trim() || "",
        company: company?.trim() || "",
        jobTitle: jobTitle?.trim() || ""
      });
    }

    if (role === "student") {
      await StudentProfile.create({
        userId: user._id,
        studentId: studentId?.trim() || ""
      });
    }

    return res.json({
      message: role === "alumni"
        ? "Registered successfully. Waiting for admin approval"
        : "Registered successfully"
    });
  } catch (error) {
    if (user?._id) {
      await User.findByIdAndDelete(user._id).catch(() => null);
    }

    if (error.code === 11000) {
      return res.status(400).json({ message: "User already exists" });
    }

    console.error("Register error:", error);

    return res.status(500).json({
      message: "Unable to complete registration right now. Please try again."
    });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    return res.status(400).json({ msg: "User not found" });
  }

  if (user.isBlocked) {
    return res.status(403).json({ msg: "Your account has been blocked by admin" });
  }

  const match = await bcrypt.compare(password, user.password);

  if (!match) {
    return res.status(400).json({ msg: "Invalid credentials" });
  }

  if (user.role === "alumni" && !user.isApproved) {
    return res.status(403).json({ msg: "Your account is pending admin approval" });
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: false,
    sameSite: "strict"
  });

  res.json({
    accessToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isApproved: user.isApproved,
      isBlocked: user.isBlocked,
      avatar: user.avatar || null
    }
  });
};

export const forgotPassword = async (req, res) => {
  const normalizedEmail = req.body.email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    return res.status(400).json({ msg: "User not found" });
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken = resetToken;
  user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
  await user.save();

  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
  const link = `${frontendUrl}/reset/${resetToken}`;

  try {
    await sendEmail({
      to: user.email,
      subject: "Reset Your Alumni Portal Password",
      text: `Hello ${user.name},\n\nUse this link to reset your password: ${link}\n\nThis link will expire in 10 minutes.`,
      html: `
        <div style="font-family:Segoe UI,Arial,sans-serif;line-height:1.6;color:#0f2240">
          <h2>Reset Your Password</h2>
          <p>Hello ${user.name},</p>
          <p>We received a request to reset your Alumni Portal password.</p>
          <p>
            <a href="${link}" style="display:inline-block;padding:12px 18px;background:#17223b;color:#ffffff;text-decoration:none;border-radius:10px">
              Reset Password
            </a>
          </p>
          <p>If the button does not work, use this link:</p>
          <p><a href="${link}">${link}</a></p>
          <p>This link will expire in 10 minutes.</p>
        </div>
      `
    });

    return res.json({
      message: "Reset password email sent successfully.",
      resetUrl: process.env.NODE_ENV === "production" ? undefined : link
    });
  } catch (error) {
    console.error("Forgot password email error:", error);

    if (process.env.NODE_ENV !== "production") {
      return res.json({
        message: "Email send failed, but reset link was generated for development.",
        resetUrl: link
      });
    }

    return res.status(500).json({
      message: "Unable to send reset email right now. Please try again later."
    });
  }
};

export const resetPassword = async (req, res) => {
  const user = await User.findOne({
    resetPasswordToken: req.params.token,
    resetPasswordExpire: { $gt: Date.now() }
  });

  if (!user) {
    return res.status(400).json({ msg: "Invalid or expired token" });
  }

  user.password = await bcrypt.hash(req.body.password, 10);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  res.json({ message: "Password reset successful" });
};

export const changePassword = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    const match = await bcrypt.compare(req.body.currentPassword, user.password);

    if (!match) {
      return res.status(400).json({ msg: "Current password is incorrect" });
    }

    if (!req.body.newPassword || req.body.newPassword.length < 6) {
      return res.status(400).json({ msg: "New password must be at least 6 characters" });
    }

    user.password = await bcrypt.hash(req.body.newPassword, 10);
    await user.save();

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ msg: "Unable to change password. Please try again." });
  }
};
