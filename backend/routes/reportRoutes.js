import express from "express";
import { dashboardReport, eventReport } from "../controllers/reportController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/overview", protect, authorize("admin"), dashboardReport);
router.get("/events", protect, authorize("admin"), eventReport);

export default router;
