
"use client";
import {
  getCloudWorkspace,
  saveCloudProfile,
  saveCloudPreferences,
  resetCloudWorkspace,
} from "@/lib/supabase/workspace";
import { useEffect, useState, useRef } from "react";
import { getCloudApplications, APPLICATION_EVENT } from "@/lib/supabase/applications";
import { getCloudInterviews, INTERVIEW_EVENT } from "@/lib/supabase/interviews";

import {
  UserRound,
  Palette,
  Bell,
  Target,
  Database,
  Save,
  RotateCcw,
  Download,
  Sun,
  Moon,
  Monitor,
  CircleCheck,
  AlertTriangle,
  BriefcaseBusiness,
  CalendarDays,
  Trophy,
  ShieldCheck,
  X,
  RefreshCw,
  ChevronRight,
  Info,
  Upload,
 FileJson,
 Trash2,
} from "lucide-react";
import {
  readBackupFile,
  getBackupSummary,
  exportCloudWorkspaceBackup,
  restoreCloudWorkspaceBackup,
  resetCloudWorkspaceData,
  getLegacyWorkspacePreview,
  importLegacyWorkspace,
  getBackupAccountId,
  type WorkspaceBackup,
} from "@/lib/backup";

import {
  defaultSettings,
  getProfileInitials,
  type WorkspaceSettings,
  type UserProfile,
  type ThemeMode,
  type NotificationPreferences,
} from "@/lib/settings";

// TAB CONFIGURATION

const tabs = [
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "career", label: "Career Goals", icon: Target },
  { id: "data", label: "Data Management", icon: Database },
] as const;

type SettingsTab = (typeof tabs)[number]["id"];

// SHARED INPUT STYLE

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

const panelClass =
  "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8";

// REUSABLE TOGGLE COMPONENT

function Toggle({
  enabled,
  onChange,
  label,
  description,
}: {
  enabled: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-center justify-between gap-5 py-5">

      <div>

        <p className="text-sm font-semibold">
          {label}
        </p>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>

      </div>

      <button
        type="button"
        role="switch"
        aria-label={label}
        aria-checked={enabled}
        onClick={() => onChange(!enabled)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
          enabled
            ? "bg-emerald-600"
            : "bg-slate-300"
        }`}
      >

        <span
          className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
            enabled
              ? "translate-x-5"
              : "translate-x-0"
          }`}
        />

      </button>

    </div>
  );
}

// MAIN SETTINGS COMPONENT

export default function SettingsPage() {

  const [activeTab, setActiveTab] =
    useState<SettingsTab>("profile");

  const [settings, setSettings] =
    useState<WorkspaceSettings>(defaultSettings);

  const [savedSettings, setSavedSettings] =
    useState<WorkspaceSettings>(defaultSettings);

  const [workspaceStats, setWorkspaceStats] =
    useState({
      applications: 0,
      interviews: 0,
      offers: 0,
      completedInterviews: 0,
    });

  const [loaded, setLoaded] = useState(false);
  const [statsReady, setStatsReady] = useState(false);
  const [statsError, setStatsError] = useState("");
  const [statsRefresh, setStatsRefresh] = useState(0);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [saving, setSaving] = useState(false);

  const [resetModal, setResetModal] =
    useState(false);
const [backup, setBackup] =
  useState<WorkspaceBackup | null>(null);

const [backupFileName, setBackupFileName] =
  useState("");

const [importing, setImporting] =

  useState(false);
  const [dataBusy, setDataBusy] = useState(false);
  const busyRef = useRef(false);
  const [dialogAccount, setDialogAccount] = useState("");
  const [restoreConfirmation, setRestoreConfirmation] = useState("");
  const [legacyMode, setLegacyMode] = useState(false);
  const blocked = dataBusy || saving || importing;
  const hasChanges =
    JSON.stringify(settings) !==
    JSON.stringify(savedSettings);
    const [workspaceResetModal, setWorkspaceResetModal] =
  useState(false);

const [resetConfirmation, setResetConfirmation] =
  useState("");

  // LOAD SAVED SETTINGS

  
async function loadSettings() {
  setLoaded(false);
  setError("");

  try {
    const current = await getCloudWorkspace();

    setSettings(current);
    setSavedSettings(current);


  } catch (error) {
    console.error("Unable to load cloud settings:", error);

    setError("Unable to load workspace settings from Supabase.");

    return;
  }

  setLoaded(true);
}


  useEffect(() => {
    void loadSettings();
  }, []);

  useEffect(() => {
    let active = true;
    let requestId = 0;

    async function updateStatistics() {
      const id = ++requestId;
      setStatsReady(false);
      setStatsError("");
      try {
        const [applications, interviews] = await Promise.all([
          getCloudApplications(),
          getCloudInterviews(),
        ]);
        if (!active || id !== requestId) return;
        setWorkspaceStats({
          applications: applications.length,
          interviews: interviews.length,
          offers: applications.filter((job) => job.status === "Offer").length,
          completedInterviews: interviews.filter((item) => item.status === "Completed").length,
        });
        setStatsReady(true);
      } catch {
        if (!active || id !== requestId) return;
        setStatsError("Unable to load workspace statistics. Please retry.");
      }
    }

    void updateStatistics();
    const events = [APPLICATION_EVENT, INTERVIEW_EVENT, "focus"];
    events.forEach((event) => window.addEventListener(event, updateStatistics));
    return () => {
      active = false;
      events.forEach((event) => window.removeEventListener(event, updateStatistics));
    };
  }, [statsRefresh]);

  // TOAST TIMER

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [toast]);

  // ESCAPE KEY

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (!busyRef.current) setResetModal(false);
      }
    }

    window.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);

  // UPDATE PROFILE

  function updateProfile(
    field: keyof UserProfile,
    value: string
  ) {
    setSettings((previous) => ({
      ...previous,
      profile: {
        ...previous.profile,
        [field]: value,
      },
    }));
  }

  // UPDATE NOTIFICATION PREFERENCES

  function updateNotification<
    K extends keyof NotificationPreferences
  >(
    field: K,
    value: NotificationPreferences[K]
  ) {
    setSettings((previous) => ({
      ...previous,
      notifications: {
        ...previous.notifications,
        [field]: value,
      },
    }));
  }

  // SAVE ALL SETTINGS

  async function handleSave() {
  if (busyRef.current || saving || !loaded || !hasChanges) return;
    setError("");

    const name = settings.profile.fullName.trim();
    const email = settings.profile.email.trim();

    if (!name) {
      setActiveTab("profile");
      setError("Full name cannot be empty.");
      return;
    }

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      setActiveTab("profile");
      setError("Enter a valid email address.");
      return;
    }

    const goal = settings.career.monthlyGoal;

    if (
      !Number.isInteger(goal) ||
      goal < 1 ||
      goal > 10000
    ) {
      setActiveTab("career");
      setError(
        "Monthly goal must be between 1 and 10000."
      );
      return;
    }

    const hours =
      settings.notifications.interviewReminderHours;

    const days =
      settings.notifications.followUpDays;

    if (
      !Number.isInteger(hours) ||
      hours < 1 ||
      hours > 168 ||
      !Number.isInteger(days) ||
      days < 1 ||
      days > 90
    ) {
      setActiveTab("notifications");
      setError("Enter valid reminder intervals.");
      return;
    }

    
