import { supabaseAdmin } from "../config/supabase.js";

export class CourtService {
  async getAllCourts() {
    const { data, error } = await supabaseAdmin
      .from("courts")
      .select("*")
      .eq("is_active", true)
      .order("name");

    if (error) throw error;
    return data;
  }

  async getCourtById(courtId: string) {
    const { data, error } = await supabaseAdmin
      .from("courts")
      .select("*")
      .eq("id", courtId)
      .single();

    if (error) throw error;
    return data;
  }

  async getAvailableSlots(courtId: string, date?: string) {
    let query = supabaseAdmin
      .from("slots")
      .select("*")
      .eq("court_id", courtId)
      .eq("is_available", true)
      .order("start_time");

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      query = query
        .gte("start_time", startOfDay.toISOString())
        .lte("start_time", endOfDay.toISOString());
    }

    const { data, error } = await query;

    if (error) throw error;
    return data;
  }

  async createCourt(courtData: any) {
    const { data, error } = await supabaseAdmin
      .from("courts")
      .insert(courtData)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async createSlots(
    courtId: string,
    date: string,
    startHour: number,
    endHour: number,
  ) {
    const slots = [];
    const baseDate = new Date(date);

    for (let hour = startHour; hour < endHour; hour++) {
      const startTime = new Date(baseDate);
      startTime.setHours(hour, 0, 0, 0);

      const endTime = new Date(baseDate);
      endTime.setHours(hour + 1, 0, 0, 0);

      slots.push({
        court_id: courtId,
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
        is_available: true,
      });
    }

    const { data, error } = await supabaseAdmin
      .from("slots")
      .insert(slots)
      .select();

    if (error) throw error;
    return data;
  }
}
