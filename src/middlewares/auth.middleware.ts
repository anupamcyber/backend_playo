import express from "express";
import { supabase } from "../config/supabase.js";

export interface AuthRequest extends express.Request {
  user?: any;
}

export const authenticate = async (
  req: AuthRequest,
  res: express.Response,
  next: express.NextFunction,
): Promise<void> => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");

    if (!token) {
      res.status(401).json({ error: "No token provided" });
      return;
    }

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(token);

    if (error || !user) {
      res.status(401).json({ error: "Invalid token" });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(500).json({ error: "Authentication failed" });
  }
};
