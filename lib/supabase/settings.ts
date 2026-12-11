
import { createClient } from "@/lib/supabase/client";

// CLOUD SETTINGS TYPE

export interface CloudSettings {
  user_id: string;

  // APPEARANCE

  theme: "light" | "dark" | "system";
  compact_mode: boolean;
  animations: boolean;

  // NOTIFICATION PREFERENCES

  interview_reminders: boolean;
  overdue_interviews: boolean;
  application_follow_ups: boolean;
  job_offer_alerts: boolean;
  goal_achievements: boolean;

  interview_reminder_hours: number;
  follow_up_days: number;

  // CAREER PREFERENCES

  monthly_goal: number;
  preferred_role: string;
  preferred_location: string;
  preferred_employment_type: string;

  // TIMESTAMPS

  created_at: string;
  updated_at: string;
}

// EDITABLE SETTINGS

export type CloudSettingsUpdate = Partial<
  Omit<
    CloudSettings,
    "user_id" | "created_at" | "updated_at"
  >
>;

// GET AUTHENTICATED USER SETTINGS

export async function getCloudSettings():
  Promise<CloudSettings> {

  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Authentication required.");
  }

  const { data, error } = await supabase
    .from("settings")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (error) {
    throw error;
  }

  return data as CloudSettings;
}

// UPDATE AUTHENTICATED USER SETTINGS

export async function updateCloudSettings(
  updates: CloudSettingsUpdate
): Promise<CloudSettings> {

  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Authentication required.");
  }

  // UPDATE DATABASE SETTINGS

  const { data, error } = await supabase
    .from("settings")
    .update(updates)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data as CloudSettings;
}

// RESET CLOUD PREFERENCES

export async function resetCloudSettings():
  Promise<CloudSettings> {

  return updateCloudSettings({

    theme: "light",
    compact_mode: false,
    animations: true,

    interview_reminders: true,
    overdue_interviews: true,
    application_follow_ups: true,
    job_offer_alerts: true,
    goal_achievements: true,

    interview_reminder_hours: 24,
    follow_up_days: 7,

    monthly_goal: 60,
    preferred_role: "",
    preferred_location: "",
    preferred_employment_type: "Full-time",

  });
}
