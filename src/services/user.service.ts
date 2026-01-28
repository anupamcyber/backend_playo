import bcrypt from "bcrypt";
import { supabaseAdmin } from "../config/supabase.js";

export interface UserPayload {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  role?: string;
}

export class UserService {
  async registerUser(userData: UserPayload) {
    const { email, password, fullName, phone, role = "USER" } = userData;

    // Check if user already exists
    const { data: existingUser, error: checkError } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("email", email)
      .single();

    if (existingUser) {
      throw new Error("User with this email already exists");
    }

    // Check if auth user already exists
    const { data: authList } = await supabaseAdmin.auth.admin.listUsers();
    const authUserExists = authList?.users?.some((u) => u.email === email);

    if (authUserExists) {
      throw new Error("User with this email already exists in auth");
    }

    // Create auth user first
    const { data: authData, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

    if (authError) throw authError;
    if (!authData.user) throw new Error("Failed to create auth user");

    const userId = authData.user.id;

    // Create or update profile with the auth user's ID
    const { data: profileData, error: profileError } = await supabaseAdmin
      .from("profiles")
      .upsert(
        {
          id: userId,
          email,
          full_name: fullName,
          phone,
          role,
        },
        { onConflict: "id" },
      )
      .select();

    if (profileError) throw profileError;
    if (!profileData || profileData.length === 0) {
      throw new Error("Failed to create profile");
    }

    return profileData[0];
  }

  async getUserByEmail(email: string) {
    const { data, error } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .eq("email", email)
      .single();

    if (error) throw error;
    return data;
  }

  async getUserById(userId: string) {
    const { data, error } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) throw error;
    return data;
  }
}