setSaving(true);
setToast("");

try {
  const updated: WorkspaceSettings = {
    ...settings,
    profile: {
      ...settings.profile,
      fullName: name,
      email: savedSettings.profile.email,
    },
  };

  // SAVE PERSONAL PROFILE

  if (
    JSON.stringify(updated.profile) !==
    JSON.stringify(savedSettings.profile)
  ) {
    await saveCloudProfile(updated);
  }

  // SAVE WORKSPACE PREFERENCES

  if (
    JSON.stringify(updated.appearance) !==
      JSON.stringify(savedSettings.appearance) ||
    JSON.stringify(updated.notifications) !==
      JSON.stringify(savedSettings.notifications) ||
    JSON.stringify(updated.career) !==
      JSON.stringify(savedSettings.career)
  ) {
    await saveCloudPreferences(updated);
  }

  // RELOAD SAVED SETTINGS

  const current = await getCloudWorkspace();

  setSettings(current);
  setSavedSettings(current);

  setToast("Settings saved successfully.");

} catch (error) {
  console.error("Unable to save cloud settings:", error);

  setError("Unable to save all changes. Please try again.");

} finally {
  setSaving(false);
}

  }

  // DISCARD UNSAVED CHANGES

  function discardChanges() {
    setSettings(
      structuredClone(savedSettings)
    );

    setError("");
    setToast("Unsaved changes discarded.");
  }

  // RESET SETTINGS

  async function handleReset() {
    if (busyRef.current || blocked) return;
    busyRef.current = true;
    setDataBusy(true);
    try {
      await resetCloudWorkspace();
      await loadSettings();

      setResetModal(false);

      setToast(
        "Default preferences restored."
      );

    } catch {
      setError("Unable to reset preferences.");
    } finally { busyRef.current = false; setDataBusy(false); }
  }

  // EXPORT BACKUP

  async function runDataOperation(action: () => Promise<void>) {
    if (busyRef.current || blocked) return;
    busyRef.current = true;
    setDataBusy(true);
    setError("");
    setToast("");
    try { await action(); }
    catch (error) { setError(error instanceof Error ? error.message : "Workspace operation failed."); }
    finally { busyRef.current = false; setDataBusy(false); }
  }

  function handleExport() {
    void runDataOperation(async () => {
      await exportCloudWorkspaceBackup();
      setToast("Workspace backup exported.");
    });
  }

  function openWorkspaceReset() {
    void runDataOperation(async () => {
      setDialogAccount(await getBackupAccountId());
      setResetConfirmation("");
      setWorkspaceResetModal(true);
    });
  }

  function closeWorkspaceReset() {
    if (busyRef.current) return;
    setWorkspaceResetModal(false);
    setResetConfirmation("");
    setDialogAccount("");
    setError("");
  }

  function handleWorkspaceReset() {
    if (resetConfirmation !== "RESET" || !dialogAccount) return;
    void runDataOperation(async () => {
      await resetCloudWorkspaceData(resetConfirmation, dialogAccount);
      setStatsRefresh(n => n + 1);
      setWorkspaceResetModal(false);
      setResetConfirmation("");
      setDialogAccount("");
      setToast("Workspace records deleted successfully.");
    });
  }

  function handleImportFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || busyRef.current || blocked) return;
    setImporting(true);
    void runDataOperation(async () => {
      try {
        const account = await getBackupAccountId();
        const validated = await readBackupFile(file);
        if (account !== await getBackupAccountId()) throw new Error("Account changed. Select the file again.");
        setDialogAccount(account);
        setLegacyMode(false);
        setRestoreConfirmation("");
        setBackupFileName(file.name);
        setBackup(validated);
      } finally { setImporting(false); }
    });
  }

  function handleLegacyPreview() {
    void runDataOperation(async () => {
      const account = await getBackupAccountId();
      const preview = await getLegacyWorkspacePreview();
      if (account !== await getBackupAccountId()) throw new Error("Account changed. Preview again.");
      if (!preview.data.applications.length && !preview.data.interviews.length) {
        setToast("No legacy browser records found."); return;
      }
      setDialogAccount(account);
      setLegacyMode(true);
      setRestoreConfirmation("");
      setBackupFileName("Legacy browser records");
      setBackup(preview);
    });
  }

  function handleRestoreBackup() {
    if (!backup || !dialogAccount || restoreConfirmation !== (legacyMode ? "IMPORT" : "RESTORE")) return;
    void runDataOperation(async () => {
      if (legacyMode) await importLegacyWorkspace(backup, restoreConfirmation, dialogAccount);
      else await restoreCloudWorkspaceBackup(backup, restoreConfirmation, dialogAccount);
      setBackup(null);
      setBackupFileName("");
      setDialogAccount("");
      setRestoreConfirmation("");
      setStatsRefresh(n => n + 1);
      if (!legacyMode) await loadSettings();
      setToast(legacyMode ? "Legacy records imported." : "Workspace restored successfully.");
    });
  }

  function cancelBackupRestore() {
    if (busyRef.current) return;
    setBackup(null);
    setBackupFileName("");
    setDialogAccount("");
    setRestoreConfirmation("");
    setError("");
  }

