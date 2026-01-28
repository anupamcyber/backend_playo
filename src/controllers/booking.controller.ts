import express from "express";
import type { AuthRequest } from "../middlewares/auth.middleware.js";
import { BookingService } from "../services/booking.service.js";

const bookingService = new BookingService();

export const createBooking = async (
  req: AuthRequest,
  res: express.Response,
): Promise<void> => {
  try {
    const { courtId, slotId } = req.body;
    const userId = req.user.id;

    const booking = await bookingService.createBooking(userId, courtId, slotId);

    res.status(201).json({ success: true, data: booking });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
};

export const getMyBookings = async (
  req: AuthRequest,
  res: express.Response,
): Promise<void> => {
  try {
    const bookings = await bookingService.getUserBookings(req.user.id);
    res.json({ success: true, data: bookings });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const cancelBooking = async (
  req: AuthRequest,
  res: express.Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const booking = await bookingService.cancelBooking(id, req.user.id);
    res.json({ success: true, data: booking });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
};
