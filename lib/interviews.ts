
export type InterviewStatus =
  | "Scheduled"
  | "Completed"
  | "Cancelled";

export type InterviewMode =
  | "Online"
  | "On-site"
  | "Telephone";

export type Interview = {
  id: string;
  applicationId: string;
  company: string;
  role: string;
  round: string;
  date: string;
  time: string;
  duration: number;
  mode: InterviewMode;
  meetingLink: string;
  location: string;
  interviewer: string;
  notes: string;
  status: InterviewStatus;
};

export type InterviewForm = Omit<Interview, "id">;

// STORAGE CONFIGURATION

export const INTERVIEW_STORAGE_KEY =
  "careerflow-interviews";

// INTERVIEW ROUNDS

export const interviewRounds = [
  "HR Screening",
  "Technical Interview",
  "Technical Round 2",
  "Coding Assessment",
  "Case Study",
  "Managerial Interview",
  "Final Interview",
  "Other",
];

// INTERVIEW MODES

export const interviewModes: InterviewMode[] = [
  "Online",
  "On-site",
  "Telephone",
];

// INTERVIEW STATUSES

export const interviewStatuses: InterviewStatus[] = [
  "Scheduled",
  "Completed",
  "Cancelled",
];

// STATUS STYLING

export const interviewStatusStyles: Record<
  InterviewStatus,
  string
> = {
  Scheduled: "bg-blue-50 text-blue-700",
  Completed: "bg-emerald-50 text-emerald-700",
  Cancelled: "bg-red-50 text-red-700",
};

// RETRIEVE INTERVIEWS

export function getInterviews(): Interview[] {
  if (typeof window === "undefined") {
    return [];
  }

  const saved = localStorage.getItem(
    INTERVIEW_STORAGE_KEY
  );

  if (!saved) return [];

  const parsed = JSON.parse(saved);

  if (!Array.isArray(parsed)) {
    throw new Error("Invalid interview data");
  }

  return parsed;
}

// SAVE INTERVIEWS

export function saveInterviews(
  interviews: Interview[]
): void {
  if (typeof window === "undefined") return;

  localStorage.setItem(
    INTERVIEW_STORAGE_KEY,
    JSON.stringify(interviews)
  );

  window.dispatchEvent(
    new Event("careerflow-interviews-updated")
  );
}

// CALCULATE INTERVIEW STATISTICS

export function getInterviewStatistics(
  interviews: Interview[],
  now: number
) {
  const total = interviews.length;

  const upcoming = interviews.filter(
    (interview) =>
      interview.status === "Scheduled" &&
      getInterviewTimestamp(interview) >= now
  ).length;

  const completed = interviews.filter(
    (interview) =>
      interview.status === "Completed"
  ).length;

  const cancelled = interviews.filter(
    (interview) =>
      interview.status === "Cancelled"
  ).length;

  const overdue = interviews.filter(
    (interview) =>
      interview.status === "Scheduled" &&
      getInterviewTimestamp(interview) < now
  ).length;

  return {
    total,
    upcoming,
    completed,
    cancelled,
    overdue,
  };
}

// CONVERT DATE AND TIME TO TIMESTAMP

export function getInterviewTimestamp(
  interview: Interview
): number {
  return new Date(
    `${interview.date}T${interview.time}`
  ).getTime();
}

// GET UPCOMING INTERVIEWS

export function getUpcomingInterviews(
  interviews: Interview[],
  now: number
): Interview[] {
  return interviews
    .filter(
      (interview) =>
        interview.status === "Scheduled" &&
        getInterviewTimestamp(interview) >= now
    )
    .sort(
      (a, b) =>
        getInterviewTimestamp(a) -
        getInterviewTimestamp(b)
    );
}

// FORMAT INTERVIEW DATE

export function formatInterviewDate(
  date: string
): string {
  return new Date(
    `${date}T00:00:00`
  ).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// FORMAT INTERVIEW TIME

export function formatInterviewTime(
  time: string
): string {
  const [hours, minutes] = time.split(":").map(Number);

  const period = hours >= 12 ? "PM" : "AM";

  const formattedHours = hours % 12 || 12;

  return `${formattedHours}:${String(minutes).padStart(
    2,
    "0"
  )} ${period}`;
}

// VALIDATE MEETING URL

export function isValidMeetingUrl(
  value: string
): boolean {
  try {
    const url = new URL(value);

    return ["http:", "https:"].includes(
      url.protocol
    );
  } catch {
    return false;
  }
}
