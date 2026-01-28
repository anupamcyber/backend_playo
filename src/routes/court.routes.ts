import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import * as courtController from "../controllers/court.controller.js";

const router = Router();

// Public routes
router.get("/", courtController.getAllCourts);
router.get("/:id", courtController.getCourtById);
router.get("/:id/slots", courtController.getAvailableSlots);

// Admin routes
router.post("/", authenticate, courtController.createCourt);
router.post("/slots", authenticate, courtController.createSlots);

export default router;