// BACKUP PREVIEW DATA

const backupSummary = backup
  ? getBackupSummary(backup)
  : null;



  if (!loaded) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">

        <div className="text-center">

          <RefreshCw
            size={28}
            className="mx-auto animate-spin text-emerald-600"
          />

          <p className="mt-4 text-sm text-slate-500">
            {error || "Loading workspace settings..."}
          </p>
          {error && <button onClick={() => void loadSettings()} className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-white">Retry</button>}

        </div>

      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-7">

      {/* TOAST */}

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-[100] flex max-w-[90vw] items-center gap-3 rounded-xl border border-emerald-200 bg-white p-4 text-sm font-medium text-emerald-700 shadow-xl"
        >

          <CircleCheck size={20} />

          {toast}

          <button
            aria-label="Dismiss notification"
            onClick={() => setToast("")}
          >
            <X size={17} />
          </button>

        </div>
      )}

      {/* PAGE HEADER */}

      <section className="flex flex-wrap items-end justify-between gap-4">

        <div>

          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600">
            Workspace Preferences
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
            Settings
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your profile, preferences and workspace data.
          </p>

        </div>

        <div className="flex flex-wrap gap-3">

          {hasChanges && (
            <button
              disabled={blocked}
              onClick={discardChanges}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Discard Changes
            </button>
          )}

          <button
            onClick={handleSave}
            disabled={!hasChanges || blocked || !loaded}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={18} />
            {saving ? "Saving..." : "Save Changes"}
          </button>

        </div>

      </section>

      {/* ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertTriangle size={19} />
          {error}
        </div>
      )}

      {/* UNSAVED CHANGES */}

      {hasChanges && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">

          <Info size={19} />

          You have unsaved changes. Save your settings
          before leaving this page.

        </div>
      )}

      {/* SETTINGS LAYOUT */}

      <section className="grid items-start gap-6 xl:grid-cols-[250px_minmax(0,1fr)]">

        {/* SETTINGS NAVIGATION */}

        <aside className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">

          <p className="px-3 pb-3 pt-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Preferences
          </p>

          <nav className="flex gap-2 overflow-x-auto xl:flex-col">

            {tabs.map((tab) => (
              <button
                key={tab.id}
                aria-pressed={activeTab === tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setError("");
                }}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  activeTab === tab.id
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-slate-500 hover:bg-slate-50"
                }`}
              >

                <tab.icon size={19} />

                <span className="flex-1">
                  {tab.label}
                </span>

                {activeTab === tab.id && (
                  <ChevronRight
                    size={16}
                    className="hidden xl:block"
                  />
                )}

              </button>
            ))}

          </nav>

        </aside>

        <div className="min-w-0 space-y-6">

          {/* PROFILE TAB */}

          {activeTab === "profile" && (
            <section className={panelClass}>

              <h2 className="text-xl font-bold">
                Personal Information
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Update your personal and professional details.
              </p>

              <div className="my-7 flex flex-wrap items-center gap-5 rounded-2xl bg-slate-50 p-5">

                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-3xl font-bold text-emerald-700">

                  {getProfileInitials(
                    settings.profile.fullName
                  )}

                </div>

                <div className="min-w-0">

                  <h3 className="break-words text-lg font-bold">

                    {settings.profile.fullName ||
                      "Your Name"}

                  </h3>

                  <p className="mt-1 text-sm text-slate-500">

                    {settings.profile.professionalTitle ||
                      "Professional title"}

                  </p>

                  <span className="mt-2 inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
                    CareerFlow Member
                  </span>

                </div>

              </div>

              <div className="grid gap-5 md:grid-cols-2">

                {([
                  {
                    key: "fullName",
                    label: "Full Name *",
                    type: "text",
                    placeholder: "Your full name",
                  },
                  {
                    key: "email",
                    label: "Email Address (Read-only)",
                    type: "email",
                    placeholder: "you@example.com",
                  },
                  {
                    key: "professionalTitle",
                    label: "Professional Title",
                    type: "text",
                    placeholder: "Data Analyst",
                  },
                  {
                    key: "location",
                    label: "Location",
                    type: "text",
                    placeholder: "City, Country",
                  },
                  {
                    key: "phone",
                    label: "Phone Number",
                    type: "tel",
                    placeholder: "+91...",
                  },
                  {
                    key: "linkedin",
                    label: "LinkedIn Profile",
                    type: "url",
                    placeholder: "https://linkedin.com/in/...",
                  },
                  {
                    key: "github",
                    label: "GitHub Profile",
                    type: "url",
                    placeholder: "https://github.com/...",
                  },
                  {
                    key: "careerObjective",
                    label: "Career Objective",
                    type: "text",
                    placeholder: "Your career direction",
                  },
                ] as const).map((field) => (
                    
                  <label
                    key={field.key}
                    className="space-y-2"
                  >

                    <span className="text-sm font-semibold">
                      {field.label}
                    </span>

                   
<input
  type={field.type}
  value={settings.profile[field.key]}
  placeholder={field.placeholder}
  readOnly={field.key === "email"}
  onChange={(event) => {
    if (field.key !== "email") {
      updateProfile(
        field.key,
        event.target.value
      );
    }
  }}
  className={`${inputClass} ${
    field.key === "email"
      ? "cursor-not-allowed opacity-70"
      : ""
  }`}
/>


                  </label>
                ))}

              </div>

              <label className="mt-6 block space-y-2">

                <span className="text-sm font-semibold">
                  About Me
                </span>

                <textarea
                  rows={5}
                  maxLength={1000}
                  value={settings.profile.bio}
                  onChange={(event) =>
                    updateProfile(
                      "bio",
                      event.target.value
                    )
                  }
                  placeholder="Tell us about your skills, interests and professional goals..."
                  className={`${inputClass} resize-y`}
                />

                <span className="block text-right text-xs text-slate-400">
                  {settings.profile.bio.length}/1000
                </span>

              </label>

            </section>
          )}

          {/* APPEARANCE TAB */}

          {activeTab === "appearance" && (
            <section className={panelClass}>

              <h2 className="text-xl font-bold">
                Appearance
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Personalize the look and feel of your workspace.
              </p>

              <div className="mt-8">

                <h3 className="text-sm font-semibold">
                  Color Theme
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Choose your preferred workspace theme.
                </p>

                <div className="mt-5 grid gap-4 sm:grid-cols-3">

                  {([
                    {
                      value: "light",
                      label: "Light",
                      icon: Sun,
                    },
                    {
                      value: "dark",
                      label: "Dark",
                      icon: Moon,
                    },
                    {
                      value: "system",
                      label: "System",
                      icon: Monitor,
                    },
                  ] as const).map((theme) => (
                    <button
                      key={theme.value}
                      aria-pressed={
                        settings.appearance.theme ===
                        theme.value
                      }
                      onClick={() =>
                        setSettings((previous) => ({
                          ...previous,
                          appearance: {
                            ...previous.appearance,
                            theme: theme.value as ThemeMode,
                          },
                        }))
                      }
                      className={`rounded-2xl border-2 p-3 transition ${
                        settings.appearance.theme ===
                        theme.value
                          ? "border-emerald-500 bg-emerald-50"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >

                      <div className={`flex h-28 gap-2 rounded-xl p-3 ${
                        theme.value === "dark"
                          ? "bg-slate-900"
                          : "bg-slate-100"
                      }`}>

                        <div className={`w-8 shrink-0 space-y-2 rounded-md p-1.5 ${
                          theme.value === "dark"
                            ? "bg-slate-700"
                            : "bg-white"
                        }`}>

                          {[1, 2, 3, 4].map((line) => (
                            <div
                              key={line}
                              className="h-1 rounded-full bg-slate-400"
                            />
                          ))}

                        </div>

                        <div className="flex-1 space-y-2">

                          <div className={`h-4 rounded-md ${
                            theme.value === "dark"
                              ? "bg-slate-700"
                              : "bg-white"
                          }`} />

                          <div className="grid grid-cols-2 gap-2">

                            <div className="h-7 rounded-md bg-emerald-500/40" />

                            <div className={`h-7 rounded-md ${
                              theme.value === "dark"
                                ? "bg-slate-700"
                                : "bg-white"
                            }`} />

                          </div>

                          <div className={`h-5 rounded-md ${
                            theme.value === "dark"
                              ? "bg-slate-700"
                              : "bg-white"
                          }`} />

                        </div>

                      </div>

                      <div className="mt-3 flex items-center justify-center gap-2 text-sm font-semibold">

                        <theme.icon size={17} />

                        {theme.label}

                      </div>

                    </button>
                  ))}

                </div>

              </div>

              <div className="mt-8 divide-y divide-slate-100 border-t border-slate-200">

                <Toggle
                  label="Compact Mode"
                  description="Reduce spacing for a denser workspace layout."
                  enabled={settings.appearance.compactMode}
                  onChange={(value) =>
                    setSettings((previous) => ({
                      ...previous,
                      appearance: {
                        ...previous.appearance,
                        compactMode: value,
                      },
                    }))
                  }
                />

                <Toggle
                  label="Enable Animations"
                  description="Display transitions and interface animations."
                  enabled={settings.appearance.animations}
                  onChange={(value) =>
                    setSettings((previous) => ({
                      ...previous,
                      appearance: {
                        ...previous.appearance,
                        animations: value,
                      },
                    }))
                  }
                />

              </div>

              <div className="mt-5 flex items-start gap-3 rounded-xl bg-blue-50 p-4 text-xs leading-5 text-blue-700">

                <Info size={18} className="shrink-0" />

                Appearance preferences are saved to your cloud account.

              </div>

            </section>
          )}

          {/* NOTIFICATIONS TAB */}

          {activeTab === "notifications" && (
            <section className={panelClass}>

              <h2 className="text-xl font-bold">
                Notification Preferences
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Customize which career alerts you receive.
              </p>

              <div className="mt-6 divide-y divide-slate-100">

                {([
                  {
                    key: "interviewReminders",
                    label: "Interview Reminders",
                    description:
                      "Alerts before upcoming scheduled interviews.",
                  },
                  {
                    key: "overdueInterviews",
                    label: "Overdue Interview Alerts",
                    description:
                      "Reminders to update past interview statuses.",
                  },
                  {
                    key: "applicationFollowUps",
                    label: "Application Follow-ups",
                    description:
                      "Reminders for pending job applications.",
                  },
                  {
                    key: "jobOfferAlerts",
                    label: "Job Offer Alerts",
                    description:
                      "Notifications for important career milestones.",
                  },
                  {
                    key: "goalAchievements",
                    label: "Goal Achievements",
                    description:
                      "Celebrate completed monthly career targets.",
                  },
                ] as const).map((item) => (
                  <Toggle
                    key={item.key}
                    label={item.label}
                    description={item.description}
                    enabled={
                      settings.notifications[item.key]
                    }
                    onChange={(value) =>
                      updateNotification(
                        item.key,
                        value
                      )
                    }
                  />
                ))}

              </div>

              <div className="mt-7 border-t border-slate-200 pt-6">

                <h3 className="font-bold">
                  Reminder Intervals
                </h3>

                <div className="mt-5 grid gap-5 md:grid-cols-2">

                  <label className="space-y-2">

                    <span className="text-sm font-semibold">
                      Interview reminder (hours)
                    </span>

                    <input
                      type="number"
                      min={1}
                      max={168}
                      value={
                        settings.notifications
                          .interviewReminderHours
                      }
                      onChange={(event) =>
                        updateNotification(
                          "interviewReminderHours",
                          Number(event.target.value)
                        )
                      }
                      className={inputClass}
                    />

                    <span className="block text-xs text-slate-400">
                      Between 1 and 168 hours.
                    </span>

                  </label>

                  <label className="space-y-2">

                    <span className="text-sm font-semibold">
                      Application follow-up (days)
                    </span>

                    <input
                      type="number"
                      min={1}
                      max={90}
                      value={
                        settings.notifications.followUpDays
                      }
                      onChange={(event) =>
                        updateNotification(
                          "followUpDays",
                          Number(event.target.value)
                        )
                      }
                      className={inputClass}
                    />

                    <span className="block text-xs text-slate-400">
                      Between 1 and 90 days.
                    </span>

                  </label>

                </div>

              </div>

              <div className="mt-6 flex items-start gap-3 rounded-xl bg-blue-50 p-4 text-xs leading-5 text-blue-700">

                <Info size={18} className="shrink-0" />

                Notification preferences are saved to your cloud account.

              </div>

            </section>
          )}

          {/* CAREER GOALS TAB */}

          {activeTab === "career" && (
            <section className={panelClass}>

              <h2 className="text-xl font-bold">
                Career Goals
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Define your job search targets and preferences.
              </p>

              <div className="mt-7 flex items-center gap-5 rounded-2xl border border-emerald-100 bg-emerald-50 p-6">

                <div className="rounded-2xl bg-emerald-100 p-4 text-emerald-600">
                  <Target size={32} />
                </div>

                <div>

                  <p className="text-sm font-medium text-emerald-700">
                    Monthly Application Target
                  </p>

                  <p className="mt-2 text-4xl font-bold text-emerald-800">
                    {settings.career.monthlyGoal}
                  </p>

                  <p className="mt-1 text-xs text-emerald-600">
                    Applications per month
                  </p>

                </div>

              </div>

              <div className="mt-7 grid gap-5 md:grid-cols-2">

                <label className="space-y-2">

                  <span className="text-sm font-semibold">
                    Monthly Application Goal
                  </span>

                  <input
                    type="number"
                    min={1}
                    max={10000}
                    value={settings.career.monthlyGoal}
                    onChange={(event) =>
                      setSettings((previous) => ({
                        ...previous,
                        career: {
                          ...previous.career,
                          monthlyGoal: Number(
                            event.target.value
                          ),
                        },
                      }))
                    }
                    className={inputClass}
                  />

                </label>

                <label className="space-y-2">

                  <span className="text-sm font-semibold">
                    Preferred Job Role
                  </span>

                  <input
                    value={settings.career.preferredRole}
                    onChange={(event) =>
                      setSettings((previous) => ({
                        ...previous,
                        career: {
                          ...previous.career,
                          preferredRole: event.target.value,
                        },
                      }))
                    }
                    placeholder="Data Analyst"
                    className={inputClass}
                  />

                </label>

                <label className="space-y-2">

                  <span className="text-sm font-semibold">
                    Preferred Location
                  </span>

                  <input
                    value={
                      settings.career.preferredLocation
                    }
                    onChange={(event) =>
                      setSettings((previous) => ({
                        ...previous,
                        career: {
                          ...previous.career,
                          preferredLocation:
                            event.target.value,
                        },
                      }))
                    }
                    placeholder="Chennai, Bengaluru, Remote..."
                    className={inputClass}
                  />

                </label>

                <label className="space-y-2">

                  <span className="text-sm font-semibold">
                    Preferred Employment Type
                  </span>

                  <select
                    value={
                      settings.career
                        .preferredEmploymentType
                    }
                    onChange={(event) =>
                      setSettings((previous) => ({
                        ...previous,
                        career: {
                          ...previous.career,
                          preferredEmploymentType:
                            event.target.value,
                        },
                      }))
                    }
                    className={inputClass}
                  >

                    {[
                      "Full-time",
                      "Part-time",
                      "Internship",
                      "Contract",
                      "Freelance",
                      "Any",
                    ].map((type) => (
                      <option key={type}>
                        {type}
                      </option>
                    ))}

                  </select>

                </label>

              </div>

              <div className="mt-7 rounded-xl bg-slate-50 p-5">

                <h3 className="text-sm font-bold">
                  Build a consistent job search routine
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">

                  Your monthly target is approximately{" "}

                  <strong className="text-emerald-600">
                    {Math.ceil(
                      settings.career.monthlyGoal / 4.33
                    )} applications per week.
                  </strong>

                  {" "}Prioritize relevant opportunities
                  and tailor your resume to each role.

                </p>

              </div>

            </section>
          )}

          {/* DATA MANAGEMENT TAB */}

          {activeTab === "data" && (
            <div className="space-y-6">

              <section className={panelClass}>

                <h2 className="text-xl font-bold">
                  Workspace Data
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Review your saved career records. All workspace counts are loaded from your cloud account.
                </p>

                {statsError && <div role="alert" className="mt-4 text-sm text-red-600">{statsError} <button className="underline" onClick={() => setStatsRefresh((n) => n + 1)}>Retry</button></div>}
                {!statsReady && !statsError && <p className="mt-4 text-sm text-slate-500">Loading statistics...</p>}
                <div className="mt-6 grid grid-cols-2 gap-4">

                  {[
                    {
                      title: "Applications",
                      value: workspaceStats.applications,
                      icon: BriefcaseBusiness,
                      style: "bg-emerald-50 text-emerald-600",
                    },
                    {
                      title: "Interviews",
                      value: workspaceStats.interviews,
                      icon: CalendarDays,
                      style: "bg-blue-50 text-blue-600",
                    },
                    {
                      title: "Job Offers",
                      value: workspaceStats.offers,
                      icon: Trophy,
                      style: "bg-amber-50 text-amber-600",
                    },
                    {
                      title: "Completed Interviews",
                      value:
                        workspaceStats.completedInterviews,
                      icon: CircleCheck,
                      style: "bg-violet-50 text-violet-600",
                    },
                  ].map((item) => (
                    <article
                      key={item.title}
                      className="rounded-xl border border-slate-200 p-5"
                    >

                      <div className={`inline-flex rounded-xl p-3 ${item.style}`}>
                        <item.icon size={21} />
                      </div>

                      <p className="mt-4 text-3xl font-bold">
                        {statsReady ? item.value : "—"}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {item.title}
                      </p>

                    </article>
                  ))}

                </div>

              </section>

              {/* BACKUP */}

              <section className={panelClass}>

                <div className="flex flex-wrap items-center gap-4">

                  <div className="rounded-xl bg-emerald-50 p-4 text-emerald-600">
                    <Download size={25} />
                  </div>

                  <div className="min-w-0 flex-1">

                    <h3 className="font-bold">
                      Export Workspace Backup
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      Download saved cloud records and preferences as a private JSON backup. Keep it somewhere secure.
                    </p>

                  </div>

                  <button
                    disabled={blocked}
                    onClick={handleExport}
                    className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Download size={17} />
                    {dataBusy ? "Working..." : "Export Backup"}
                  </button>

                </div>

                {hasChanges && (
                  <p className="mt-4 text-xs text-amber-600">
                    Save your current changes before exporting
                    if you want them included in the backup.
                  </p>
                )}

              </section>

              {/* STORAGE INFORMATION */}

{/* IMPORT BACKUP */}

<section className={panelClass}>

  <div className="flex flex-wrap items-center gap-4">

    <div className="rounded-xl bg-blue-50 p-4 text-blue-600">
      <Upload size={25} />
    </div>

    <div className="min-w-0 flex-1">

      <h3 className="font-bold">
        Import Workspace Backup
      </h3>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        Select a CareerFlow JSON backup to preview and restore it into your current account.
      </p>

    </div>

    <label className={`flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 ${
      blocked
        ? "pointer-events-none opacity-50"
        : ""
    }`}>

      {importing ? (
        <RefreshCw
          size={17}
          className="animate-spin"
        />
      ) : (
        <Upload size={17} />
      )}

      {importing
        ? "Validating..."
        : "Import Backup"}

      <input
        type="file"
        accept=".json,application/json"
        aria-label="Import workspace backup"
        disabled={blocked || hasChanges}
        onChange={handleImportFile}
        className="sr-only"
      />

    </label>

  </div>

  <div className="mt-5 flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-700">

    <AlertTriangle
      size={18}
      className="shrink-0"
    />

    Restoring a backup replaces your existing
    workspace records. Export your current
    workspace before importing another backup.

  </div>

  <p className="mt-4 text-xs text-slate-400">
    Supported format: CareerFlow JSON · Maximum 10 MB
  </p>

</section>


              <section className={panelClass}>

                <div className="flex items-start gap-4">

                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <ShieldCheck size={25} />
                  </div>

                  <div>

                    <h3 className="font-bold">
                      Data Storage & Privacy
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      Applications, interviews and preferences use your cloud account.
                    </p>

                    <p className="mt-3 text-sm leading-6 text-slate-500">
                      Backups contain personal data. Search history stays on this browser and is not included. Save or discard unsaved settings before restoring.
                    </p>

                  </div>

                </div>

              </section>

{/* WORKSPACE DANGER ZONE */}

<section className="rounded-2xl border border-red-200 bg-white p-6">

  <div className="flex items-center gap-3">

    <div className="rounded-xl bg-red-50 p-3 text-red-600">
      <AlertTriangle size={24} />
    </div>

    <div>

      <h2 className="text-lg font-bold text-red-600">
        Danger Zone
      </h2>

      <p className="mt-1 text-xs text-slate-500">
        Manage irreversible workspace actions.
      </p>

    </div>

  </div>

  <div className="mt-6 border-t border-red-100 pt-5">

    <h3 className="font-semibold">
      Reset Workspace Data
    </h3>

    <p className="mt-2 text-sm leading-6 text-slate-500">
      Permanently delete applications, interviews and notification read markers from your cloud account.
    </p>

    <p className="mt-3 text-xs text-slate-400">
      Your profile, appearance and career
      preferences will remain unchanged.
    </p>

    <div className="mt-5 rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-700">
      We recommend exporting a workspace backup
      before deleting your records.
    </div>

    <button
      disabled={blocked || !statsReady}
      onClick={openWorkspaceReset}
      className="mt-5 flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <Trash2 size={18} />
      Reset Workspace Data
    </button>

  </div>

</section>


              <section className={panelClass}>
                <h3 className="font-bold">Import Legacy Browser Records</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">Preview records saved before cloud migration. Only import records you own. Existing cloud records are preserved, but repeated imports may create duplicates.</p>
                <button type="button" disabled={blocked || hasChanges} onClick={handleLegacyPreview} className="mt-5 flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"><Database size={18}/> Preview Browser Records</button>
              </section>
              {/* RESET PREFERENCES */}

              <section className="rounded-2xl border border-red-200 bg-white p-6">

                <h3 className="font-bold text-red-600">
                  Reset Preferences
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Restore default appearance, notification and career preferences. Your profile is preserved.
                  Your applications and interviews will
                  remain unchanged.
                </p>

                <button
                  disabled={blocked}
                  onClick={() => setResetModal(true)}
                  className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-semibold text-red-600 hover:bg-red-100"
                >
                  <RotateCcw size={17} />
                  Reset Preferences
                </button>

              </section>

            </div>
          )}

        </div>

      </section>

