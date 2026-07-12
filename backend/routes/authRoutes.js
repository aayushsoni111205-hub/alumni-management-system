import express from "express";
import {
  register,
  login,
  forgotPassword,
  resetPassword,
  changePassword
} from "../controllers/authController.js";
import { validate } from "../middleware/validationMiddleware.js";
import {
  forgotPasswordValidator,
  loginValidator,
  registerValidator,
  resetPasswordValidator
} from "../validators/authValidators.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerValidator, validate, register);
router.post("/login", loginValidator, validate, login);
router.post("/forgot-password", forgotPasswordValidator, validate, forgotPassword);
router.post("/reset/:token", resetPasswordValidator, validate, resetPassword);
router.post("/change-password", protect, changePassword);

export default router;
