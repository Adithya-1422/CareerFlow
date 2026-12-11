import { createClient } from "@/lib/supabase/client";

import {
  STORAGE_KEY,
  type Application,
} from "@/lib/applications";

import {
  INTERVIEW_STORAGE_KEY,
  isValidMeetingUrl,
  type Interview,
} from "@/lib/interviews";

import {
  SETTINGS_STORAGE_KEY,
  MONTHLY_GOAL_KEY,
  SETTINGS_EVENT,
  defaultSettings,
  type WorkspaceSettings,
} from "@/lib/settings";

import {
  NOTIFICATION_STORAGE_KEY,
  NOTIFICATION_EVENT,
} from "@/lib/notifications";

// BACKUP TYPE

export type WorkspaceBackup = {
  application: "CareerFlow";
  version: 1;
  exportedAt: string;

  data: {
    applications: Application[];
    interviews: Interview[];
    settings: WorkspaceSettings;
    readNotifications: string[];
  };
};

// VALIDATION HELPERS

function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function hasStrings(
  value: Record<string, unknown>,
  fields: string[]
): boolean {
  return fields.every(
    (field) => typeof value[field] === "string"
  );
}

function isValidDate(value: unknown): boolean {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function isIntegerInRange(
  value: unknown,
  min: number,
  max: number
): boolean {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
  );
}

// VALIDATE APPLICATION RECORDS

function isValidApplication(
  value: unknown
): value is Application {
  if (!isRecord(value)) return false;

  return (
    hasStrings(value, [
      "id",
      "company",
      "role",
      "location",
      "employmentType",
      "salary",
      "date",
      "status",
      "jobUrl",
      "notes",
    ]) &&

    ["Applied", "Interview", "Offer", "Rejected"]
      .includes(String(value.status)) &&

    isValidDate(value.date) &&

    String(value.id).trim().length > 0 &&

    String(value.company).trim().length > 0 &&

    String(value.role).trim().length > 0 &&

    (
      value.jobUrl === "" ||
      isValidMeetingUrl(String(value.jobUrl))
    )
  );
}

// VALIDATE INTERVIEW RECORDS

function isValidInterview(
  value: unknown
): value is Interview {
  if (!isRecord(value)) return false;

  return (
    hasStrings(value, [
      "id",
      "applicationId",
      "company",
      "role",
      "round",
      "date",
      "time",
      "mode",
      "meetingLink",
      "location",
      "interviewer",
      "notes",
      "status",
    ]) &&

    ["Scheduled", "Completed", "Cancelled"]
      .includes(String(value.status)) &&

    ["Online", "On-site", "Telephone"]
      .includes(String(value.mode)) &&

    isValidDate(value.date) &&

    /^([01]\d|2[0-3]):[0-5]\d$/
      .test(String(value.time)) &&

    isIntegerInRange(value.duration, 15, 480) &&

    String(value.id).trim().length > 0 &&

    (
      value.meetingLink === "" ||
      isValidMeetingUrl(String(value.meetingLink))
    )
  );
}

// VALIDATE SETTINGS

function isValidSettings(
  value: unknown
): value is WorkspaceSettings {
  if (!isRecord(value)) return false;

  const profile = value.profile;
  const appearance = value.appearance;
  const notifications = value.notifications;
  const career = value.career;

  if (
    !isRecord(profile) ||
    !isRecord(appearance) ||
    !isRecord(notifications) ||
    !isRecord(career)
  ) {
    return false;
  }

  const profileValid = hasStrings(
    profile,
    Object.keys(defaultSettings.profile)
  );

  const appearanceValid =
    ["light", "dark", "system"]
      .includes(String(appearance.theme)) &&

    typeof appearance.compactMode === "boolean" &&

    typeof appearance.animations === "boolean";

  const notificationsValid =
    [
      "interviewReminders",
      "overdueInterviews",
      "applicationFollowUps",
      "jobOfferAlerts",
      "goalAchievements",
    ].every(
      (key) =>
        typeof notifications[key] === "boolean"
    ) &&

    isIntegerInRange(
      notifications.interviewReminderHours,
      1,
      168
    ) &&

    isIntegerInRange(
      notifications.followUpDays,
      1,
      90
    );

  const careerValid =
    isIntegerInRange(
      career.monthlyGoal,
      1,
      10000
    ) &&

    hasStrings(career, [
      "preferredRole",
      "preferredLocation",
      "preferredEmploymentType",
    ]);

  return (
    profileValid &&
    appearanceValid &&
    notificationsValid &&
    careerValid
  );
}

