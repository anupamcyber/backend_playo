import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import * as bookingController from "../controllers/booking.controller.js";

const router = Router();

router.post("/", authenticate, bookingController.createBooking);
router.get("/my", authenticate, bookingController.getMyBookings);
router.delete("/:id", authenticate, bookingController.cancelBooking);

export default router;
