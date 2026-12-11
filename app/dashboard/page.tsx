
"use client";
import { getCloudSettings, updateCloudSettings } from "@/lib/supabase/settings";
import { CLOUD_SETTINGS_EVENT } from "@/lib/supabase/workspace";
import {
  getUserProfile,
  getFirstName,
} from "@/lib/supabase/profile";
import {
  getUpcomingInterviews,
  formatInterviewTime,
  type Interview,
} from "@/lib/interviews";
import { getCloudInterviews, INTERVIEW_EVENT } from "@/lib/supabase/interviews";

import { useEffect, useState } from "react";
import {
  getApplicationStatistics,
  getStatusDistribution,
  getApplicationActivity,
  formatDate,
  type Application,
} from "@/lib/applications";
import {
  getCloudApplications,
  APPLICATION_EVENT,
} from "@/lib/supabase/applications";
import Link from "next/link";

import {
  BriefcaseBusiness,
  CalendarDays,
  Trophy,
  TrendingUp,
  ArrowUpRight,
  ArrowRight,
  Plus,
  Clock,
  Video,
  MapPin,
  Download,
  Target,
  CircleCheck,
  Search,
  ChevronDown,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// SAMPLE ANALYTICS DATA












const statusStyles: Record<string, string> = {
  Applied: "bg-emerald-50 text-emerald-700",
  Interview: "bg-blue-50 text-blue-700",
  Offer: "bg-amber-50 text-amber-700",
  Rejected: "bg-red-50 text-red-700",
};

export default function Dashboard() {
  const [mounted, setMounted] = useState(false);

useEffect(() => {
  setMounted(true);
}, []);
    const [firstName, setFirstName] = useState("there");





useEffect(() => {
  let active = true;
  let requestId = 0;

  async function updateGreeting() {
    const currentRequest = ++requestId;

    try {
      const profile = await getUserProfile();

      if (!active || currentRequest !== requestId) {
        return;
      }

      setFirstName(
        profile
          ? getFirstName(profile.full_name)
          : "there"
      );

    } catch (error) {
      console.error(
        "Unable to load profile:",
        error
      );

      if (active && currentRequest === requestId) {
        setFirstName("there");
      }
    }
  }

  updateGreeting();

  window.addEventListener(
    CLOUD_SETTINGS_EVENT,
    updateGreeting
  );

  return () => {
    active = false;

    window.removeEventListener(
      CLOUD_SETTINGS_EVENT,
      updateGreeting
    );
  };
}, []);




const [interviews, setInterviews] = useState<Interview[]>([]);
const [interviewNow, setInterviewNow] = useState(0);
const [interviewError, setInterviewError] = useState("");

const [interviewsLoaded, setInterviewsLoaded] = useState(false);

useEffect(() => {
  let active = true;
  let requestId = 0;

  async function loadInterviews() {
    const currentRequest = ++requestId;
    setInterviewNow(Date.now());
    try {
      const records = await getCloudInterviews();
      if (!active || currentRequest !== requestId) return;
      setInterviews(records);
      setInterviewsLoaded(true);
      setInterviewError("");
    } catch (error) {
      if (!active || currentRequest !== requestId) return;
      console.error("Unable to load cloud interviews:", error);
      setInterviews([]);
      setInterviewsLoaded(false);
      setInterviewError("Unable to load scheduled interviews. Please retry.");
    }
  }

  void loadInterviews();
  window.addEventListener(INTERVIEW_EVENT, loadInterviews);
  window.addEventListener(APPLICATION_EVENT, loadInterviews);
  window.addEventListener("focus", loadInterviews);
  const timer = setInterval(loadInterviews, 60000);

  return () => {
    active = false;
    window.removeEventListener(INTERVIEW_EVENT, loadInterviews);
    window.removeEventListener(APPLICATION_EVENT, loadInterviews);
    window.removeEventListener("focus", loadInterviews);
    clearInterval(timer);
  };
}, []);

const upcomingInterviews = getUpcomingInterviews(
  interviews,
  interviewNow
)
  .slice(0, 3)
  .map((interview) => ({
    ...interview,
    day: interview.date.slice(8, 10),
    month: new Date(
      `${interview.date}T00:00:00`
    ).toLocaleDateString("en-IN", {
      month: "short",
    }).toUpperCase(),
    time: formatInterviewTime(interview.time),
  }));


const [applications, setApplications] = useState<Application[]>([]);
const [applicationsLoaded, setApplicationsLoaded] = useState(false);
const [dataError, setDataError] = useState("");

useEffect(() => {
  let active = true;
  let requestId = 0;

  async function loadApplications() {
    const currentRequest = ++requestId;
    try {
      const records = await getCloudApplications();
      if (!active || currentRequest !== requestId) return;
      setApplications(records);
      setApplicationsLoaded(true);
      setDataError("");
    } catch (error) {
      if (!active || currentRequest !== requestId) return;
      console.error("Unable to load cloud applications:", error);
      setDataError("Unable to load your cloud applications. Please retry.");
    }
  }

  void loadApplications();
  window.addEventListener(APPLICATION_EVENT, loadApplications);
  window.addEventListener("focus", loadApplications);

  return () => {
    active = false;
    window.removeEventListener(APPLICATION_EVENT, loadApplications);
    window.removeEventListener("focus", loadApplications);
  };
}, []);

const stats = getApplicationStatistics(applications);

const [monthlyGoal, setMonthlyGoal] = useState(60);
const [goalInput, setGoalInput] = useState("60");
const [editingGoal, setEditingGoal] = useState(false);
const [currentMonth, setCurrentMonth] = useState("");
const [goalLoaded, setGoalLoaded] = useState(false);
const [goalSaving, setGoalSaving] = useState(false);
const [goalError, setGoalError] = useState("");

useEffect(() => {
  let active = true;
  let requestId = 0;

  const now = new Date();
  setCurrentMonth(`${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, "0")}`);

  async function loadMonthlyGoal() {
    const currentRequest = ++requestId;
    try {
      const cloud = await getCloudSettings();
      if (!active || currentRequest !== requestId) return;
      setMonthlyGoal(cloud.monthly_goal);
      setGoalLoaded(true);
      setGoalError("");
    } catch (error) {
      if (!active || currentRequest !== requestId) return;
      console.error("Unable to load monthly goal:", error);
      setGoalLoaded(false);
      setGoalError("Unable to load your cloud goal. Refresh to retry.");
    }
  }

  void loadMonthlyGoal();
  window.addEventListener(CLOUD_SETTINGS_EVENT, loadMonthlyGoal);

  return () => {
    active = false;
    window.removeEventListener(CLOUD_SETTINGS_EVENT, loadMonthlyGoal);
  };
}, []);

const monthlyApplications = applications.filter(
  (job) => currentMonth && job.date.startsWith(currentMonth)
).length;

const goalProgress = Math.round(
  (monthlyApplications / monthlyGoal) * 100
);

const remainingApplications = Math.max(
  monthlyGoal - monthlyApplications,
  0
);

async function saveGoal() {
  if (goalSaving || !goalLoaded) return;

  const value = Number(goalInput);
  if (!Number.isInteger(value) || value < 1 || value > 10000) {
    setGoalError("Enter a whole number between 1 and 10,000.");
    return;
  }

  setGoalSaving(true);
  setGoalError("");

  try {
    const updated = await updateCloudSettings({ monthly_goal: value });
    setMonthlyGoal(updated.monthly_goal);
    setGoalInput(String(updated.monthly_goal));
    setEditingGoal(false);
    window.dispatchEvent(new Event(CLOUD_SETTINGS_EVENT));
  } catch (error) {
    console.error("Unable to save monthly goal:", error);
    setGoalError("Unable to save your monthly goal. Please try again.");
  } finally {
    setGoalSaving(false);
  }
}

const recentApplications = [...applications]
  .sort((a, b) => b.date.localeCompare(a.date))
  .slice(0, 5)
  .map((job) => ({
    ...job,
    date: formatDate(job.date),
    initials: job.company
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join(""),
    logoColor: "bg-emerald-100 text-emerald-700",
  }));


const liveStatusData = getStatusDistribution(applications);

const statistics = [
  {
    title: "Total Applications",
    value: stats.total,
    description: "All tracked applications",
    icon: BriefcaseBusiness,
    color: "text-emerald-600",
    background: "bg-emerald-50",
  },
  {
    title: "Applications in Interview Stage",
    value: stats.interviews,
    description: "Currently in interview stage",
    icon: CalendarDays,
    color: "text-blue-600",
    background: "bg-blue-50",
  },
  {
    title: "Offers Received",
    value: stats.offers,
    description: "Successful opportunities",
    icon: Trophy,
    color: "text-amber-600",
    background: "bg-amber-50",
  },
  {
    title: "Interview Stage Rate",
    value: `${stats.interviewRate}%`,
    description: "Applications currently in interview stage",
    icon: TrendingUp,
    color: "text-violet-600",
    background: "bg-violet-50",
  },
];


  const [period, setPeriod] = useState("7");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

 const [chartData, setChartData] = useState<
  ReturnType<typeof getApplicationActivity>
>([]);

useEffect(() => {
  setChartData(
    getApplicationActivity(applications, Number(period))
  );
}, [applications, period]);

  const filteredApplications =
    recentApplications.filter((application) => {
      const matchesSearch =
        application.company
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        application.role
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ||
        application.status === statusFilter;

      return matchesSearch && matchesStatus;
    });

  // DOWNLOAD FILTERED APPLICATIONS AS CSV

  const exportCSV = () => {
    const headers = [
      "Company",
      "Role",
      "Location",
      "Date",
      "Status",
    ];

    const rows = filteredApplications.map(
      (application) => [
        application.company,
        application.role,
        application.location,
        application.date,
        application.status,
      ]
    );

    const escapeCSV = (value: string) =>
      `"${value.replace(/"/g, '""')}"`;

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "careerflow-applications.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  if (!applicationsLoaded || dataError) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <div className="text-center">
          {dataError ? (
            <>
              <p role="alert" className="text-sm text-red-600">{dataError}</p>
              <button
                type="button"
                onClick={() => {
                  setDataError("");
                  setApplicationsLoaded(false);
                  window.dispatchEvent(new Event(APPLICATION_EVENT));
                }}
                className="mt-4 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Retry
              </button>
            </>
          ) : (
            <p role="status" className="text-sm text-slate-500">Loading your cloud applications...</p>
          )}
        </div>
      </div>
    );
  }

  if (!mounted) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600" />
        <p className="mt-4 text-sm text-slate-500">
          Loading your dashboard...
        </p>
      </div>
    </div>
  );
}

  return (
    <div className="mx-auto max-w-[1600px] space-y-7">

      {/* PAGE HEADER */}

      <section className="flex flex-wrap items-end justify-between gap-4">

        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />

            <span className="text-xs font-semibold uppercase tracking-widest text-emerald-600">
              Career Overview
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
            Welcome back, {firstName}.
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Here&apos;s what&apos;s happening with your job search today.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={exportCSV}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-600"
          >
            <Download size={17} />
            Export CSV
          </button>

          <Link
            href="/dashboard/applications"
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Plus size={18} />
            New Application
          </Link>

        </div>
      </section>

      {/* DATA SOURCE NOTICE */}

      <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3">

        <CircleCheck
          size={19}
          className="shrink-0 text-emerald-600"
        />

        <p className="text-sm text-emerald-800">
          Your applications and scheduled interviews are loaded from your account.
        </p>

      </div>

      {/* KPI CARDS */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {statistics.map((stat) => (
          <article
            key={stat.title}
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >

            <div className="flex items-center justify-between">

              <div
                className={`rounded-xl p-3 ${stat.background} ${stat.color}`}
              >
                <stat.icon size={22} />
              </div>

              <ArrowUpRight
                size={18}
                className="text-slate-300 group-hover:text-emerald-600"
              />

            </div>

            <p className="mt-5 text-sm font-medium text-slate-500">
              {stat.title}
            </p>

            <p className="mt-2 text-4xl font-bold tracking-tight text-slate-900">
              {stat.value}
            </p>

            <p className="mt-3 text-xs text-slate-400">
              {stat.description}
            </p>

          </article>
        ))}

      </section>

      {/* ANALYTICS ROW */}

      <section className="grid gap-5 xl:grid-cols-3">

        {/* AREA CHART */}

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6 xl:col-span-2">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div>
              <h2 className="text-lg font-bold">
                Application Activity
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Monitor your job search activity over time.
              </p>
            </div>

            <select
              aria-label="Activity period"
              value={period}
              onChange={(event) =>
                setPeriod(event.target.value)
              }
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
            </select>

          </div>

          <div className="mt-6 flex flex-wrap gap-5 text-xs text-slate-500">

            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Applications
            </div>

            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
              In Interview Stage
            </div>

          </div>

          <div className="mt-5 h-[290px] min-w-0">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <AreaChart data={chartData}>

                <defs>

                  <linearGradient
                    id="applicationGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#10B981"
                      stopOpacity={0.25}
                    />

                    <stop
                      offset="100%"
                      stopColor="#10B981"
                      stopOpacity={0.01}
                    />
                  </linearGradient>

                  <linearGradient
                    id="interviewGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#3B82F6"
                      stopOpacity={0.2}
                    />

                    <stop
                      offset="100%"
                      stopColor="#3B82F6"
                      stopOpacity={0.01}
                    />
                  </linearGradient>

                </defs>

                <CartesianGrid
                  vertical={false}
                  strokeDasharray="4 4"
                  stroke="#E2E8F0"
                />

                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 12,
                    fill: "#64748B",
                  }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  width={35}
                  tick={{
                    fontSize: 12,
                    fill: "#64748B",
                  }}
                />

                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #E2E8F0",
                    boxShadow:
                      "0 8px 20px rgba(0,0,0,0.06)",
                    fontSize: "13px",
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="applications"
                  name="Applications"
                  stroke="#059669"
                  strokeWidth={3}
                  fill="url(#applicationGradient)"
                />

                <Area
                  type="monotone"
                  dataKey="interviews"
                  name="In Interview Stage"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fill="url(#interviewGradient)"
                />

              </AreaChart>
            </ResponsiveContainer>

          </div>

        </article>

        {/* DONUT CHART */}

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <h2 className="text-lg font-bold">
            Application Status
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Your recruitment pipeline.
          </p>

          <div className="relative mt-4 h-[210px]">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <PieChart>

                <Pie
                  data={liveStatusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={88}
                  paddingAngle={4}
                  stroke="none"
                >
                  {liveStatusData.map((item) => (
                    <Cell
                      key={item.name}
                      fill={item.color}
                    />
                  ))}
                </Pie>

                <Tooltip />

              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

              <span className="text-3xl font-bold">
  {stats.total}
 </span>

              <span className="text-xs text-slate-500">
                Applications
              </span>

            </div>

          </div>

          <div className="space-y-3">

            {liveStatusData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between text-sm"
              >

                <div className="flex items-center gap-3">

                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: item.color,
                    }}
                  />

                  <span className="text-slate-500">
                    {item.name}
                  </span>

                </div>

                <div className="flex items-center gap-4">

                  <span className="font-semibold">
                    {item.value}
                  </span>

                  <span className="w-12 text-right text-xs text-slate-400">
                    {stats.total > 0
  ? ((item.value / stats.total) * 100).toFixed(1)
  : "0.0"}%
                  </span>

                </div>

              </div>
            ))}

          </div>

        </article>

      </section>

      {/* APPLICATION TABLE AND INTERVIEWS */}

      <section className="grid gap-5 xl:grid-cols-3">

        {/* RECENT APPLICATIONS */}

        <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6 xl:col-span-2">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-lg font-bold">
                Recent Applications
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Manage your latest career opportunities.
              </p>
            </div>

            <Link
              href="/dashboard/applications"
              className="flex items-center gap-2 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
            >
              View all
              <ArrowRight size={16} />
            </Link>

          </div>

          {/* SEARCH AND FILTER */}

          <div className="mt-6 flex flex-wrap gap-3">

            <div className="flex min-w-[180px] flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">

              <Search
                size={17}
                className="text-slate-400"
              />

              <input
                type="text"
                aria-label="Search applications"
                placeholder="Search applications..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
              />

            </div>

            <div className="relative">

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                className="appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-4 pr-10 text-sm text-slate-600"
              >
                <option value="All">All statuses</option>
                <option value="Applied">Applied</option>
                <option value="Interview">Interview</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
              </select>

              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-3 top-3 text-slate-400"
              />

            </div>

          </div>

          {/* TABLE */}

          <div className="mt-5 overflow-x-auto">

            <table className="w-full min-w-[540px] text-left">

              <thead className="border-b border-slate-200 text-xs font-medium text-slate-400">

                <tr>
                  <th className="pb-4">Company / Role</th>
                  <th className="pb-4">Date Applied</th>
                  <th className="pb-4">Status</th>
                </tr>

              </thead>

              <tbody>

                {filteredApplications.map((job) => (
                  <tr
                    key={job.id}
                    className="border-b border-slate-100 transition hover:bg-slate-50"
                  >

                    <td className="py-4 pr-3">

                      <div className="flex items-center gap-3">

                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${job.logoColor}`}
                        >
                          {job.initials}
                        </div>

                        <div>

                          <p className="text-sm font-semibold">
                            {job.company}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {job.role}
                          </p>

                          <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                            <MapPin size={11} />
                            {job.location}
                          </p>

                        </div>

                      </div>

                    </td>

                    <td className="py-4 pr-3 text-xs text-slate-500">
                      {job.date}
                    </td>

                    <td className="py-4">

                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[job.status]}`}
                      >
                        {job.status}
                      </span>

                    </td>

                  </tr>
                ))}

                {filteredApplications.length === 0 && (
                  <tr>
                    <td
                      colSpan={3}
                      className="py-12 text-center text-sm text-slate-400"
                    >
                      No matching applications found.
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

          <p className="mt-4 text-xs text-slate-400">
            Showing {filteredApplications.length} of{" "}
            {recentApplications.length} recent applications
          </p>

        </article>

        {/* UPCOMING INTERVIEWS */}

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex items-center justify-between">

            <h2 className="text-lg font-bold">
              Upcoming Interviews
            </h2>

            <CalendarDays
              size={20}
              className="text-emerald-600"
            />

          </div>

          <p className="mt-1 text-sm text-slate-500">
            Your next scheduled opportunities.
          </p>

          <div className="mt-6 space-y-4">
            

            
{interviewError && (
  <div role="alert" className="text-sm text-red-600">
    <p>{interviewError}</p>
    <button type="button" className="mt-2 font-semibold underline" onClick={() => {
      setInterviewError("");
      window.dispatchEvent(new Event(INTERVIEW_EVENT));
    }}>Retry</button>
  </div>
)}
{!interviewsLoaded && !interviewError && (
  <p role="status" className="text-sm text-slate-500">Loading your cloud interviews...</p>
)}

{interviewsLoaded && upcomingInterviews.length === 0 && !interviewError && (
  <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center">

    <CalendarDays
      size={36}
      className="mx-auto text-slate-300"
    />

    <h3 className="mt-4 text-sm font-semibold">
      No upcoming interviews
    </h3>

    <p className="mt-2 text-xs text-slate-500">
      Your scheduled interviews will appear here.
    </p>

    <Link
      href="/dashboard/interviews"
      className="mt-4 inline-block text-sm font-semibold text-emerald-600 hover:text-emerald-700"
    >
      Schedule an interview
    </Link>

  </div>
)}

{upcomingInterviews.map((interview) => (

                
              <div
                key={interview.id }
                className="rounded-xl border border-slate-200 p-4 transition hover:border-emerald-300"
              >

                <div className="flex gap-3">

                  <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-emerald-50">

                    <span className="text-xl font-bold text-emerald-700">
                      {interview.day}
                    </span>

                    <span className="text-[10px] font-semibold text-emerald-600">
                      {interview.month}
                    </span>

                  </div>

                  <div>

                    <h3 className="text-sm font-bold">
                      {interview.company}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {interview.role}
                    </p>

                    <p className="mt-1 text-xs font-medium text-slate-600">
                      {interview.round}
                    </p>

                  </div>

                </div>

                <div className="mt-4 flex flex-wrap gap-4 border-t border-slate-100 pt-3 text-xs text-slate-500">

                  <span className="flex items-center gap-1.5">
                    <Clock size={13} />
                    {interview.time}
                  </span>

                  <span className="flex items-center gap-1.5">

                    {interview.mode === "Online" ? (
                      <Video size={13} />
                    ) : (
                      <MapPin size={13} />
                    )}

                    {interview.mode}

                  </span>

                </div>

              </div>
            ))}

          </div>

          <Link
            href="/dashboard/interviews"
            className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-emerald-600 transition hover:bg-emerald-50"
          >
            View Interview Schedule
            <ArrowRight size={15} />
          </Link>

        </article>

      </section>

      {/* CAREER GOAL */}

<section className="relative overflow-hidden rounded-2xl bg-slate-900 p-6 text-white md:p-8">

  <div className="pointer-events-none absolute right-0 top-0 h-64 w-64 rounded-full bg-emerald-500/10 blur-[100px]" />

  <div className="relative">

    <div className="flex flex-wrap items-start justify-between gap-5">

      <div className="flex items-start gap-4">

        <div className="rounded-xl bg-emerald-500/20 p-3 text-emerald-400">
          <Target size={28} />
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Monthly Career Goal
          </p>

          <h2 className="mt-2 text-2xl font-bold">
            {goalLoaded && goalProgress >= 100
              ? "Goal achieved!"
              : "Keep moving forward."}
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            {goalLoaded
              ? `You have submitted ${monthlyApplications} out of ${monthlyGoal} target applications this month.`
              : "Your saved monthly target is not available yet."}
          </p>
        </div>

      </div>

      <button
        disabled={!goalLoaded || goalSaving}
        onClick={() => {
          setGoalInput(String(monthlyGoal));
          setEditingGoal(!editingGoal);
        }}
        className="rounded-xl border border-slate-600 px-4 py-2.5 text-sm font-medium transition hover:border-emerald-400 hover:text-emerald-400"
      >
        {editingGoal ? "Cancel" : "Edit Goal"}
      </button>

    </div>

    {goalError && (
      <p role="alert" className="mt-4 text-sm text-red-400">{goalError}</p>
    )}

    {!goalLoaded && !goalError && (
      <p role="status" className="mt-4 text-sm text-slate-400">Loading your cloud goal...</p>
    )}

    {editingGoal && (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          saveGoal();
        }}
        className="mt-6 rounded-xl border border-slate-700 bg-slate-800 p-5"
      >

        <label className="text-sm font-medium text-slate-300">
          Monthly application target

          <input
            type="number"
            min="1"
            max="10000"
            step="1"
            required
            value={goalInput}
            disabled={goalSaving || !goalLoaded}
            onChange={(event) =>
              setGoalInput(event.target.value)
            }
            className="mt-3 block w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-3 text-white sm:max-w-xs"
          />
        </label>

        <button
          type="submit"
          disabled={goalSaving || !goalLoaded}
          className="mt-4 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {goalSaving ? "Saving..." : "Save Goal"}
        </button>

      </form>
    )}

    {goalLoaded && (<>
    {/* PROGRESS BAR */}

    <div className="mt-8">

      <div className="mb-3 flex justify-between text-sm">

        <span className="text-slate-300">
          Monthly progress
        </span>

        <span className="font-bold text-emerald-400">
          {goalProgress}%
        </span>

      </div>

      <div
        role="progressbar"
        aria-label="Monthly application goal"
        aria-valuenow={Math.min(goalProgress, 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-3 overflow-hidden rounded-full bg-slate-700"
      >
        <div
          style={{
            width: `${Math.min(goalProgress, 100)}%`,
          }}
          className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-700"
        />
      </div>

    </div>

    {/* GOAL STATISTICS */}

    <div className="mt-7 grid grid-cols-3 gap-3">

      {[
        {
          label: "Completed",
          value: monthlyApplications,
        },
        {
          label: "Monthly Target",
          value: monthlyGoal,
        },
        {
          label: "Remaining",
          value: remainingApplications,
        },
      ].map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-slate-700 bg-slate-800/60 p-4"
        >
          <p className="text-xs text-slate-400">
            {item.label}
          </p>

          <p className="mt-2 text-2xl font-bold text-white">
            {item.value}
          </p>
        </div>
      ))}

    </div>

    <p className="mt-5 text-sm text-emerald-400">
      {remainingApplications === 0
        ? "Congratulations! You have reached your monthly target."
        : `${remainingApplications} more applications to reach your goal.`}
    </p>
    </>)}

  </div>

</section>


      {/* DASHBOARD FOOTER */}

      <footer className="flex flex-wrap justify-between gap-3 pb-2 text-xs text-slate-400">

        <p>© 2026 CareerFlow Workspace</p>

        <p>Cloud applications · Cloud interviews</p>

      </footer>

    </div>
  );
}