// VALIDATE BACKUP FILE

export function validateBackup(
  value: unknown
): WorkspaceBackup {
  if (!isRecord(value)) {
    throw new Error("Invalid backup file.");
  }

  if (value.application !== "CareerFlow") {
    throw new Error(
      "This is not a CareerFlow backup."
    );
  }

  if (value.version !== 1) {
    throw new Error(
      "Unsupported backup version."
    );
  }

  if (
    typeof value.exportedAt !== "string" ||
    !Number.isFinite(Date.parse(value.exportedAt))
  ) {
    throw new Error(
      "Invalid backup export date."
    );
  }

  if (!isRecord(value.data)) {
    throw new Error(
      "Backup data is missing."
    );
  }

  const data = value.data;

  if (
    !Array.isArray(data.applications) ||
    !data.applications.every(isValidApplication)
  ) {
    throw new Error(
      "Backup contains invalid application records."
    );
  }

  if (
    !Array.isArray(data.interviews) ||
    !data.interviews.every(isValidInterview)
  ) {
    throw new Error(
      "Backup contains invalid interview records."
    );
  }

  if (!isValidSettings(data.settings)) {
    throw new Error(
      "Backup contains invalid workspace settings."
    );
  }

  if (
    !Array.isArray(data.readNotifications) ||
    !data.readNotifications.every(
      (item) => typeof item === "string" && item.trim().length > 0
    )
  ) {
    throw new Error(
      "Backup contains invalid notification data."
    );
  }

  // CHECK DUPLICATE RECORD IDS

  const applicationIds = new Set(
    data.applications.map((item) => item.id)
  );

  const interviewIds = new Set(
    data.interviews.map((item) => item.id)
  );

  if (
    applicationIds.size !== data.applications.length ||
    interviewIds.size !== data.interviews.length
  ) {
    throw new Error(
      "Backup contains duplicate record IDs."
    );
  }

  return {
    application: "CareerFlow",
    version: 1,
    exportedAt: value.exportedAt,

    data: {
      applications: data.applications,
      interviews: data.interviews,
      settings: data.settings,
      readNotifications: [
        ...new Set<string>(data.readNotifications),
      ],
    },
  };
}

// READ BACKUP FILE

export async function readBackupFile(
  file: File
): Promise<WorkspaceBackup> {
  const maxSize = 10 * 1024 * 1024;

  if (!file.name.toLowerCase().endsWith(".json")) {
    throw new Error(
      "Please select a JSON backup file."
    );
  }

  if (file.size > maxSize) {
    throw new Error(
      "Backup file must be smaller than 10 MB."
    );
  }

  const content = await file.text();

  let parsed: unknown;

  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error(
      "The selected file contains invalid JSON."
    );
  }

  return validateBackup(parsed);
}

// GET BACKUP PREVIEW

export function getBackupSummary(
  backup: WorkspaceBackup
) {
  return {
    exportedAt: backup.exportedAt,
    applications: backup.data.applications.length,
    interviews: backup.data.interviews.length,
    profileName: backup.data.settings.profile.fullName,
    theme: backup.data.settings.appearance.theme,
    monthlyGoal: backup.data.settings.career.monthlyGoal,
  };
}

// RESTORE WORKSPACE

