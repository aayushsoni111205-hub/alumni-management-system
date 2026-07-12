import { body } from "express-validator";
import { objectIdParam } from "./commonValidators.js";

export const sendNotificationValidator = [
  body("recipients")
    .optional()
    .isIn(["single", "all", "alumni", "students"])
    .withMessage("Recipients must be single, all, alumni, or students"),
  body("userId")
    .optional({ values: "falsy" })
    .isMongoId()
    .withMessage("userId must be valid"),
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("type")
    .optional()
    .isIn(["info", "success", "warning", "event"])
    .withMessage("Notification type is invalid"),
  body("message").trim().notEmpty().withMessage("Message is required")
];

export const notificationIdValidator = [
  objectIdParam("id")
];
