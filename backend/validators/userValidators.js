import { body, query } from "express-validator";
import { objectIdParam, optionalString } from "./commonValidators.js";

export const updateProfileValidator = [
  body("name").optional().trim().notEmpty().withMessage("Name cannot be empty"),
  body("email").optional().trim().isEmail().withMessage("Email must be valid"),
  optionalString("phone", "Phone"),
  optionalString("location", "Location"),
  optionalString("degree", "Degree"),
  optionalString("department", "Department"),
  optionalString("company", "Company"),
  optionalString("jobTitle", "Job title"),
  optionalString("linkedin", "LinkedIn"),
  optionalString("bio", "Bio"),
  optionalString("studentId", "Student ID"),
  optionalString("course", "Course"),
  body("graduationYear")
    .optional({ values: "falsy" })
    .isInt({ min: 1950, max: 2100 })
    .withMessage("Graduation year must be valid"),
  body("experience")
    .optional({ values: "falsy" })
    .isFloat({ min: 0, max: 80 })
    .withMessage("Experience must be between 0 and 80")
];

export const getUsersValidator = [
  query("role")
    .optional()
    .isIn(["admin", "alumni", "student"])
    .withMessage("Role filter is invalid"),
  query("approved")
    .optional()
    .isIn(["true", "false"])
    .withMessage("Approved filter must be true or false"),
  query("search").optional().trim().isLength({ max: 100 }).withMessage("Search is too long")
];

export const userIdValidator = [
  objectIdParam("id")
];

export const blockUserValidator = [
  objectIdParam("id"),
  body("isBlocked").isBoolean().withMessage("isBlocked must be true or false")
];
