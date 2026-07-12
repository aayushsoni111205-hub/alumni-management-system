import { body, param } from "express-validator";

export const objectIdParam = (field = "id") => (
  param(field).isMongoId().withMessage(`${field} must be a valid id`)
);

export const emailField = (field = "email") => (
  body(field).trim().isEmail().withMessage("Valid email is required")
);

export const passwordField = (field = "password") => (
  body(field)
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters")
);

export const optionalString = (field, label = field) => (
  body(field)
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 500 })
    .withMessage(`${label} is too long`)
);
