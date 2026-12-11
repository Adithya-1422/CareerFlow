import { getCloudInterviews } from "@/lib/supabase/interviews";
import { getCloudApplications } from "@/lib/supabase/applications";
import { getCloudSettings } from "@/lib/supabase/settings";
import {
  getSettings,
  defaultSettings,
  type NotificationPreferences,
} from "@/lib/settings";
import {
  getApplications,
  type Application,
} from "@/lib/applications";

import {
  getInterviews,
  getInterviewTimestamp,
  formatInterviewDate,
  formatInterviewTime,
  type Interview,
} from "@/lib/interviews";

// NOTIFICATION TYPES

export type NotificationType =
  | "interview"
  | "overdue"
  | "follow-up"
  | "offer"
  | "goal";

export type NotificationPriority =
  | "high"
  | "medium"
  | "low";

export type CareerNotification = {
  id: string;
  title: string;
  description: string;
  type: NotificationType;
  priority: NotificationPriority;
  href: string;
  timestamp: number;
  read: boolean;
};

// STORAGE CONFIGURATION

export const NOTIFICATION_STORAGE_KEY =
  "careerflow-read-notifications";

export const NOTIFICATION_EVENT =
  "careerflow-notifications-updated";

const DAY = 24 * 60 * 60 * 1000;

// NOTIFICATION CATEGORY LABELS

export const notificationCategories = [
  { value: "all", label: "All Categories" },
  { value: "interview", label: "Upcoming Interviews" },
  { value: "overdue", label: "Overdue Interviews" },
  { value: "follow-up", label: "Application Follow-ups" },
  { value: "offer", label: "Job Offers" },
  { value: "goal", label: "Career Goals" },
];

// GET READ NOTIFICATION IDS

export function getReadNotificationIds(): string[] {
  if (typeof window === "undefined") {
    return [];
  }

  const saved = localStorage.getItem(
    NOTIFICATION_STORAGE_KEY
  );

  if (!saved) return [];

  const parsed = JSON.parse(saved);

  if (!Array.isArray(parsed)) {
    throw new Error("Invalid notification data");
  }

  return parsed.filter(
    (item): item is string =>
      typeof item === "string"
  );
}

// SAVE READ NOTIFICATIONS

function saveReadNotificationIds(ids: string[]) {
  if (typeof window === "undefined") return;

  localStorage.setItem(
    NOTIFICATION_STORAGE_KEY,
    JSON.stringify([...new Set(ids)])
  );

  window.dispatchEvent(
    new Event(NOTIFICATION_EVENT)
  );
}

// MARK A NOTIFICATION AS READ

export function markNotificationAsRead(id: string) {
  const ids = getReadNotificationIds();

  saveReadNotificationIds([...ids, id]);
}

// MARK A NOTIFICATION AS UNREAD

export function markNotificationAsUnread(id: string) {
  const ids = getReadNotificationIds();

  saveReadNotificationIds(
    ids.filter((item) => item !== id)
  );
}

// MARK ALL NOTIFICATIONS AS READ

export function markAllNotificationsAsRead(
  notifications: CareerNotification[]
) {
  const existing = getReadNotificationIds();

  const ids = notifications.map(
    (notification) => notification.id
  );

  saveReadNotificationIds([
    ...existing,
    ...ids,
  ]);
}

// GENERATE INTERVIEW NOTIFICATIONS

