import express from "express";
import { UserService } from "../services/user.service.js";

const userService = new UserService();

export const registerUser = async (
  req: express.Request,
  res: express.Response,
): Promise<void> => {
  try {
    const { email, password, fullName, phone, role } = req.body;

    // Validate required fields
    if (!email || !password || !fullName || !phone) {
      res.status(400).json({
        success: false,
        error: "Missing required fields: email, password, fullName, phone",
      });
      return;
    }

    const user = await userService.registerUser({
      email,
      password,
      fullName,
      phone,
      role: role || "USER",
    });

    res.status(201).json({ success: true, data: user });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
};

export const getUserById = async (
  req: express.Request,
  res: express.Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const user = await userService.getUserById(id);
    res.json({ success: true, data: user });
  } catch (error: any) {
    res.status(404).json({ success: false, error: "User not found" });
  }
};
