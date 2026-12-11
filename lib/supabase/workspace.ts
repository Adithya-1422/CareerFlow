
import type { WorkspaceSettings } from "@/lib/settings";

import {
  getUserProfile,
  updateUserProfile,
} from "@/lib/supabase/profile";

import {
  getCloudSettings,
  updateCloudSettings,
  resetCloudSettings,
} from "@/lib/supabase/settings";

import {
  mapCloudToWorkspaceSettings,
  mapWorkspaceToProfileUpdate,
  mapWorkspaceToCloudSettings,
} from "@/lib/supabase/settings-mapper";

// CLOUD WORKSPACE EVENT

export const CLOUD_SETTINGS_EVENT =
  "careerflow-cloud-settings-updated";

// NOTIFY DASHBOARD COMPONENTS

function notifyWorkspaceUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new Event(CLOUD_SETTINGS_EVENT)
    );
  }
}

// LOAD COMPLETE WORKSPACE SETTINGS

export async function getCloudWorkspace():
  Promise<WorkspaceSettings> {

  const [profile, settings] = await Promise.all([
    getUserProfile(),
    getCloudSettings(),
  ]);

  if (!profile) {
    throw new Error("User profile not found.");
  }

  if (profile.id !== settings.user_id) {
    throw new Error("Workspace account mismatch.");
  }

  return mapCloudToWorkspaceSettings(
    profile,
    settings
  );
}

// SAVE PERSONAL PROFILE

export async function saveCloudProfile(
  workspace: WorkspaceSettings
): Promise<void> {

  const updates =
    mapWorkspaceToProfileUpdate(workspace);

  await updateUserProfile(updates);

  notifyWorkspaceUpdated();
}

// SAVE WORKSPACE PREFERENCES

export async function saveCloudPreferences(
  workspace: WorkspaceSettings
): Promise<void> {

  const updates =
    mapWorkspaceToCloudSettings(workspace);

  await updateCloudSettings(updates);

  notifyWorkspaceUpdated();
}

// RESET WORKSPACE PREFERENCES

export async function resetCloudWorkspace():
  Promise<WorkspaceSettings> {

  await resetCloudSettings();

  notifyWorkspaceUpdated();

  return getCloudWorkspace();
}