{/* WORKSPACE RESET CONFIRMATION MODAL */}

{workspaceResetModal && (
  <div
    onClick={closeWorkspaceReset}
    className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
  >

    <section
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="workspace-reset-title"
      onClick={(event) => event.stopPropagation()}
      className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl"
    >

      <div className="flex items-start justify-between">

        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <Trash2 size={30} />
        </div>

        <button
          aria-label="Close reset confirmation"
          onClick={closeWorkspaceReset}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
        >
          <X size={22} />
        </button>

      </div>

      <h2
        id="workspace-reset-title"
        className="mt-5 text-2xl font-bold"
      >
        Delete all workspace records?
      </h2>

      <p className="mt-3 text-sm leading-6 text-slate-500">
        This action permanently deletes your
        career records from your cloud account on all devices.
        Recovery requires an existing backup.
      </p>

      {/* RECORD COUNTS */}

      <div className="mt-6 grid grid-cols-2 gap-3">

        <div className="rounded-xl border border-red-200 bg-red-50 p-4">

          <p className="text-xs text-red-600">
            Applications
          </p>

          <p className="mt-2 text-3xl font-bold text-red-700">
            {workspaceStats.applications}
          </p>

        </div>

        <div className="rounded-xl border border-red-200 bg-red-50 p-4">

          <p className="text-xs text-red-600">
            Interviews
          </p>

          <p className="mt-2 text-3xl font-bold text-red-700">
            {workspaceStats.interviews}
          </p>

        </div>

      </div>

      {/* PRESERVED DATA */}

      <div className="mt-5 flex items-start gap-3 rounded-xl bg-emerald-50 p-4">

        <ShieldCheck
          size={21}
          className="shrink-0 text-emerald-600"
        />

        <p className="text-xs leading-5 text-emerald-700">
          Your profile, theme, notification
          preferences and monthly career goal
          will not be deleted.
        </p>

      </div>

      {/* CONFIRMATION INPUT */}

      <label className="mt-6 block space-y-2">

        <span className="text-sm font-semibold">
          Type RESET to confirm
        </span>

        <input
          value={resetConfirmation}
          onChange={(event) =>
            setResetConfirmation(event.target.value)
          }
          placeholder="RESET"
          autoComplete="off"
          spellCheck={false}
          className={inputClass}
        />

      </label>

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {/* MODAL ACTIONS */}

      <div className="mt-6 flex flex-wrap justify-end gap-3">

        <button
          autoFocus
          onClick={closeWorkspaceReset}
          className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold"
        >
          Cancel
        </button>

        <button
          disabled={blocked || resetConfirmation !== "RESET" || !dialogAccount}
          onClick={handleWorkspaceReset}
          className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 size={17} />
          {dataBusy ? "Deleting..." : "Delete All Records"}
        </button>

      </div>

    </section>

  </div>
)}


      {/* RESET CONFIRMATION MODAL */}

