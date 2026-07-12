import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  acceptRequest,
  cancelConnection,
  getConnections,
  rejectRequest,
  sendRequest
} from "../controllers/networkController.js";
import { validate } from "../middleware/validationMiddleware.js";
import {
  connectionIdValidator,
  sendRequestValidator
} from "../validators/networkValidators.js";

const router = express.Router();

router.get("/", protect, getConnections);
router.post("/send", protect, sendRequestValidator, validate, sendRequest);
router.put("/accept/:id", protect, connectionIdValidator, validate, acceptRequest);
router.put("/reject/:id", protect, connectionIdValidator, validate, rejectRequest);
router.delete("/:id", protect, connectionIdValidator, validate, cancelConnection);

export default router;