function generateInterviewNotifications(
  interviews: Interview[],
  now: number,
  preferences: NotificationPreferences
): CareerNotification[]  {
  const notifications: CareerNotification[] = [];

  interviews.forEach((interview) => {
    if (interview.status !== "Scheduled") {
      return;
    }

    const timestamp =
      getInterviewTimestamp(interview);

    if (!Number.isFinite(timestamp)) {
      return;
    }

    const difference = timestamp - now;

    const scheduleKey =
      `${interview.id}-${interview.date}-${interview.time}`;

    // UPCOMING INTERVIEW: WITHIN 24 HOURS

    if (
  preferences.interviewReminders &&
  difference >= 0 &&
  difference <=
    preferences.interviewReminderHours * 60 * 60 * 1000
) {
      notifications.push({
        id: `interview-${scheduleKey}`,
        title: "Upcoming interview",
        description:
          `Your ${interview.round} at ${interview.company} ` +
          `for the ${interview.role} position is scheduled for ` +
          `${formatInterviewDate(interview.date)} at ` +
          `${formatInterviewTime(interview.time)}.`,
        type: "interview",
        priority: "high",
        href: "/dashboard/interviews",
       timestamp:
  timestamp -
  preferences.interviewReminderHours * 60 * 60 * 1000,
        read: false,
      });
    }

    // OVERDUE INTERVIEW

    const endTime =
      timestamp + interview.duration * 60000;

    if (
  preferences.overdueInterviews &&
  now > endTime
) {
      notifications.push({
        id: `overdue-${scheduleKey}`,
        title: "Overdue interview",
        description:
          `Your scheduled interview at ${interview.company} ` +
          `has ended. Update its status to Completed or Cancelled.`,
        type: "overdue",
        priority: "high",
        href: "/dashboard/interviews",
        timestamp: endTime,
        read: false,
      });
    }
  });

  return notifications;
}

// GENERATE APPLICATION NOTIFICATIONS

function generateApplicationNotifications(
  applications: Application[],
  now: number,
  preferences: NotificationPreferences
): CareerNotification[] {
  const notifications: CareerNotification[] = [];

  applications.forEach((application) => {
    const timestamp = new Date(
      `${application.date}T00:00:00`
    ).getTime();

    const age = now - timestamp;

    const days = Math.floor(age / DAY);

    // APPLICATION FOLLOW-UP

   if (
  preferences.applicationFollowUps &&
  application.status === "Applied" &&
  Number.isFinite(timestamp) &&
  age >= preferences.followUpDays * DAY
) {
      notifications.push({
        id:
          `follow-up-${application.id}-${application.date}`,
        title: "Application follow-up",
        description:
          `You applied for ${application.role} at ` +
          `${application.company} approximately ${days} days ago. ` +
          `Consider reviewing its progress or following up.`,
        type: "follow-up",
        priority: "medium",
        href: "/dashboard/applications",
        timestamp: timestamp + preferences.followUpDays * DAY,
        read: false,
      });
    }

    // JOB OFFER NOTIFICATION

    if (
  preferences.jobOfferAlerts &&
  application.status === "Offer"
) {
      notifications.push({
        id: `offer-${application.id}`,
        title: "Job offer milestone",
        description:
          `Your application for ${application.role} at ` +
          `${application.company} is currently in the Offer stage. ` +
          `Review the opportunity and your next steps.`,
        type: "offer",
        priority: "medium",
        href: "/dashboard/applications",
        timestamp: Number.isFinite(timestamp)
          ? timestamp
          : 0,
        read: false,
      });
    }
  });

  return notifications;
}

// MONTHLY CAREER GOAL

function generateGoalNotifications(
  applications: Application[],
  now: number,
  monthlyGoal: number,
  preferences: NotificationPreferences
): CareerNotification[] {
  if (!preferences.goalAchievements) {
    return [];
  } 
  const currentDate = new Date(now);

  const monthKey =
    `${currentDate.getFullYear()}-${String(
      currentDate.getMonth() + 1
    ).padStart(2, "0")}`;

  const today =
    `${monthKey}-${String(
      currentDate.getDate()
    ).padStart(2, "0")}`;

  const monthlyApplications = applications
    .filter(
      (application) =>
        application.date.startsWith(`${monthKey}-`) &&
        application.date <= today
    )
    .sort((a, b) =>
      a.date.localeCompare(b.date)
    );

  const monthlyCount = monthlyApplications.length;

  if (
    monthlyGoal > 0 &&
    monthlyCount >= monthlyGoal
  ) {
    const achievementDate =
      monthlyApplications[monthlyGoal - 1].date;

    return [
      {
        id: `goal-${monthKey}-${monthlyGoal}`,
        title: "Monthly career goal achieved",
        description:
          `Congratulations! You have submitted ` +
          `${monthlyCount} applications this month ` +
          `and reached your target of ${monthlyGoal}.`,
        type: "goal",
        priority: "low",
        href: "/dashboard",
        timestamp: new Date(
          `${achievementDate}T00:00:00`
        ).getTime(),
        read: false,
      },
    ];
  }

  return [];
}