{/* BACKUP RESTORATION MODAL */}

{backup && backupSummary && (
  <div
    onClick={cancelBackupRestore}
    className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
  >

    <section
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="restore-title"
      onClick={(event) =>
        event.stopPropagation()
      }
      className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl"
    >

      {/* MODAL HEADER */}

      <div className="flex items-start justify-between">

        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <Upload size={27} />
        </div>

        <button
          aria-label="Close backup preview"
          onClick={cancelBackupRestore}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
        >
          <X size={22} />
        </button>

      </div>

      <h2
        id="restore-title"
        className="mt-5 text-2xl font-bold"
      >
        {legacyMode ? "Import Browser Records?" : "Restore Workspace?"}
      </h2>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        Review the contents of your backup before
        restoring your workspace.
      </p>

      {/* FILE VALIDATION */}

      <div className="mt-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">

        <FileJson
          size={25}
          className="shrink-0 text-emerald-600"
        />

        <div className="min-w-0 flex-1">

          <p className="break-all text-sm font-semibold text-emerald-700">
            {backupFileName}
          </p>

          <p className="mt-1 text-xs text-emerald-600">
            Backup validation successful
          </p>

        </div>

        <CircleCheck
          size={21}
          className="shrink-0 text-emerald-600"
        />

      </div>

      {/* BACKUP STATISTICS */}

      <div className="mt-5 grid grid-cols-2 gap-3">

        {[
          {
            label: "Applications",
            value: backupSummary.applications,
          },
          {
            label: "Interviews",
            value: backupSummary.interviews,
          },
          {
            label: "Monthly Goal",
            value: backupSummary.monthlyGoal,
          },
          {
            label: "Theme",
            value: backupSummary.theme,
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-slate-50 p-4"
          >

            <p className="text-xs text-slate-500">
              {item.label}
            </p>

            <p className="mt-2 text-2xl font-bold capitalize">
              {item.value}
            </p>

          </div>
        ))}

      </div>

      {/* BACKUP DETAILS */}

      <div className="mt-5 space-y-3 rounded-xl border border-slate-200 p-4 text-sm">

        <div className="flex flex-wrap justify-between gap-2">

          <span className="text-slate-500">
            Profile
          </span>

          <span className="font-semibold">
            {backupSummary.profileName}
          </span>

        </div>

        <div className="flex flex-wrap justify-between gap-2">

          <span className="text-slate-500">
            Exported on
          </span>

          <span className="font-medium">

            {new Date(
              backupSummary.exportedAt
            ).toLocaleString("en-IN")}

          </span>

        </div>

      </div>

      {/* WARNING */}

      <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">

        <AlertTriangle
          size={21}
          className="shrink-0 text-amber-600"
        />

        <div>

          <p className="text-sm font-semibold text-amber-700">
            {legacyMode ? "Confirm ownership of browser records" : "Existing data will be replaced"}
          </p>

          <p className="mt-1 text-xs leading-5 text-amber-700">
            {legacyMode ? "Import only records that belong to you. Existing cloud records remain; repeated imports can create duplicates. Original browser records are retained." : "This replaces applications, interviews, profile details and preferences. Your login email remains unchanged. Record IDs are regenerated and notification read history is cleared, not restored."}
          </p>

        </div>

      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600"
        >
          {error}
        </p>
      )}

      <label className="mt-5 block space-y-2">
        <span className="text-sm font-semibold">Type {legacyMode ? "IMPORT" : "RESTORE"} to confirm</span>
        <input className={inputClass} value={restoreConfirmation} disabled={blocked} onChange={event => setRestoreConfirmation(event.target.value)} autoComplete="off" spellCheck={false}/>
      </label>
      {/* MODAL ACTIONS */}
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button
          disabled={blocked}
          autoFocus
          onClick={cancelBackupRestore}
          className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold"
        >
          Cancel
        </button>

        <button
          disabled={blocked || !dialogAccount || restoreConfirmation !== (legacyMode ? "IMPORT" : "RESTORE")}
          onClick={handleRestoreBackup}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw size={17} />

          {dataBusy ? "Working..." : legacyMode ? "Import Records" : "Restore Workspace"}

        </button>

      </div>

    </section>

  </div>
)}


      {resetModal && (
        <div
          onClick={() => { if (!busyRef.current) setResetModal(false); }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
        >

          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="reset-title"
            onClick={(event) =>
              event.stopPropagation()
            }
            className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl"
          >

            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle size={27} />
            </div>

            <h2
              id="reset-title"
              className="mt-5 text-xl font-bold"
            >
              Reset your preferences?
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Your preferences will be restored to their defaults. Your profile is preserved. Unsaved changes will be lost.
              Your job applications and interviews will not
              be deleted.
            </p>

            <div className="mt-6 flex justify-end gap-3">

              <button
                autoFocus
                onClick={() => { if (!busyRef.current) setResetModal(false); }}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold"
              >
                Cancel
              </button>

              <button
                disabled={blocked}
                onClick={handleReset}
                className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Reset Preferences
              </button>

            </div>

          </section>

        </div>
      )}

      {/* FOOTER */}

      <footer className="flex flex-wrap justify-between gap-3 text-xs text-slate-400">

        <p>
          CareerFlow Workspace · Settings
        </p>

        <p>
          Preferences stored in Supabase
        </p>

      </footer>

    </div>
  );
}
