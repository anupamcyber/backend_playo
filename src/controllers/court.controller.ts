import express from "express";
import type { AuthRequest } from "../middlewares/auth.middleware.js";
import { CourtService } from "../services/court.service.js";

const courtService = new CourtService();

export const getAllCourts = async (
  req: express.Request,
  res: express.Response,
): Promise<void> => {
  try {
    const courts = await courtService.getAllCourts();
    res.json({ success: true, data: courts });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getCourtById = async (
  req: express.Request,
  res: express.Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const court = await courtService.getCourtById(id);
    res.json({ success: true, data: court });
  } catch (error: any) {
    res.status(404).json({ success: false, error: "Court not found" });
  }
};

export const getAvailableSlots = async (
  req: express.Request,
  res: express.Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const date = req.query.date as string;

    const slots = await courtService.getAvailableSlots(id, date);
    res.json({ success: true, data: slots });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createCourt = async (
  req: AuthRequest,
  res: express.Response,
): Promise<void> => {
  try {
    const court = await courtService.createCourt(req.body);
    res.status(201).json({ success: true, data: court });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
};

export const createSlots = async (
  req: AuthRequest,
  res: express.Response,
): Promise<void> => {
  try {
    const { courtId, date, startHour, endHour } = req.body;
    const slots = await courtService.createSlots(
      courtId,
      date,
      startHour,
      endHour,
    );
    res.status(201).json({ success: true, data: slots });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
};
