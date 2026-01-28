import { supabaseAdmin } from "../config/supabase.js";

export class BookingService {
  async createBooking(userId: string, courtId: string, slotId: string) {
    // 1. Check slot availability
    const { data: slot, error: slotError } = await supabaseAdmin
      .from("slots")
      .select("*")
      .eq("id", slotId)
      .eq("is_available", true)
      .single();

    if (slotError || !slot) {
      throw new Error("Slot not available");
    }

    // 2. Lock slot (update to unavailable)
    const { error: lockError } = await supabaseAdmin
      .from("slots")
      .update({ is_available: false })
      .eq("id", slotId);

    if (lockError) {
      throw new Error("Failed to lock slot");
    }

    // 3. Create booking
    const { data: booking, error: bookingError } = await supabaseAdmin
      .from("bookings")
      .insert({
        user_id: userId,
        court_id: courtId,
        slot_id: slotId,
        status: "CONFIRMED",
      })
      .select()
      .single();

    if (bookingError) {
      // Rollback: unlock slot
      await supabaseAdmin
        .from("slots")
        .update({ is_available: true })
        .eq("id", slotId);

      throw new Error("Failed to create booking");
    }

    return booking;
  }

  async getUserBookings(userId: string) {
    const { data, error } = await supabaseAdmin
      .from("bookings")
      .select(
        `
        *,
        courts(*),
        slots(*)
      `,
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data;
  }

  async cancelBooking(bookingId: string, userId: string) {
    const { data: booking, error: fetchError } = await supabaseAdmin
      .from("bookings")
      .select("*, slots(*)")
      .eq("id", bookingId)
      .eq("user_id", userId)
      .single();

    if (fetchError || !booking) {
      throw new Error("Booking not found");
    }

    // Update booking status
    await supabaseAdmin
      .from("bookings")
      .update({ status: "CANCELLED" })
      .eq("id", bookingId);

    // Release slot
    await supabaseAdmin
      .from("slots")
      .update({ is_available: true })
      .eq("id", booking.slot_id);

    return booking;
  }
}
