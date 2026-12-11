
"use client";
import {
  getCloudUnreadNotificationCount,
  NOTIFICATION_EVENT,
} from "@/lib/notifications";

import {
  getCloudSettings,
  updateCloudSettings,
} from "@/lib/supabase/settings";
import { CLOUD_SETTINGS_EVENT } from "@/lib/supabase/workspace";
import { getUserProfile } from "@/lib/supabase/profile";
import LogoutButton from "@/components/LogoutButton";
import GlobalSearch from "@/components/GlobalSearch";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Layers3,
  LayoutDashboard,
  BriefcaseBusiness,
  Columns3,
  CalendarDays,
  ChartNoAxesCombined,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  ArrowUpRight,
  Search,
  Menu,
  X,
  Home,
  Sun,
Moon,
} from "lucide-react";

import {
  getSettings,
  saveSettings,
  defaultSettings,
  getProfileInitials,
  applyAppearance,
  resolveTheme,
  SETTINGS_EVENT,
  type UserProfile,
} from "@/lib/settings";


const navigation = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Applications",
    href: "/dashboard/applications",
    icon: BriefcaseBusiness,
  },
  {
    label: "Pipeline",
    href: "/dashboard/pipeline",
    icon: Columns3,
  },
  {
    label: "Interviews",
    href: "/dashboard/interviews",
    icon: CalendarDays,
  },
  {
    label: "Analytics",
    href: "/dashboard/analytics",
    icon: ChartNoAxesCombined,
  },
];

const preferences = [
  {
    label: "Notifications",
    href: "/dashboard/notifications",
    icon: Bell,
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
  },
];

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

const [unreadCount, setUnreadCount] = useState(0);

const [isDark, setIsDark] = useState(false);


useEffect(() => {
  let active = true;
  let requestId = 0;

  async function synchronizeTheme() {
    const currentRequest = ++requestId;

    try {
      const cloud = await getCloudSettings();

      if (!active || currentRequest !== requestId) {
        return;
      }

      const appearanceSettings = {
        ...defaultSettings,

        appearance: {
          theme: cloud.theme,
          compactMode: cloud.compact_mode,
          animations: cloud.animations,
        },
      };

      applyAppearance(appearanceSettings);

      setIsDark(
        resolveTheme(cloud.theme) === "dark"
      );

    } catch (error) {
      console.error(
        "Unable to load cloud appearance:",
        error
      );
    }
  }

  synchronizeTheme();

  const media = window.matchMedia(
    "(prefers-color-scheme: dark)"
  );

  window.addEventListener(
    CLOUD_SETTINGS_EVENT,
    synchronizeTheme
  );

  media.addEventListener(
    "change",
    synchronizeTheme
  );

  return () => {
    active = false;

    window.removeEventListener(
      CLOUD_SETTINGS_EVENT,
      synchronizeTheme
    );

    media.removeEventListener(
      "change",
      synchronizeTheme
    );
  };
}, []);



async function toggleTheme() {
  try {
    const settings = await getCloudSettings();

    const nextTheme =
      resolveTheme(settings.theme) === "dark"
        ? "light"
        : "dark";

    await updateCloudSettings({
      theme: nextTheme,
    });

    window.dispatchEvent(
      new Event(CLOUD_SETTINGS_EVENT)
    );

  } catch (error) {
    console.error(
      "Unable to change cloud theme:",
      error
    );
  }
}



const [profile, setProfile] = useState<UserProfile>({
  fullName: "",
  email: "",
  professionalTitle: "",
  location: "",
  phone: "",
  linkedin: "",
  github: "",
  careerObjective: "",
  bio: "",
});




useEffect(() => {
  let active = true;
  let requestId = 0;

  async function loadProfile() {
    const currentRequest = ++requestId;

    try {
      const data = await getUserProfile();

      if (!active || currentRequest !== requestId || !data) {
        return;
      }

      setProfile({
        fullName: data.full_name || "CareerFlow User",
        email: data.email,
        professionalTitle:
          data.professional_title || "Job Seeker",
        location: data.location || "",
        phone: data.phone || "",
        linkedin: data.linkedin || "",
        github: data.github || "",
        careerObjective: data.career_objective || "",
        bio: data.bio || "",
      });

    } catch (error) {
      console.error("Unable to load user profile:", error);
    }
  }

  loadProfile();

  window.addEventListener(
    CLOUD_SETTINGS_EVENT,
    loadProfile
  );

  return () => {
    active = false;

    window.removeEventListener(
      CLOUD_SETTINGS_EVENT,
      loadProfile
    );
  };
}, []);