// GENERATE ALL NOTIFICATIONS

export function generateNotifications(
  applications: Application[],
  interviews: Interview[],
  now: number,
  monthlyGoal: number,
  readIds: string[] = [],
  preferences: NotificationPreferences =
    defaultSettings.notifications
): CareerNotification[] {
 
const notifications = [
  ...generateInterviewNotifications(
    interviews,
    now,
    preferences
  ),

  ...generateApplicationNotifications(
    applications,
    now,
    preferences
  ),

  ...generateGoalNotifications(
    applications,
    now,
    monthlyGoal,
    preferences
  ),
];


  const readSet = new Set(readIds);

  const priorityOrder = {
    high: 3,
    medium: 2,
    low: 1,
  };

  return notifications
    .map((notification) => ({
      ...notification,
      read: readSet.has(notification.id),
    }))
    .sort((a, b) => {
      if (a.read !== b.read) {
        return a.read ? 1 : -1;
      }

      const priorityDifference =
        priorityOrder[b.priority] -
        priorityOrder[a.priority];

      if (priorityDifference !== 0) {
        return priorityDifference;
      }

      return b.timestamp - a.timestamp;
    });
}

// LOAD NOTIFICATIONS FROM LOCAL STORAGE

export function getNotifications():
  CareerNotification[] {
  if (typeof window === "undefined") {
    return [];
  }

  const applications = getApplications();
  const interviews = getInterviews();

  const savedGoal = Number(
    localStorage.getItem(
      "careerflow-monthly-goal"
    )
  );

  const monthlyGoal =
    Number.isInteger(savedGoal) && savedGoal > 0
      ? savedGoal
      : 60;

  
return generateNotifications(
  applications,
  interviews,
  Date.now(),
  monthlyGoal,
  getReadNotificationIds(),
  getSettings().notifications
);

}

// CLOUD NOTIFICATION PREFERENCES AND READ HISTORY
// Applications and interviews remain local until migrated.
// Do not fall back to another account's local preferences on a cloud error.
export async function getCloudNotifications(): Promise<CareerNotification[]> {
  if (typeof window === "undefined") return [];

  const { getCloudReadNotificationIds } = await import("@/lib/supabase/notification-reads");
  const cloud = await getCloudSettings();
  const readIds = await getCloudReadNotificationIds();
  const preferences: NotificationPreferences = {
    interviewReminders: cloud.interview_reminders,
    overdueInterviews: cloud.overdue_interviews,
    applicationFollowUps: cloud.application_follow_ups,
    jobOfferAlerts: cloud.job_offer_alerts,
    goalAchievements: cloud.goal_achievements,
    interviewReminderHours: cloud.interview_reminder_hours,
    followUpDays: cloud.follow_up_days,
  };

 

const [applications, interviews] = await Promise.all([
  getCloudApplications(),
  getCloudInterviews(),
]);

return generateNotifications(
  applications,
  interviews,
  Date.now(),
  cloud.monthly_goal,
  readIds,
  preferences
);


}

export async function getCloudUnreadNotificationCount(): Promise<number> {
  const notifications = await getCloudNotifications();
  return notifications.filter((notification) => !notification.read).length;
}

// NOTIFICATION STATISTICS

export function getNotificationStatistics(
  notifications: CareerNotification[]
) {
  return {
    total: notifications.length,

    unread: notifications.filter(
      (item) => !item.read
    ).length,

    read: notifications.filter(
      (item) => item.read
    ).length,

    actionRequired: notifications.filter(
      (item) => item.priority === "high"
    ).length,
  };
}

// GET UNREAD NOTIFICATION COUNT

export function getUnreadNotificationCount(): number {
  return getNotifications().filter(
    (notification) => !notification.read
  ).length;
}
