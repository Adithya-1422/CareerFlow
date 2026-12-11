"use client";
import { SETTINGS_EVENT } from "@/lib/settings";
import { CLOUD_SETTINGS_EVENT } from "@/lib/supabase/workspace";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { markCloudNotificationAsRead, markCloudNotificationAsUnread, markAllCloudNotificationsAsRead } from "@/lib/supabase/notification-reads";

import {
  Bell,
  BellRing,
  BellOff,
  CalendarClock,
  Clock,
  Trophy,
  Target,
  AlertCircle,
  AlertTriangle,
  CheckCheck,
  Mail,
  MailOpen,
  ArrowRight,
  Search,
  RefreshCw,
  CircleCheck,
  Inbox,
  X,
  Filter,
} from "lucide-react";

import {
  getCloudNotifications,
  getNotificationStatistics,
  notificationCategories,
  NOTIFICATION_EVENT,
  type CareerNotification,
  type NotificationType,
  type NotificationPriority,
} from "@/lib/notifications";

// NOTIFICATION STYLES

const notificationStyles = {
  interview: {
    icon: CalendarClock,
    color: "text-blue-600",
    background: "bg-blue-50",
    label: "Interview Reminder",
    action: "View Interviews",
  },

  overdue: {
    icon: AlertCircle,
    color: "text-red-600",
    background: "bg-red-50",
    label: "Overdue Interview",
    action: "Update Interview",
  },

  "follow-up": {
    icon: Clock,
    color: "text-amber-600",
    background: "bg-amber-50",
    label: "Application Follow-up",
    action: "View Applications",
  },

  offer: {
    icon: Trophy,
    color: "text-emerald-600",
    background: "bg-emerald-50",
    label: "Job Offer",
    action: "Review Application",
  },

  goal: {
    icon: Target,
    color: "text-violet-600",
    background: "bg-violet-50",
    label: "Career Achievement",
    action: "View Dashboard",
  },
};

const priorityStyles: Record<
  NotificationPriority,
  string
> = {
  high: "bg-red-50 text-red-700",
  medium: "bg-amber-50 text-amber-700",
  low: "bg-slate-100 text-slate-600",
};

// FORMAT NOTIFICATION TIME

function formatRelativeTime(
  timestamp: number,
  now: number
) {
  if (!timestamp) {
    return "Date unavailable";
  }

  const difference = Math.max(
    0,
    now - timestamp
  );

  const minutes = Math.floor(
    difference / 60000
  );

  if (minutes < 1) {
    return "Just now";
  }

  if (minutes < 60) {
    return `${minutes} min ago`;
  }

  const hours = Math.floor(
    minutes / 60
  );

  if (hours < 24) {
    return `${hours} hr ago`;
  }

  const days = Math.floor(
    hours / 24
  );

  if (days < 7) {
    return `${days} day${days === 1 ? "" : "s"} ago`;
  }

  return new Date(timestamp)
    .toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
}

// MAIN COMPONENT

