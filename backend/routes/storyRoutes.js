import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import {
  createStory,
  deleteStory,
  getStories,
  getStoryById,
  updateStory
} from "../controllers/storyController.js";
import { validate } from "../middleware/validationMiddleware.js";
import {
  createOrUpdateStoryValidator,
  storyIdValidator
} from "../validators/storyValidators.js";

const router = express.Router();

router.get("/", protect, getStories);
router.get("/:id", protect, storyIdValidator, validate, getStoryById);
router.post("/", protect, authorize("alumni", "admin"), createOrUpdateStoryValidator, validate, createStory);
router.put("/:id", protect, authorize("alumni", "admin"), storyIdValidator, createOrUpdateStoryValidator, validate, updateStory);
router.delete("/:id", protect, authorize("alumni", "admin"), storyIdValidator, validate, deleteStory);

export default router;