const profileInitials = getProfileInitials(
  profile.fullName
);


useEffect(() => {
 
async function updateNotificationCount() {
  try {
    const count = await getCloudUnreadNotificationCount();

    setUnreadCount(count);

  } catch (error) {
    console.error(
      "Unable to load cloud notification count:",
      error
    );
  }
}


  updateNotificationCount();

 
const events = [
  NOTIFICATION_EVENT,
  SETTINGS_EVENT,
  CLOUD_SETTINGS_EVENT,
  "careerflow-applications-updated",
  "careerflow-interviews-updated",
  "storage",
  "focus",
];

;

  events.forEach((event) => {
    window.addEventListener(
      event,
      updateNotificationCount
    );
  });

  const timer = setInterval(
    updateNotificationCount,
    60000
  );

  return () => {
    events.forEach((event) => {
      window.removeEventListener(
        event,
        updateNotificationCount
      );
    });

    clearInterval(timer);
  };
}, []);


  const currentPage =
    [...navigation, ...preferences].find(
      (item) => item.href === pathname
    )?.label || "Workspace";

  const renderNavigation = (
    items: typeof navigation
  ) =>
    items.map((item) => {
      const active = pathname === item.href;

      return (
        <Link
          key={item.href}
          href={item.href}
          title={collapsed ? item.label : undefined}
          aria-current={active ? "page" : undefined}
          onClick={() => setMobileOpen(false)}
          className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
            active
              ? "bg-emerald-50 text-emerald-700"
              : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          } ${collapsed ? "md:justify-center" : ""}`}
        >
          <item.icon size={20} className="shrink-0" />

         
<span className={collapsed ? "md:hidden" : ""}>
  {item.label}
</span>

{item.href === "/dashboard/notifications" &&
  unreadCount > 0 && (
    <span
      className={`ml-auto flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-[10px] font-bold text-white ${
        collapsed ? "md:hidden" : ""
      }`}
    >
      {unreadCount > 99 ? "99+" : unreadCount}
    </span>
)}

        </Link>
      );
    });

  return (
    <div className="careerflow-workspace min-h-screen bg-slate-50 text-slate-900">

      {/* Mobile Overlay */}

      {mobileOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 md:hidden"
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-all duration-300 ${
          collapsed ? "md:w-20" : "md:w-64"
        } ${
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full md:translate-x-0"
        }`}
      >

        {/* Brand */}

        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-5">

          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="shrink-0 rounded-xl bg-emerald-600 p-2.5 text-white">
              <Layers3 size={23} />
            </div>

            <span
              className={`text-xl font-bold tracking-tight ${
                collapsed ? "md:hidden" : ""
              }`}
            >
              Career
              <span className="text-emerald-600">Flow</span>
            </span>
          </Link>

          <button
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="ml-auto md:hidden"
          >
            <X size={20} />
          </button>

        </div>

        {/* Collapse Button */}

        <button
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-24 hidden rounded-full border border-slate-200 bg-white p-1 shadow-sm hover:text-emerald-600 md:block"
        >
          {collapsed ? (
            <ChevronRight size={16} />
          ) : (
            <ChevronLeft size={16} />
          )}
        </button>

        {/* Navigation */}

        <div className="flex-1 overflow-y-auto px-3 py-6">

          <p
            className={`mb-3 px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400 ${
              collapsed ? "md:hidden" : ""
            }`}
          >
            Workspace
          </p>

          <nav className="space-y-1">
            {renderNavigation(navigation)}
          </nav>

          <div className="my-6 border-t border-slate-100" />

          <p
            className={`mb-3 px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400 ${
              collapsed ? "md:hidden" : ""
            }`}
          >
            Preferences
          </p>

          <nav className="space-y-1">
            {renderNavigation(preferences)}
          </nav>

        </div>

        {/* Return to Landing Page */}

        <div className="px-3 pb-4">
          <Link
            href="/"
            title="Back to website"
            className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-500 hover:bg-slate-100 ${
              collapsed ? "md:justify-center" : ""
            }`}
          >
            <Home size={20} className="shrink-0" />

            <span className={collapsed ? "md:hidden" : ""}>
              Back to website
            </span>
          </Link>
        </div>

        {/* User Profile */}

        <div className="border-t border-slate-200 p-3">

          <div className="flex items-center gap-3 rounded-xl p-2">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
              {profileInitials}
            </div>

            <div
              className={`min-w-0 flex-1 ${
                collapsed ? "md:hidden" : ""
              }`}
            >
              <p className="truncate text-sm font-semibold">
                {profile.fullName}
              </p>

              <p className="truncate text-xs text-slate-400">
                {profile.professionalTitle || "Personal workspace"}
              </p>
            </div>

            <ChevronsUpDown
              size={16}
              className={`text-slate-400 ${
                collapsed ? "md:hidden" : ""
              }`}
            />

          </div>
        </div>
        <div className="mt-auto border-t border-slate-200 p-3 dark:border-slate-800">
  <LogoutButton />
</div>
      </aside>

      {/* MAIN WORKSPACE */}

      <div
        className={`min-h-screen transition-all duration-300 ${
          collapsed ? "md:ml-20" : "md:ml-64"
        }`}
      >

        {/* TOP HEADER */}

        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-lg md:px-8">

          <div className="flex items-center gap-3">

            <button
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 hover:bg-slate-100 md:hidden"
            >
              <Menu size={22} />
            </button>

            <div className="flex items-center gap-2 text-sm">

              <span className="hidden text-slate-400 sm:inline">
                Workspace
              </span>

              <ChevronRight
                size={15}
                className="hidden text-slate-400 sm:block"
              />

              <span className="font-semibold text-slate-800">
                {currentPage}
              </span>

            </div>
          </div>

          <div className="flex items-center gap-3">

           

           {/* GLOBAL SEARCH */}

<GlobalSearch />

{/* LIGHT / DARK MODE SWITCH */}

<button
  type="button"
  role="switch"
  aria-label="Dark mode"
  aria-checked={isDark}
  onClick={toggleTheme}
  title={isDark ? "Switch to light mode" : "Switch to dark mode"}
  className={`relative flex h-9 w-[76px] shrink-0 items-center justify-between rounded-full border px-2 transition-colors duration-300 ${
    isDark
      ? "border-slate-600 bg-slate-700"
      : "border-slate-200 bg-slate-100"
  }`}
>

  {/* ANIMATED SLIDER */}

  <span
    className={`absolute left-1 top-1 h-7 w-7 rounded-full shadow-sm transition-all duration-300 ${
      isDark
        ? "translate-x-[38px] bg-emerald-600"
        : "translate-x-0 bg-white"
    }`}
  />

  {/* SUN ICON */}

  <Sun
    size={18}
    className={`relative z-10 transition-colors ${
      isDark
        ? "text-slate-400"
        : "text-amber-500"
    }`}
  />

  {/* MOON ICON */}

  <Moon
    size={17}
    className={`relative z-10 transition-colors ${
      isDark
        ? "text-white"
        : "text-slate-400"
    }`}
  />

</button>


            {/* Notification Shortcut */}

            <Link
              href="/dashboard/notifications"
              aria-label="Notifications"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600"
            >
              
<span className="relative inline-flex">

  <Bell size={20} />

  {unreadCount > 0 && (
    <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold text-white">
      {unreadCount > 99 ? "99+" : unreadCount}
    </span>
  )}

</span>

            </Link>

            <Link
              href="/"
              className="hidden items-center gap-2 text-sm font-medium text-slate-500 hover:text-emerald-600 sm:flex"
            >
              Website
              <ArrowUpRight size={15} />
            </Link>

          </div>
        </header>

        {/* PAGE CONTENT */}

        <main className="p-4 md:p-8">
          {children}
        </main>

      </div>
    </div>
  );
}
