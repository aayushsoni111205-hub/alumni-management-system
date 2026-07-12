import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validationMiddleware.js";
import {
  approveUser,
  deleteUser,
  getAlumniProfileByUserId,
  getCurrentUser,
  getPendingAlumni,
  getStudentProfileByUserId,
  getUserById,
  getUsers,
  setUserBlockStatus,
  updateCurrentUser,
  uploadAvatar
} from "../controllers/userController.js";
import {
  blockUserValidator,
  getUsersValidator,
  updateProfileValidator,
  userIdValidator
} from "../validators/userValidators.js";

const router = express.Router();

router.get("/me", protect, getCurrentUser);
router.put("/me", protect, updateProfileValidator, validate, updateCurrentUser);
router.put("/me/avatar", protect, uploadAvatar);
router.get("/pending", protect, authorize("admin"), getPendingAlumni);
router.get("/", protect, getUsersValidator, validate, getUsers);
router.get("/alumni/:id", protect, userIdValidator, validate, getAlumniProfileByUserId);
router.get("/student/:id", protect, userIdValidator, validate, getStudentProfileByUserId);
router.get("/:id", protect, userIdValidator, validate, getUserById);
router.put("/approve/:id", protect, authorize("admin"), userIdValidator, validate, approveUser);
router.put("/block/:id", protect, authorize("admin"), blockUserValidator, validate, setUserBlockStatus);
router.delete("/:id", protect, authorize("admin"), userIdValidator, validate, deleteUser);

export default router;
