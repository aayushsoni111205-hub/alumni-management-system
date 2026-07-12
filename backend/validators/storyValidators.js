import { body } from "express-validator";
import { objectIdParam } from "./commonValidators.js";

export const createOrUpdateStoryValidator = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("excerpt")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 240 })
    .withMessage("Excerpt must be at most 240 characters"),
  body("content").trim().notEmpty().withMessage("Content is required")
];

export const storyIdValidator = [
  objectIdParam("id")
];