export function restoreWorkspaceBackup(
  backup: WorkspaceBackup
): void {
  if (typeof window === "undefined") return;

  const validated = validateBackup(backup);

  const data = validated.data;

  const entries: [string, string][] = [
    [
      STORAGE_KEY,
      JSON.stringify(data.applications),
    ],
    [
      INTERVIEW_STORAGE_KEY,
      JSON.stringify(data.interviews),
    ],
    [
      SETTINGS_STORAGE_KEY,
      JSON.stringify(data.settings),
    ],
    [
      MONTHLY_GOAL_KEY,
      String(data.settings.career.monthlyGoal),
    ],
    [
      NOTIFICATION_STORAGE_KEY,
      JSON.stringify(data.readNotifications),
    ],
  ];

  // KEEP PREVIOUS VALUES FOR ERROR RECOVERY

  const previous = entries.map(
    ([key]) => ({
      key,
      value: localStorage.getItem(key),
    })
  );

  try {
    entries.forEach(([key, value]) => {
      localStorage.setItem(key, value);
    });

  } catch {
    // ATTEMPT TO RESTORE PREVIOUS DATA

    try {
      previous.forEach(({ key, value }) => {
        if (value === null) {
          localStorage.removeItem(key);
        } else {
          localStorage.setItem(key, value);
        }
      });
    } catch {
      throw new Error(
        "Restoration and recovery failed. " +
        "Please use your previous backup."
      );
    }

    throw new Error(
      "Unable to restore backup. Previous data was restored."
    );
  }

  // SYNCHRONIZE THE WORKSPACE

  [
    "careerflow-applications-updated",
    "careerflow-interviews-updated",
    SETTINGS_EVENT,
    NOTIFICATION_EVENT,
  ].forEach((event) => {
    window.dispatchEvent(new Event(event));
  });
}

// =========================================
// RESET WORKSPACE DATA
// =========================================

export function resetWorkspaceData(
  confirmation: string
): void {
  if (typeof window === "undefined") return;

  // REQUIRE EXPLICIT CONFIRMATION

  if (confirmation !== "RESET") {
    throw new Error(
      "Type RESET to confirm workspace deletion."
    );
  }

  // WORKSPACE RECORDS TO CLEAR

  const keys = [
    STORAGE_KEY,
    INTERVIEW_STORAGE_KEY,
    NOTIFICATION_STORAGE_KEY,
  ];

  // KEEP PREVIOUS VALUES FOR ERROR RECOVERY

  const previous = keys.map((key) => ({
    key,
    value: localStorage.getItem(key),
  }));

  try {
    keys.forEach((key) => {
      localStorage.setItem(key, "[]");
    });
  } catch {
    // ATTEMPT TO RECOVER PREVIOUS RECORDS

    try {
      previous.forEach(({ key, value }) => {
        if (value === null) {
          localStorage.removeItem(key);
        } else {
          localStorage.setItem(key, value);
        }
      });
    } catch {
      throw new Error(
        "Reset and recovery failed. Restore your workspace from a backup."
      );
    }

    throw new Error(
      "Unable to reset workspace. Previous records were restored."
    );
  }

  // SYNCHRONIZE ALL DASHBOARD COMPONENTS

  const events = [
    "careerflow-applications-updated",
    "careerflow-interviews-updated",
    NOTIFICATION_EVENT,
  ];

  events.forEach((event) => {
    window.dispatchEvent(new Event(event));
  });
}


// CLOUD WORKSPACE DATA MANAGEMENT
// RPCs must be installed in Supabase before enabling the Settings controls.
// The server must derive ownership from auth.uid(), check the expected user,
// validate input and apply every mutation in one transaction under RLS.

const MAX_BACKUP_BYTES = 10 * 1024 * 1024;

async function authenticatedBackupClient() {
  const supabase = createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) throw new Error("Please sign in again.");
  return { supabase, userId: user.id };
}

function notifyCloudDataChanged(): void {
  if (typeof window === "undefined") return;
  [
    "careerflow-applications-updated",
    "careerflow-interviews-updated",
    "careerflow-cloud-settings-updated",
    NOTIFICATION_EVENT,
  ].forEach((event) => window.dispatchEvent(new Event(event)));
}

function validateCloudBackup(value: unknown): WorkspaceBackup {
  const backup = validateBackup(value);
  const ids = new Set(backup.data.applications.map((item) => item.id));
  for (const interview of backup.data.interviews) {
    if (interview.applicationId && !ids.has(interview.applicationId)) {
      throw new Error("Backup contains an interview linked to a missing application.");
    }
  }
  if (new TextEncoder().encode(JSON.stringify(backup)).length > MAX_BACKUP_BYTES) {
    throw new Error("Backup exceeds the 10 MB limit.");
  }
  return backup;
}

