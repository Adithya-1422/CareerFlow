
import {
  getApplications,
} from "@/lib/applications";

import {
  getInterviews,
} from "@/lib/interviews";

// APPEARANCE TYPES

export type ThemeMode =
  | "light"
  | "dark"
  | "system";

// USER PROFILE

export type UserProfile = {
  fullName: string;
  email: string;
  professionalTitle: string;
  location: string;
  phone: string;
  linkedin: string;
  github: string;
  careerObjective: string;
  bio: string;
};

// NOTIFICATION PREFERENCES

export type NotificationPreferences = {
  interviewReminders: boolean;
  overdueInterviews: boolean;
  applicationFollowUps: boolean;
  jobOfferAlerts: boolean;
  goalAchievements: boolean;
  interviewReminderHours: number;
  followUpDays: number;
};

// WORKSPACE PREFERENCES

export type WorkspaceSettings = {
  profile: UserProfile;
  appearance: {
    theme: ThemeMode;
    compactMode: boolean;
    animations: boolean;
  };
  notifications: NotificationPreferences;
  career: {
    monthlyGoal: number;
    preferredRole: string;
    preferredLocation: string;
    preferredEmploymentType: string;
  };
};

// STORAGE CONFIGURATION

export const SETTINGS_STORAGE_KEY =
  "careerflow-settings";

export const SETTINGS_EVENT =
  "careerflow-settings-updated";

export const MONTHLY_GOAL_KEY =
  "careerflow-monthly-goal";

// DEFAULT SETTINGS

export const defaultSettings: WorkspaceSettings = {
  profile: {
    fullName: "Adithya Nandan",
    email: "",
    professionalTitle: "Aspiring Data Analyst",
    location: "Chennai, India",
    phone: "",
    linkedin: "",
    github: "",
    careerObjective: "Data Analytics and Business Intelligence",
    bio: "",
  },

  appearance: {
    theme: "light",
    compactMode: false,
    animations: true,
  },

  notifications: {
    interviewReminders: true,
    overdueInterviews: true,
    applicationFollowUps: true,
    jobOfferAlerts: true,
    goalAchievements: true,
    interviewReminderHours: 24,
    followUpDays: 7,
  },

  career: {
    monthlyGoal: 60,
    preferredRole: "Data Analyst",
    preferredLocation: "",
    preferredEmploymentType: "Full-time",
  },
};

// VALIDATE NUMERIC SETTINGS

function positiveInteger(
  value: unknown,
  fallback: number,
  maximum: number
): number {
  return typeof value === "number" &&
    Number.isInteger(value) &&
    value > 0 &&
    value <= maximum
      ? value
      : fallback;
}

// RETRIEVE SAVED SETTINGS

export function getSettings(): WorkspaceSettings {
  if (typeof window === "undefined") {
    return structuredClone(defaultSettings);
  }

  const saved = localStorage.getItem(
    SETTINGS_STORAGE_KEY
  );

  const parsed = saved ? JSON.parse(saved) : {};

  if (
    !parsed ||
    typeof parsed !== "object" ||
    Array.isArray(parsed)
  ) {
    throw new Error("Invalid workspace settings");
  }

  const settings: WorkspaceSettings = {
    profile: {
      ...defaultSettings.profile,
      ...parsed.profile,
    },

    appearance: {
      ...defaultSettings.appearance,
      ...parsed.appearance,
    },

    notifications: {
      ...defaultSettings.notifications,
      ...parsed.notifications,
    },

    career: {
      ...defaultSettings.career,
      ...parsed.career,
    },
  };

  // VALIDATE THEME

  if (
    !["light", "dark", "system"].includes(
      settings.appearance.theme
    )
  ) {
    settings.appearance.theme = "light";
  }

  // VALIDATE REMINDER INTERVALS

  settings.notifications.interviewReminderHours =
    positiveInteger(
      settings.notifications.interviewReminderHours,
      24,
      168
    );

  settings.notifications.followUpDays =
    positiveInteger(
      settings.notifications.followUpDays,
      7,
      90
    );

  // SYNCHRONIZE EXISTING MONTHLY GOAL

  const existingGoal = localStorage.getItem(
    MONTHLY_GOAL_KEY
  );

  settings.career.monthlyGoal = positiveInteger(
    existingGoal !== null
      ? Number(existingGoal)
      : settings.career.monthlyGoal,
    60,
    10000
  );

  return settings;
}

// SAVE SETTINGS

export function saveSettings(
  settings: WorkspaceSettings
): void {
  if (typeof window === "undefined") return;

  const goal = positiveInteger(
    settings.career.monthlyGoal,
    60,
    10000
  );

  const updated = {
    ...settings,
    career: {
      ...settings.career,
      monthlyGoal: goal,
    },
  };

  localStorage.setItem(
    SETTINGS_STORAGE_KEY,
    JSON.stringify(updated)
  );

  localStorage.setItem(
    MONTHLY_GOAL_KEY,
    String(goal)
  );

  window.dispatchEvent(
    new Event(SETTINGS_EVENT)
  );
}

// RESET PREFERENCES

export function resetSettings(): void {
  saveSettings(
    structuredClone(defaultSettings)
  );
}

// GENERATE PROFILE INITIALS

export function getProfileInitials(
  fullName: string
): string {
  const initials = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join("")
    .toUpperCase();

  return initials || "CF";
}

// RESOLVE SYSTEM THEME

export function resolveTheme(
  theme: ThemeMode
): "light" | "dark" {
  if (theme !== "system") {
    return theme;
  }

  if (typeof window === "undefined") {
    return "light";
  }

  return window.matchMedia(
    "(prefers-color-scheme: dark)"
  ).matches
    ? "dark"
    : "light";
}

// APPLY APPEARANCE PREFERENCES

export function applyAppearance(
  settings: WorkspaceSettings
): void {
  if (typeof document === "undefined") return;

  const theme = resolveTheme(
    settings.appearance.theme
  );

  document.documentElement.dataset.theme =
    theme;

  document.documentElement.classList.toggle(
    "dark",
    theme === "dark"
  );

  document.documentElement.dataset.compact =
    String(settings.appearance.compactMode);

  document.documentElement.dataset.animations =
    String(settings.appearance.animations);
}

// GET WORKSPACE DATA STATISTICS

export function getWorkspaceStatistics() {
  const applications = getApplications();
  const interviews = getInterviews();

  return {
    applications: applications.length,
    interviews: interviews.length,
    offers: applications.filter(
      (item) => item.status === "Offer"
    ).length,
    completedInterviews: interviews.filter(
      (item) => item.status === "Completed"
    ).length,
  };
}

// EXPORT WORKSPACE BACKUP

export function exportWorkspaceData(): void {
  if (typeof window === "undefined") return;

  const backup = {
    application: "CareerFlow",
    version: 1,
    exportedAt: new Date().toISOString(),

    data: {
      applications: getApplications(),
      interviews: getInterviews(),
      settings: getSettings(),

      readNotifications: JSON.parse(
        localStorage.getItem(
          "careerflow-read-notifications"
        ) || "[]"
      ),
    },
  };

  const blob = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download =
    `careerflow-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;

  document.body.appendChild(link);

  link.click();

  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}
