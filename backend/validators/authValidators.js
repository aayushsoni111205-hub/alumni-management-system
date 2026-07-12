import { body } from "express-validator";
import { emailField, passwordField } from "./commonValidators.js";

export const registerValidator = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  emailField("email"),
  passwordField("password"),
  body("role")
    .isIn(["admin", "alumni", "student"])
    .withMessage("Role must be admin, alumni, or student"),
  body("studentId")
    .if(body("role").equals("student"))
    .trim()
    .notEmpty()
    .withMessage("Student ID is required for students")
    .isLength({ min: 3, max: 50 })
    .withMessage("Student ID must be between 3 and 50 characters"),
  body("graduationYear")
    .optional({ values: "falsy" })
    .isInt({ min: 1950, max: 2100 })
    .withMessage("Graduation year must be valid"),
  body("studentId")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage("Student ID must be between 3 and 50 characters")
];

export const loginValidator = [
  emailField("email"),
  body("password").notEmpty().withMessage("Password is required")
];

export const forgotPasswordValidator = [
  emailField("email")
];

export const resetPasswordValidator = [
  passwordField("password")
];
