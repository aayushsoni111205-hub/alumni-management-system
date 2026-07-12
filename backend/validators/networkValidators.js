import { body } from "express-validator";
import { objectIdParam } from "./commonValidators.js";

export const sendRequestValidator = [
  body("receiverId").isMongoId().withMessage("receiverId must be valid")
];

export const connectionIdValidator = [
  objectIdParam("id")
];