export default function NotificationsPage() {
  const router = useRouter();
  const mutationRef = useRef(false);
  const [saving, setSaving] = useState(false);
  const [notifications, setNotifications] =
    useState<CareerNotification[]>([]);

  const [readFilter, setReadFilter] =
    useState<"all" | "unread" | "read">("all");

  const [category, setCategory] =
    useState<"all" | NotificationType>("all");

  const [search, setSearch] = useState("");

  const [loaded, setLoaded] = useState(false);

  const [now, setNow] = useState(0);

  const [error, setError] = useState("");

  const [toast, setToast] = useState("");

  const [lastUpdated, setLastUpdated] =
    useState("");

  // LOAD NOTIFICATIONS

  const activeRef = useRef(false);
  const requestRef = useRef(0);
  const [refreshing, setRefreshing] = useState(false);

  const refreshNotifications = useCallback(async () => {
    if (!activeRef.current) return;
    const requestId = ++requestRef.current;
    setRefreshing(true);
    try {
      const results = await getCloudNotifications();
      if (!activeRef.current || requestId !== requestRef.current) return;
      setNotifications(results);
      const currentTime = new Date();
      setNow(currentTime.getTime());
      setLastUpdated(currentTime.toLocaleTimeString("en-IN", {
        hour: "2-digit", minute: "2-digit",
      }));
      setError("");
    } catch (error) {
      if (!activeRef.current || requestId !== requestRef.current) return;
      console.error("Unable to load cloud notifications:", error);
      setNotifications([]);
      setError("Unable to load workspace notifications. Please refresh to retry.");
    } finally {
      if (activeRef.current && requestId === requestRef.current) {
        setLoaded(true);
        setRefreshing(false);
      }
    }
  }, []);

  // AUTOMATIC SYNCHRONIZATION

  useEffect(() => {
    activeRef.current = true;
    void refreshNotifications();
    const events = [
      NOTIFICATION_EVENT,
      SETTINGS_EVENT,
      CLOUD_SETTINGS_EVENT,
      "careerflow-applications-updated",
      "careerflow-interviews-updated",
      "storage",
      "focus",
    ];
    const refresh = () => { void refreshNotifications(); };
    events.forEach((event) => window.addEventListener(event, refresh));
    const timer = setInterval(refresh, 60000);
    return () => {
      activeRef.current = false;
      ++requestRef.current;
      events.forEach((event) => window.removeEventListener(event, refresh));
      clearInterval(timer);
    };
  }, [refreshNotifications]);

  // TOAST NOTIFICATION TIMER

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [toast]);

  // NOTIFICATION STATISTICS

  const stats =
    getNotificationStatistics(notifications);

  const statistics = [
    {
      title: "Total Notifications",
      value: stats.total,
      description: "All active workspace alerts",
      icon: Bell,
      style: "bg-slate-100 text-slate-700",
    },

    {
      title: "Unread",
      value: stats.unread,
      description: "Notifications awaiting review",
      icon: Mail,
      style: "bg-blue-50 text-blue-600",
    },

    {
      title: "Action Required",
      value: stats.actionRequired,
      description: "High-priority interview alerts",
      icon: AlertTriangle,
      style: "bg-amber-50 text-amber-600",
    },

    {
      title: "Read",
      value: stats.read,
      description: "Notifications reviewed",
      icon: CircleCheck,
      style: "bg-emerald-50 text-emerald-600",
    },
  ];

  // FILTER NOTIFICATIONS

  const filteredNotifications =
    notifications.filter((notification) => {
      const query = search.trim().toLowerCase();

      const matchesSearch = [
        notification.title,
        notification.description,
      ].some((value) =>
        value.toLowerCase().includes(query)
      );

      const matchesCategory =
        category === "all" ||
        notification.type === category;

      const matchesReadStatus =
        readFilter === "all" ||
        (readFilter === "read" &&
          notification.read) ||
        (readFilter === "unread" &&
          !notification.read);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesReadStatus
      );
    });

  // CLOUD READ STATUS ACTIONS
  async function saveReadStatus(action: () => Promise<void>, message: string) {
    if (mutationRef.current) return false;
    mutationRef.current = true;
    setSaving(true);
    try {
      await action();
      if (activeRef.current) {
        await refreshNotifications();
        if (activeRef.current) setToast(message);
      }
      return true;
    } catch (error) {
      console.error("Unable to save read status:", error);
      if (activeRef.current) setError("Unable to update notification status. Please try again.");
      return false;
    } finally {
      mutationRef.current = false;
      if (activeRef.current) setSaving(false);
    }
  }

  async function toggleRead(notification: CareerNotification) {
    await saveReadStatus(
      () => notification.read
        ? markCloudNotificationAsUnread(notification.id)
        : markCloudNotificationAsRead(notification.id),
      notification.read ? "Notification marked as unread." : "Notification marked as read."
    );
  }

  async function handleMarkAll() {
    await saveReadStatus(
      () => markAllCloudNotificationsAsRead(notifications.filter(item => !item.read).map(item => item.id)),
      "All notifications marked as read."
    );
  }

  async function handleOpen(notification: CareerNotification) {
    if (mutationRef.current) return;
    if (notification.read || await saveReadStatus(
      () => markCloudNotificationAsRead(notification.id),
      "Notification marked as read."
    )) {
      if (activeRef.current) router.push(notification.href);
    }
  }

  // LOADING STATE

  if (!loaded) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">

        <div className="text-center">

          <RefreshCw
            size={28}
            className="mx-auto animate-spin text-emerald-600"
          />

          <p className="mt-4 text-sm text-slate-500">
            Loading notifications...
          </p>

        </div>

      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-7">

      {/* TOAST MESSAGE */}

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-[100] flex max-w-[90vw] items-center gap-3 rounded-xl border border-emerald-200 bg-white p-4 text-sm font-medium text-emerald-700 shadow-xl"
        >

          <CircleCheck size={20} />

          {toast}

          <button
            aria-label="Dismiss message"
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
            Workspace Alerts
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
            Notifications
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Stay updated on your career journey.
          </p>

        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={() => void refreshNotifications()}
            disabled={refreshing}
            aria-label="Refresh notifications"
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>

          <button
            onClick={handleMarkAll}
            disabled={saving || refreshing || stats.unread === 0}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCheck size={19} />
            Mark all as read
          </button>

        </div>

      </section>

      {/* ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {/* LIVE STATUS */}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">

        <div className="flex items-center gap-3">

          <span className="relative flex h-3 w-3">

            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />

            <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />

          </span>

          <p className="text-sm font-medium text-emerald-800">
            {error ? "Notification refresh failed" : refreshing ? "Refreshing notifications..." : "Notification engine is active"}
          </p>

        </div>

        <span className="text-xs text-emerald-700">
          Last updated: {lastUpdated || "Not yet refreshed"}
        </span>

      </div>

      {/* STATISTICS CARDS */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {statistics.map((stat) => (
          <article
            key={stat.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
          >

            <div className="flex items-center justify-between">

              <span className="text-sm font-medium text-slate-500">
                {stat.title}
              </span>

              <div className={`rounded-xl p-3 ${stat.style}`}>
                <stat.icon size={23} />
              </div>

            </div>

            <p className="mt-4 text-4xl font-bold tracking-tight">
              {stat.value}
            </p>

            <p className="mt-3 text-xs text-slate-400">
              {stat.description}
            </p>

          </article>
        ))}

      </section>

      {/* FILTERS */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="flex flex-wrap items-center gap-2">

            {[
              {
                value: "all",
                label: "All",
                count: stats.total,
              },
              {
                value: "unread",
                label: "Unread",
                count: stats.unread,
              },
              {
                value: "read",
                label: "Read",
                count: stats.read,
              },
            ].map((tab) => (
              <button
                key={tab.value}
                aria-pressed={
                  readFilter === tab.value
                }
                onClick={() =>
                  setReadFilter(
                    tab.value as
                      | "all"
                      | "unread"
                      | "read"
                  )
                }
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                  readFilter === tab.value
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-slate-500 hover:bg-slate-50"
                }`}
              >

                {tab.label}

                <span className={`rounded-md px-2 py-0.5 text-xs ${
                  readFilter === tab.value
                    ? "bg-emerald-100"
                    : "bg-slate-100"
                }`}>
                  {tab.count}
                </span>

              </button>
            ))}

          </div>

          <button
            onClick={() => {
              setReadFilter("all");
              setCategory("all");
              setSearch("");
            }}
            className="text-xs font-semibold text-emerald-600 hover:underline"
          >
            Reset filters
          </button>

        </div>

        <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-5">

          {/* SEARCH FIELD */}

          <div className="flex min-w-[180px] flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">

            <Search
              size={18}
              className="text-slate-400"
            />

            <input
              aria-label="Search notifications"
              placeholder="Search notifications..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className="w-full bg-transparent text-sm outline-none"
            />

          </div>

          {/* CATEGORY FILTER */}

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3">

            <Filter
              size={16}
              className="text-slate-400"
            />

            <select
              aria-label="Notification category"
              value={category}
              onChange={(event) =>
                setCategory(
                  event.target.value as
                    | "all"
                    | NotificationType
                )
              }
              className="bg-white text-sm outline-none"
            >

              {notificationCategories.map(
                (item) => (
                  <option
                    key={item.value}
                    value={item.value}
                  >
                    {item.label}
                  </option>
                )
              )}

            </select>

          </div>

        </div>

      </section>

      {/* NOTIFICATION LIST HEADER */}

      <div className="flex items-center justify-between gap-3">

        <h2 className="text-lg font-bold">
          Your Notifications
        </h2>

        <span className="text-sm text-slate-400">
          {filteredNotifications.length} results
        </span>

      </div>

      {/* EMPTY STATE */}

      {filteredNotifications.length === 0 && !error && !refreshing && (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-50">

            {notifications.length === 0 ? (
              <BellOff
                size={36}
                className="text-slate-300"
              />
            ) : (
              <Inbox
                size={36}
                className="text-slate-300"
              />
            )}

          </div>

          <h2 className="mt-5 text-xl font-bold">
            {notifications.length === 0
              ? "You're all caught up!"
              : "No matching notifications"}
          </h2>

          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">

            {notifications.length === 0
              ? "Important updates about your applications, interviews and career goals will appear here."
              : "Try changing your search or notification filters."}

          </p>

          <button
            onClick={() => {
              setSearch("");
              setCategory("all");
              setReadFilter("all");
              refreshNotifications();
            }}
            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Refresh Notifications
          </button>

        </section>
      )}

      {/* NOTIFICATION CARDS */}

      <section className="space-y-4">

        {filteredNotifications.map(
          (notification) => {
            const style =
              notificationStyles[
                notification.type
              ];

            const Icon = style.icon;

            return (
              <article
                key={notification.id}
                className={`rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md md:p-6 ${
                  notification.read
                    ? "border-slate-200"
                    : "border-emerald-200"
                }`}
              >

                <div className="flex items-start gap-4">

                  {/* NOTIFICATION ICON */}

                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${style.background} ${style.color}`}>
                    <Icon size={25} />
                  </div>

                  <div className="min-w-0 flex-1">

                    <div className="flex flex-wrap items-center gap-2">

                      <h3 className="text-base font-bold">
                        {notification.title}
                      </h3>

                      {!notification.read && (
                        <span
                          aria-label="Unread notification"
                          className="h-2 w-2 rounded-full bg-emerald-500"
                        />
                      )}

                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${priorityStyles[notification.priority]}`}>
                        {notification.priority} priority
                      </span>

                    </div>

                    <p className="mt-1 text-xs font-medium text-slate-400">
                      {style.label}
                    </p>

                    <p className="mt-3 break-words text-sm leading-6 text-slate-600">
                      {notification.description}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-400">

                      <span className="flex items-center gap-1.5">

                        <Clock size={14} />

                        {notification.type === "offer"
                          ? "Application milestone"
                          : formatRelativeTime(
                              notification.timestamp,
                              now
                            )}

                      </span>

                      <span>·</span>

                      <span>
                        {notification.read
                          ? "Read"
                          : "Unread"}
                      </span>

                    </div>

                  </div>

                  {/* READ / UNREAD BUTTON */}

                  <button
                    disabled={saving || refreshing}
                    onClick={() => void toggleRead(notification)}
                    aria-label={
                      notification.read
                        ? "Mark as unread"
                        : "Mark as read"
                    }
                    title={
                      notification.read
                        ? "Mark as unread"
                        : "Mark as read"
                    }
                    className="shrink-0 rounded-xl border border-slate-200 p-2.5 text-slate-400 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-600"
                  >

                    {notification.read ? (
                      <Mail size={18} />
                    ) : (
                      <MailOpen size={18} />
                    )}

                  </button>

                </div>

                {/* NOTIFICATION ACTION */}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">

                  <button
                    disabled={saving || refreshing}
                    onClick={() => void toggleRead(notification)}
                    className="text-xs font-medium text-slate-500 hover:text-emerald-600"
                  >
                    {notification.read
                      ? "Mark as unread"
                      : "Mark as read"}
                  </button>

                  <Link
                    href={notification.href}
                    onClick={(event) => {
                      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                      event.preventDefault();
                      void handleOpen(notification);
                    }}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
                  >

                    {style.action}

                    <ArrowRight size={16} />

                  </Link>

                </div>

              </article>
            );
          }
        )}

      </section>

      {/* NOTIFICATION INFORMATION */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <BellRing size={23} />
          </div>

          <div>

            <h2 className="font-bold">
              How notifications work
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Automated alerts based on your workspace data.
            </p>

          </div>

        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">

          {[
            {
              icon: CalendarClock,
              title: "Interview reminders",
              description:
                "Receive an in-app alert within your configured reminder window before a scheduled interview.",
            },
            {
              icon: AlertCircle,
              title: "Overdue interviews",
              description:
                "Review interviews that have ended but are still marked Scheduled.",
            },
            {
              icon: Clock,
              title: "Application follow-ups",
              description:
                "Identify applications that remain in the Applied stage after your configured follow-up interval.",
            },
            {
              icon: Trophy,
              title: "Career milestones",
              description:
                "Celebrate job offers and monthly application goal achievements.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-3 rounded-xl bg-slate-50 p-4"
            >

              <item.icon
                size={20}
                className="mt-0.5 shrink-0 text-emerald-600"
              />

              <div>

                <h3 className="text-sm font-semibold">
                  {item.title}
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {item.description}
                </p>

              </div>

            </div>
          ))}

        </div>

      </section>

      {/* FOOTER */}

      <footer className="flex flex-wrap justify-between gap-3 text-xs text-slate-400">

        <p>
          CareerFlow Workspace · Notification Center
        </p>

        <p>
          Automatically refreshed every 60 seconds
        </p>

      </footer>

    </div>
  );
}
