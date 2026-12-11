import { createClient } from "@/lib/supabase/client";
import { getCloudApplications } from "@/lib/supabase/applications";
import { getCloudInterviews } from "@/lib/supabase/interviews";
import type { Application } from "@/lib/applications";
import type { Interview } from "@/lib/interviews";

export type SearchCategory = "Applications" | "Interviews" | "Pages";
export type SearchResult = {
  id: string;
  title: string;
  subtitle: string;
  category: SearchCategory;
  href: string;
  keywords: string[];
  score?: number;
};

const dashboardPages: SearchResult[] = [
  { id: "page-overview", title: "Overview", subtitle: "View your career dashboard", category: "Pages", href: "/dashboard", keywords: ["home", "dashboard", "statistics", "career goal"] },
  { id: "page-applications", title: "Applications", subtitle: "Manage your job applications", category: "Pages", href: "/dashboard/applications", keywords: ["jobs", "companies", "roles", "add application", "employment"] },
  { id: "page-pipeline", title: "Pipeline", subtitle: "Track your application stages", category: "Pages", href: "/dashboard/pipeline", keywords: ["kanban", "status", "progress", "offers", "rejected", "applied"] },
  { id: "page-interviews", title: "Interviews", subtitle: "Manage interview schedules", category: "Pages", href: "/dashboard/interviews", keywords: ["calendar", "schedule", "meeting", "technical", "hr"] },
  { id: "page-analytics", title: "Analytics", subtitle: "Analyze your career performance", category: "Pages", href: "/dashboard/analytics", keywords: ["charts", "reports", "statistics", "insights", "performance"] },
  { id: "page-notifications", title: "Notifications", subtitle: "View career reminders and alerts", category: "Pages", href: "/dashboard/notifications", keywords: ["alerts", "reminders", "follow up", "unread"] },
  { id: "page-settings", title: "Settings", subtitle: "Manage workspace preferences", category: "Pages", href: "/dashboard/settings", keywords: ["profile", "theme", "dark mode", "light mode", "compact mode", "backup", "restore", "reset", "export", "import", "data management", "preferences"] },
];

export function getSearchIndex(
  applications: Application[] = [],
  interviews: Interview[] = []
): SearchResult[] {
  const applicationResults: SearchResult[] = applications.map((application) => ({
    id: `application-${application.id}`,
    title: application.role,
    subtitle: `${application.company} · ${application.status}`,
    category: "Applications",
    href: `/dashboard/applications?search=${encodeURIComponent(application.company)}`,
    keywords: [application.company, application.role, application.location, application.status, application.employmentType, application.salary, application.notes],
  }));
  const interviewResults: SearchResult[] = interviews.map((interview) => ({
    id: `interview-${interview.id}`,
    title: interview.round,
    subtitle: `${interview.company} · ${interview.role}`,
    category: "Interviews",
    href: `/dashboard/interviews?search=${encodeURIComponent(interview.company)}`,
    keywords: [interview.company, interview.role, interview.round, interview.interviewer, interview.mode, interview.status, interview.date, interview.location, interview.notes],
  }));
  return [...applicationResults, ...interviewResults, ...dashboardPages];
}

function normalize(value: string): string {
  return value.toLowerCase().trim().replace(/\s+/g, " ");
}
function calculateScore(result: SearchResult, query: string): number {
  const title = normalize(result.title);
  const subtitle = normalize(result.subtitle);
  const keywords = result.keywords.map(normalize).join(" ");
  const searchableText = `${title} ${subtitle} ${keywords}`;
  if (!query.split(" ").every((term) => searchableText.includes(term))) return 0;
  let score = 1;
  if (title === query) score += 100;
  if (title.startsWith(query)) score += 40;
  if (title.includes(query)) score += 25;
  if (subtitle.includes(query)) score += 20;
  if (keywords.includes(query)) score += 10;
  return score;
}
function rankResults(index: SearchResult[], query: string, limit: number): SearchResult[] {
  return index.map((result) => ({ ...result, score: calculateScore(result, query) }))
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, limit);
}

// Synchronous compatibility helper: public navigation only, never legacy records.
export function searchWorkspace(query: string, limit = 20): SearchResult[] {
  const normalizedQuery = normalize(query);
  return normalizedQuery ? rankResults(dashboardPages, normalizedQuery, limit) : dashboardPages.slice(0, limit);
}
export async function searchCloudWorkspace(query: string, limit = 20): Promise<SearchResult[]> {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return dashboardPages.slice(0, limit);
  const [applications, interviews] = await Promise.all([getCloudApplications(), getCloudInterviews()]);
  return rankResults(getSearchIndex(applications, interviews), normalizedQuery, limit);
}
export function groupSearchResults(results: SearchResult[]) {
  return {
    Applications: results.filter((result) => result.category === "Applications"),
    Interviews: results.filter((result) => result.category === "Interviews"),
    Pages: results.filter((result) => result.category === "Pages"),
  };
}

// Account-specific browser history. Never read the old shared key.
export const SEARCH_HISTORY_KEY = "careerflow-search-history";
export const SEARCH_HISTORY_EVENT = "careerflow-search-history-updated";
const MAX_RECENT_SEARCHES = 8;

async function getHistoryKey(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  try {
    const { data: { user }, error } = await createClient().auth.getUser();
    return error || !user ? null : `${SEARCH_HISTORY_KEY}:${user.id}`;
  } catch {
    return null;
  }
}
function readHistory(key: string): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0)
      .map((item) => item.slice(0, 150)).slice(0, MAX_RECENT_SEARCHES);
  } catch { return []; }
}
function saveHistory(key: string, history: string[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(history.slice(0, MAX_RECENT_SEARCHES)));
    window.dispatchEvent(new Event(SEARCH_HISTORY_EVENT));
  } catch { /* Search remains usable without browser storage. */ }
}

// Async API for the upgraded GlobalSearch component.
export async function getAccountSearchHistory(): Promise<string[]> {
  const key = await getHistoryKey();
  return key ? readHistory(key) : [];
}
export async function addAccountRecentSearch(query: string): Promise<void> {
  const cleaned = query.trim().replace(/\s+/g, " ").slice(0, 150);
  if (!cleaned) return;
  const key = await getHistoryKey();
  if (!key) return;
  saveHistory(key, [cleaned, ...readHistory(key).filter((item) => normalize(item) !== normalize(cleaned))]);
}
export async function removeAccountRecentSearch(query: string): Promise<void> {
  const key = await getHistoryKey();
  if (!key) return;
  saveHistory(key, readHistory(key).filter((item) => normalize(item) !== normalize(query)));
}
export async function clearAccountSearchHistory(): Promise<void> {
  const key = await getHistoryKey();
  if (key) saveHistory(key, []);
}

// Temporary backwards-compatible exports. Old UI stays functional but history
// is disabled until it switches to the asynchronous account-specific API.
export function getSearchHistory(): string[] { return []; }
export function addRecentSearch(_query: string): void { /* Disabled legacy API. */ }
export function removeRecentSearch(_query: string): void { /* Disabled legacy API. */ }
export function clearSearchHistory(): void { /* Disabled legacy API. */ }
