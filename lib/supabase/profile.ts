
import { createClient } from "@/lib/supabase/client";

// PROFILE TYPE

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  professional_title: string;
  location: string;
  phone: string;
  linkedin: string;
  github: string;
  career_objective: string;
  bio: string;
  created_at: string;
  updated_at: string;
}

// EDITABLE PROFILE FIELDS

export type ProfileUpdate = Partial<
  Pick<
    UserProfile,
    | "full_name"
    | "professional_title"
    | "location"
    | "phone"
    | "linkedin"
    | "github"
    | "career_objective"
    | "bio"
  >
>;

// GET AUTHENTICATED USER PROFILE

export async function getUserProfile():
  Promise<UserProfile | null> {

  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) {
    throw authError;
  }

  if (!user) {
    return null;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error) {
    throw error;
  }

  return {
    ...data,
    email: user.email ?? data.email,
  } as UserProfile;
}

// UPDATE AUTHENTICATED USER PROFILE

export async function updateUserProfile(
  updates: ProfileUpdate
): Promise<UserProfile> {

  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Authentication required.");
  }

  const { data, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", user.id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return {
    ...data,
    email: user.email ?? data.email,
  } as UserProfile;
}

// GENERATE PROFILE INITIALS

export function getProfileInitials(
  fullName: string
): string {

  const words = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) {
    return "U";
  }

  if (words.length === 1) {
    return words[0]
      .slice(0, 2)
      .toUpperCase();
  }

  return (
    words[0][0] +
    words[words.length - 1][0]
  ).toUpperCase();
}

// GET USER FIRST NAME

export function getFirstName(
  fullName: string
): string {

  return fullName.trim().split(/\s+/)[0]
    || "there";
}
