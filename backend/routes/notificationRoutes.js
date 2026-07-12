import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validationMiddleware.js";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  sendNotification
} from "../controllers/notificationController.js";
import {
  notificationIdValidator,
  sendNotificationValidator
} from "../validators/notificationValidators.js";

const router = express.Router();

router.get("/", protect, getNotifications);
router.post("/", protect, authorize("admin"), sendNotificationValidator, validate, sendNotification);
router.put("/read-all", protect, markAllNotificationsRead);
router.put("/:id/read", protect, notificationIdValidator, validate, markNotificationRead);

export default router;
