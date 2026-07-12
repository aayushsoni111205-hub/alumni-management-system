import express from "express";
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  getMyRegistrations,
  registerEvent,
  updateEvent
} from "../controllers/eventController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validationMiddleware.js";
import {
  createOrUpdateEventValidator,
  eventIdValidator,
  registerEventValidator
} from "../validators/eventValidators.js";

const router = express.Router();

router.post("/", protect, authorize("admin"), createOrUpdateEventValidator, validate, createEvent);
router.get("/", protect, getEvents);
router.get("/my", protect, getMyRegistrations);
router.get("/:id", protect, eventIdValidator, validate, getEventById);
router.put("/:id", protect, authorize("admin"), eventIdValidator, createOrUpdateEventValidator, validate, updateEvent);
router.delete("/:id", protect, authorize("admin"), eventIdValidator, validate, deleteEvent);
router.post("/register", protect, registerEventValidator, validate, registerEvent);

export default router;