/** Export one authenticated account using a server-side snapshot. */
export async function getCloudWorkspaceBackup(): Promise<WorkspaceBackup> {
  const { supabase, userId } = await authenticatedBackupClient();
  const { data, error } = await supabase.rpc("careerflow_export_workspace", {
    p_expected_user: userId,
  });
  if (error) throw new Error(error.message);
  return validateCloudBackup(data);
}

export async function exportCloudWorkspaceBackup(): Promise<void> {
  if (typeof window === "undefined") throw new Error("Export is available in the browser only.");
  const backup = await getCloudWorkspaceBackup();
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  // Keep exported files compatible with the existing import size limit.
  if (blob.size > MAX_BACKUP_BYTES) throw new Error("Backup exceeds the 10 MB limit.");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `careerflow-backup-${backup.exportedAt.slice(0, 10)}.json`;
  document.body.appendChild(link);
  try { link.click(); } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

/** Replace career records and preferences; preserve the authenticated email.
 * IDs are regenerated by the server, with interview links remapped.
 * Read notification markers are intentionally not restored because IDs change.
 */
export async function restoreCloudWorkspaceBackup(
  backup: WorkspaceBackup,
  confirmation: string,
  expectedUserId: string
): Promise<void> {
  if (confirmation !== "RESTORE") throw new Error("Type RESTORE to confirm replacement.");
  const validated = validateCloudBackup(backup);
  const { supabase, userId } = await authenticatedBackupClient();
  if (userId !== expectedUserId) throw new Error("Account changed. Open the restore dialog again.");
  const { error } = await supabase.rpc("careerflow_restore_workspace", {
    p_expected_user: userId,
    p_backup: validated,
    p_confirmation: confirmation,
    p_mode: "replace",
  });
  if (error) throw new Error(error.message);
  notifyCloudDataChanged();
}

/** Delete career records and notification markers, not profile or preferences. */
export async function resetCloudWorkspaceData(
  confirmation: string,
  expectedUserId: string
): Promise<void> {
  if (confirmation !== "RESET") throw new Error("Type RESET to confirm workspace deletion.");
  const { supabase, userId } = await authenticatedBackupClient();
  if (userId !== expectedUserId) throw new Error("Account changed. Open the reset dialog again.");
  const { error } = await supabase.rpc("careerflow_reset_workspace", {
    p_expected_user: userId,
    p_confirmation: confirmation,
  });
  if (error) throw new Error(error.message);
  notifyCloudDataChanged();
}

/** Preview old browser records without uploading or deleting anything. */
export async function getLegacyWorkspacePreview(): Promise<WorkspaceBackup> {
  if (typeof window === "undefined") throw new Error("Browser storage is unavailable.");
  const { supabase, userId } = await authenticatedBackupClient();
  const applications: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  const interviews: unknown = JSON.parse(localStorage.getItem(INTERVIEW_STORAGE_KEY) ?? "[]");
  const { data, error } = await supabase.rpc("careerflow_export_workspace", {
    p_expected_user: userId,
  });
  if (error) throw new Error(error.message);
  const cloud = validateCloudBackup(data);
  return validateCloudBackup({
    application: "CareerFlow", version: 1, exportedAt: new Date().toISOString(),
    data: { applications, interviews, settings: cloud.data.settings, readNotifications: [] },
  });
}

/** Explicit append-only import. Never automatically claim shared browser data. */
export async function importLegacyWorkspace(
  preview: WorkspaceBackup,
  confirmation: string,
  expectedUserId: string
): Promise<void> {
  if (confirmation !== "IMPORT") throw new Error("Type IMPORT to confirm the browser records are yours.");
  const validated = validateCloudBackup(preview);
  const { supabase, userId } = await authenticatedBackupClient();
  if (userId !== expectedUserId) throw new Error("Account changed. Preview the import again.");
  const { error } = await supabase.rpc("careerflow_restore_workspace", {
    p_expected_user: userId,
    p_backup: validated,
    p_confirmation: confirmation,
    p_mode: "append",
  });
  if (error) throw new Error(error.message);
  // Keep original browser data as a recovery copy. Re-importing may duplicate records.
  notifyCloudDataChanged();
}

/** Capture the authenticated account when opening a destructive-action dialog. */
export async function getBackupAccountId(): Promise<string> {
  return (await authenticatedBackupClient()).userId;
}
