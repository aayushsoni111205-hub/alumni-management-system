import { body } from "express-validator";
import { objectIdParam, optionalString } from "./commonValidators.js";

export const createOrUpdateEventValidator = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("description").trim().notEmpty().withMessage("Description is required"),
  body("date").isISO8601().withMessage("Valid event date is required"),
  optionalString("location", "Location"),
  optionalString("category", "Category"),
  body("capacity")
    .optional({ values: "falsy" })
    .isInt({ min: 1, max: 100000 })
    .withMessage("Capacity must be between 1 and 100000"),
  body("audience")
    .optional()
    .isIn(["all", "alumni", "student"])
    .withMessage("Audience must be all, alumni, or student")
];

export const registerEventValidator = [
  body("eventId").isMongoId().withMessage("eventId must be valid")
];

export const eventIdValidator = [
  objectIdParam("id")
];
