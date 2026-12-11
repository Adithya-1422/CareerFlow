
import type { WorkspaceSettings } from "@/lib/settings";

import type { UserProfile } from "@/lib/supabase/profile";

import type {
  CloudSettings,
  CloudSettingsUpdate,
} from "@/lib/supabase/settings";

import type {
  ProfileUpdate,
} from "@/lib/supabase/profile";

// CONVERT CLOUD DATA INTO FRONTEND SETTINGS

export function mapCloudToWorkspaceSettings(
  profile: UserProfile,
  settings: CloudSettings
): WorkspaceSettings {

  return {

    // PERSONAL PROFILE

    profile: {
      fullName: profile.full_name || "",
      email: profile.email || "",
      professionalTitle:
        profile.professional_title || "",
      location: profile.location || "",
      phone: profile.phone || "",
      linkedin: profile.linkedin || "",
      github: profile.github || "",
      careerObjective:
        profile.career_objective || "",
      bio: profile.bio || "",
    },

    // APPEARANCE

    appearance: {
      theme: settings.theme,
      compactMode: settings.compact_mode,
      animations: settings.animations,
    },

    // NOTIFICATIONS

    notifications: {
      interviewReminders:
        settings.interview_reminders,

      overdueInterviews:
        settings.overdue_interviews,

      applicationFollowUps:
        settings.application_follow_ups,

      jobOfferAlerts:
        settings.job_offer_alerts,

      goalAchievements:
        settings.goal_achievements,

      interviewReminderHours:
        settings.interview_reminder_hours,

      followUpDays:
        settings.follow_up_days,
    },

    // CAREER PREFERENCES

    career: {
      monthlyGoal:
        settings.monthly_goal,

      preferredRole:
        settings.preferred_role,

      preferredLocation:
        settings.preferred_location,

      preferredEmploymentType:
        settings.preferred_employment_type as
          WorkspaceSettings["career"]["preferredEmploymentType"],
    },
  };
}

// CONVERT FRONTEND PROFILE INTO DATABASE FORMAT

export function mapWorkspaceToProfileUpdate(
  settings: WorkspaceSettings
): ProfileUpdate {

  return {
    full_name:
      settings.profile.fullName.trim(),

    professional_title:
      settings.profile.professionalTitle.trim(),

    location:
      settings.profile.location.trim(),

    phone:
      settings.profile.phone.trim(),

    linkedin:
      settings.profile.linkedin.trim(),

    github:
      settings.profile.github.trim(),

    career_objective:
      settings.profile.careerObjective.trim(),

    bio:
      settings.profile.bio.trim(),
  };
}

// CONVERT FRONTEND PREFERENCES INTO DATABASE FORMAT

export function mapWorkspaceToCloudSettings(
  settings: WorkspaceSettings
): CloudSettingsUpdate {

  return {

    // APPEARANCE

    theme:
      settings.appearance.theme,

    compact_mode:
      settings.appearance.compactMode,

    animations:
      settings.appearance.animations,

    // NOTIFICATION PREFERENCES

    interview_reminders:
      settings.notifications.interviewReminders,

    overdue_interviews:
      settings.notifications.overdueInterviews,

    application_follow_ups:
      settings.notifications.applicationFollowUps,

    job_offer_alerts:
      settings.notifications.jobOfferAlerts,

    goal_achievements:
      settings.notifications.goalAchievements,

    interview_reminder_hours:
      settings.notifications.interviewReminderHours,

    follow_up_days:
      settings.notifications.followUpDays,

    // CAREER PREFERENCES

    monthly_goal:
      settings.career.monthlyGoal,

    preferred_role:
      settings.career.preferredRole,

    preferred_location:
      settings.career.preferredLocation,

    preferred_employment_type:
      settings.career.preferredEmploymentType,
  };
}
