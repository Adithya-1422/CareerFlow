
export type Status =
  | "Applied"
  | "Interview"
  | "Offer"
  | "Rejected";

export type Application = {
  id: string;
  company: string;
  role: string;
  location: string;
  employmentType: string;
  salary: string;
  date: string;
  status: Status;
  jobUrl: string;
  notes: string;
};

export type ApplicationForm = Omit<Application, "id">;

export const STORAGE_KEY = "careerflow-applications";

export const statuses: Status[] = [
  "Applied",
  "Interview",
  "Offer",
  "Rejected",
];

export const employmentTypes = [
  "Full-time",
  "Part-time",
  "Internship",
  "Contract",
  "Freelance",
];

export const statusStyles: Record<Status, string> = {
  Applied: "bg-emerald-50 text-emerald-700",
  Interview: "bg-blue-50 text-blue-700",
  Offer: "bg-amber-50 text-amber-700",
  Rejected: "bg-red-50 text-red-700",
};

export function getApplications(): Application[] {
  if (typeof window === "undefined") {
    return [];
  }

  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) return [];

  const parsed = JSON.parse(saved);

  if (!Array.isArray(parsed)) {
    throw new Error("Invalid application data");
  }

  return parsed;
}

export function saveApplications(
  applications: Application[]
): void {
  if (typeof window === "undefined") return;

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(applications)
  );

  window.dispatchEvent(
    new Event("careerflow-applications-updated")
  );
}

export function getApplicationStatistics(
  applications: Application[]
) {
  const total = applications.length;

  const applied = applications.filter(
    (job) => job.status === "Applied"
  ).length;

  const interviews = applications.filter(
    (job) => job.status === "Interview"
  ).length;

  const offers = applications.filter(
    (job) => job.status === "Offer"
  ).length;

  const rejected = applications.filter(
    (job) => job.status === "Rejected"
  ).length;

  const interviewRate =
    total > 0
      ? Number(((interviews / total) * 100).toFixed(1))
      : 0;

  const offerRate =
    total > 0
      ? Number(((offers / total) * 100).toFixed(1))
      : 0;

  return {
    total,
    applied,
    interviews,
    offers,
    rejected,
    interviewRate,
    offerRate,
  };
}

export function getStatusDistribution(
  applications: Application[]
) {
  const stats = getApplicationStatistics(applications);

  return [
    {
      name: "Applied",
      value: stats.applied,
      color: "#10B981",
    },
    {
      name: "Interview",
      value: stats.interviews,
      color: "#3B82F6",
    },
    {
      name: "Offer",
      value: stats.offers,
      color: "#F59E0B",
    },
    {
      name: "Rejected",
      value: stats.rejected,
      color: "#EF4444",
    },
  ];
}

export function formatDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );
}

export function getApplicationActivity(
  applications: Application[],
  days: number
) {
  const today = new Date();

  const activity = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);

    date.setDate(today.getDate() - i);

    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    )
      .toISOString()
      .slice(0, 10);

    const dailyApplications = applications.filter(
      (job) => job.date === localDate
    );

    activity.push({
      date: date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      }),

      applications: dailyApplications.length,

      interviews: dailyApplications.filter(
        (job) => job.status === "Interview"
      ).length,
    });
  }

  return activity;
}
