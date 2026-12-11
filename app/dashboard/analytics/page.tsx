
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  TrendingUp,
  Trophy,
  BriefcaseBusiness,
  XCircle,
  Download,
  CalendarDays,
  MapPin,
  Building2,
  Sparkles,
  Target,
  ArrowRight,
  BarChart3,
  Inbox,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import {
  getApplicationStatistics,
  getStatusDistribution,
  getApplicationActivity,
  type Application,
} from "@/lib/applications";
import { getCloudApplications, APPLICATION_EVENT } from "@/lib/supabase/applications";

// CHART CONFIGURATION

const colors = [
  "#10B981",
  "#3B82F6",
  "#8B5CF6",
  "#F59E0B",
  "#EF4444",
  "#06B6D4",
];

const tooltipStyle = {
  borderRadius: "12px",
  border: "1px solid #E2E8F0",
  boxShadow: "0 8px 20px rgba(0,0,0,0.06)",
  fontSize: "12px",
};

// GROUP APPLICATIONS BY CATEGORY

function groupApplications(
  applications: Application[],
  field: "location" | "employmentType" | "company"
) {
  const groups = new Map<
    string,
    { name: string; value: number }
  >();

  applications.forEach((job) => {
    const name = job[field].trim() || "Not specified";
    const key = name.toLowerCase();

    const existing = groups.get(key);

    if (existing) {
      existing.value += 1;
    } else {
      groups.set(key, { name, value: 1 });
    }
  });

  return Array.from(groups.values()).sort(
    (a, b) => b.value - a.value
  );
}

function percentage(value: number, total: number) {
  return total > 0
    ? Number(((value / total) * 100).toFixed(1))
    : 0;
}

function localDateString(date: Date) {
  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
}

// MAIN ANALYTICS COMPONENT

export default function AnalyticsPage() {
  const [applications, setApplications] =
    useState<Application[]>([]);

  const [period, setPeriod] = useState("30");
  const [today, setToday] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [activity, setActivity] = useState<
    ReturnType<typeof getApplicationActivity>
  >([]);

  // LOAD AND SYNCHRONIZE APPLICATIONS

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    let requestId = 0;

    async function loadData() {
      const currentRequest = ++requestId;
      try {
        const records = await getCloudApplications();
        if (!active || currentRequest !== requestId) return;
        setApplications(records);
        setToday(localDateString(new Date()));
        setError("");
      } catch (error) {
        if (!active || currentRequest !== requestId) return;
        console.error("Unable to load cloud analytics:", error);
        setApplications([]);
        setActivity([]);
        setToday("");
        setError("Unable to load cloud application data. Please retry.");
      } finally {
        if (active && currentRequest === requestId) setLoaded(true);
      }
    }

    void loadData();
    window.addEventListener(APPLICATION_EVENT, loadData);
    window.addEventListener("focus", loadData);
    const timer = setInterval(loadData, 60000);

    return () => {
      active = false;
      window.removeEventListener(APPLICATION_EVENT, loadData);
      window.removeEventListener("focus", loadData);
      clearInterval(timer);
    };
  }, [refreshKey]);

  // FILTER APPLICATIONS BY DATE RANGE

  const filteredApplications = applications.filter(
    (job) => {
      if (period === "all") return true;
      if (!today) return false;

      const startDate = new Date(
        `${today}T00:00:00`
      );

      startDate.setDate(
        startDate.getDate() - Number(period) + 1
      );

      const start = localDateString(startDate);

      return job.date >= start && job.date <= today;
    }
  );

  // APPLICATION ACTIVITY CHART

  useEffect(() => {
    if (!today) return;

    const days =
      period === "all" ? 90 : Number(period);

    setActivity(
      getApplicationActivity(applications, days)
    );
  }, [applications, period, today]);

  // CALCULATE ANALYTICS

  const stats = getApplicationStatistics(
    filteredApplications
  );

  const statusData = getStatusDistribution(
    filteredApplications
  );

  const locationData = groupApplications(
    filteredApplications,
    "location"
  );

  const employmentData = groupApplications(
    filteredApplications,
    "employmentType"
  );

  const companyData = groupApplications(
    filteredApplications,
    "company"
  );

  const activeApplications =
    stats.applied + stats.interviews;

  const rejectionRate = percentage(
    stats.rejected,
    stats.total
  );

  const statistics = [
    {
      title: "Interview Stage Rate",
      value: `${stats.interviewRate}%`,
      description: "Currently in interview stage",
      icon: TrendingUp,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Offer Rate",
      value: `${stats.offerRate}%`,
      description: "Currently at offer stage",
      icon: Trophy,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Rejection Rate",
      value: `${rejectionRate}%`,
      description: "Applications marked rejected",
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
    {
      title: "Active Applications",
      value: activeApplications,
      description: "Applied and interview stages",
      icon: BriefcaseBusiness,
      color: "bg-violet-50 text-violet-600",
    },
  ];

  // RULE-BASED CAREER INSIGHTS

  const insights: string[] = [];

  if (stats.total > 0) {
    if (locationData.length > 0) {
      insights.push(
        `${locationData[0].name} is your most-applied location, representing ${percentage(
          locationData[0].value,
          stats.total
        )}% of your selected applications.`
      );
    }

    if (employmentData.length > 0) {
      insights.push(
        `${percentage(
          employmentData[0].value,
          stats.total
        )}% of your applications are categorized as ${employmentData[0].name}.`
      );
    }

    if (stats.applied > 0) {
      insights.push(
        `You have ${stats.applied} application(s) in the Applied stage. Review their progress and consider appropriate follow-ups.`
      );
    }

    if (stats.interviews > 0) {
      insights.push(
        `${stats.interviews} application(s) are currently in the Interview stage. Prioritize interview preparation.`
      );
    }

    if (stats.offers > 0) {
      insights.push(
        `You have ${stats.offers} application(s) at the Offer stage. Review compensation, responsibilities and career growth before making decisions.`
      );
    }

    if (stats.total >= 10 && rejectionRate >= 40) {
      insights.push(
        "A substantial share of your applications is marked rejected. Consider reviewing role alignment and tailoring your resume."
      );
    }

    if (stats.total < 10) {
      insights.push(
        "Your dataset is still small. Track more applications before drawing strong conclusions about job search performance."
      );
    }
  }

  // EXPORT ANALYTICS REPORT

  function exportReport() {
    const rows: (string | number)[][] = [
      ["CareerFlow Analytics Report", ""],
      ["Period", period === "all" ? "All time" : `Last ${period} days`],
      ["Metric", "Value"],
      ["Total Applications", stats.total],
      ["Applied", stats.applied],
      ["Interview", stats.interviews],
      ["Offer", stats.offers],
      ["Rejected", stats.rejected],
      ["Interview Stage Rate (%)", stats.interviewRate],
      ["Offer Rate (%)", stats.offerRate],
      ["Rejection Rate (%)", rejectionRate],
      ["Active Applications", activeApplications],
      [],
      ["Location", "Applications"],
      ...locationData.map((item) => [
        item.name,
        item.value,
      ]),
      [],
      ["Employment Type", "Applications"],
      ...employmentData.map((item) => [
        item.name,
        item.value,
      ]),
      [],
      ["Company", "Applications"],
      ...companyData.map((item) => [
        item.name,
        item.value,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => {
            let text = String(value);

            if (/^[\s]*[=+\-@\t\r]/.test(text)) {
              text = "'" + text;
            }

            return `"${text.replace(/"/g, '""')}"`;
          })
          .join(",")
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `careerflow-analytics-${today}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  if (!loaded) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-slate-500">
          Loading your career analytics...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <section className="rounded-2xl border border-red-200 bg-white p-6" role="alert">
        <h1 className="text-xl font-bold">Career Analytics</h1>
        <p className="mt-3 text-sm text-red-600">{error}</p>
        <button
          onClick={() => {
            setLoaded(false);
            setRefreshKey((previous) => previous + 1);
          }}
          className="mt-4 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Retry
        </button>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-7">

      {/* PAGE HEADER */}

      <section className="flex flex-wrap items-end justify-between gap-4">

        <div>

          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600">
            Career Intelligence
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
            Career Analytics
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Turn your job search data into actionable insights.
          </p>

        </div>

        <div className="flex flex-wrap gap-3">

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5">

            <CalendarDays
              size={17}
              className="text-slate-400"
            />

            <select
              aria-label="Analytics period"
              value={period}
              onChange={(event) =>
                setPeriod(event.target.value)
              }
              className="bg-transparent text-sm font-medium outline-none"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="all">All time</option>
            </select>

          </div>

          <button
            onClick={exportReport}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Download size={18} />
            Export Report
          </button>

        </div>

      </section>

      {/* DATA SUMMARY */}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">

        <div className="flex items-center gap-3">

          <BarChart3
            size={20}
            className="text-emerald-600"
          />

          <p className="text-sm text-emerald-800">
            Analyzing{" "}
            <strong>{stats.total}</strong>{" "}
            of {applications.length} saved applications.
          </p>

        </div>

        <span className="text-xs font-medium text-emerald-600">
          Supabase workspace data
        </span>

      </div>

      {/* KPI CARDS */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {statistics.map((stat) => (
          <article
            key={stat.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >

            <div className={`inline-flex rounded-xl p-3 ${stat.color}`}>
              <stat.icon size={24} />
            </div>

            <p className="mt-5 text-sm font-medium text-slate-500">
              {stat.title}
            </p>

            <p className="mt-2 text-4xl font-bold tracking-tight">
              {stat.value}
            </p>

            <p className="mt-3 text-xs text-slate-400">
              {stat.description}
            </p>

          </article>
        ))}

      </section>

      {/* EMPTY DATA STATE */}

      {stats.total === 0 && (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">

          <Inbox
            size={40}
            className="mx-auto text-slate-300"
          />

          <h2 className="mt-4 text-lg font-bold">
            No applications in this period
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Add applications or select another date range.
          </p>

          <Link
            href="/dashboard/applications"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white"
          >
            Manage Applications
            <ArrowRight size={16} />
          </Link>

        </section>
      )}

      {/* ACTIVITY CHART */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div>

            <h2 className="text-lg font-bold">
              Application Trends
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Track daily application activity over time.
            </p>

          </div>

          <span className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
            {period === "all"
              ? "Last 90 days"
              : `Last ${period} days`}
          </span>

        </div>

        <div className="mt-6 h-[320px] min-w-0">

          <ResponsiveContainer width="100%" height="100%">

            <AreaChart data={activity}>

              <defs>
                <linearGradient
                  id="analyticsGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#10B981"
                    stopOpacity={0.3}
                  />

                  <stop
                    offset="100%"
                    stopColor="#10B981"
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
                minTickGap={30}
                tick={{
                  fontSize: 11,
                  fill: "#64748B",
                }}
              />

              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                width={30}
                tick={{
                  fontSize: 12,
                  fill: "#64748B",
                }}
              />

              <Tooltip contentStyle={tooltipStyle} />

              <Area
                type="monotone"
                dataKey="applications"
                name="Applications"
                stroke="#059669"
                strokeWidth={3}
                fill="url(#analyticsGradient)"
              />

            </AreaChart>

          </ResponsiveContainer>

        </div>

      </section>

      {/* RECRUITMENT STAGE DISTRIBUTION */}

      <section className="grid gap-6 xl:grid-cols-2">

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <Target size={22} />
            </div>

            <div>

              <h2 className="text-lg font-bold">
                Recruitment Distribution
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Current application status breakdown.
              </p>

            </div>

          </div>

          <div className="mt-8 space-y-6">

            {statusData.map((item) => (
              <div key={item.name}>

                <div className="mb-2 flex items-center justify-between text-sm">

                  <span className="font-medium text-slate-600">
                    {item.name}
                  </span>

                  <span className="font-semibold">
                    {item.value}{" "}
                    <span className="text-xs font-normal text-slate-400">
                      ({percentage(item.value, stats.total)}%)
                    </span>
                  </span>

                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-100">

                  <div
                    style={{
                      width: `${percentage(
                        item.value,
                        stats.total
                      )}%`,
                      backgroundColor: item.color,
                    }}
                    className="h-full rounded-full transition-all duration-500"
                  />

                </div>

              </div>
            ))}

          </div>

        </article>

        {/* EMPLOYMENT TYPE CHART */}

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <h2 className="text-lg font-bold">
            Employment Type Distribution
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Understand the types of opportunities you pursue.
          </p>

          {employmentData.length > 0 ? (
            <>

              <div className="relative mt-5 h-[240px]">

                <ResponsiveContainer width="100%" height="100%">

                  <PieChart>

                    <Pie
                      data={employmentData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {employmentData.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={colors[index % colors.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip contentStyle={tooltipStyle} />

                  </PieChart>

                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

                  <span className="text-3xl font-bold">
                    {stats.total}
                  </span>

                  <span className="text-xs text-slate-400">
                    Applications
                  </span>

                </div>

              </div>

              <div className="space-y-3">

                {employmentData.map((item, index) => (
                  <div
                    key={item.name}
                    className="flex items-center gap-3 text-sm"
                  >

                    <span
                      style={{
                        backgroundColor:
                          colors[index % colors.length],
                      }}
                      className="h-2.5 w-2.5 rounded-full"
                    />

                    <span className="flex-1 text-slate-500">
                      {item.name}
                    </span>

                    <span className="font-semibold">
                      {item.value}
                    </span>

                    <span className="w-12 text-right text-xs text-slate-400">
                      {percentage(item.value, stats.total)}%
                    </span>

                  </div>
                ))}

              </div>

            </>
          ) : (
            <p className="py-20 text-center text-sm text-slate-400">
              No employment data available.
            </p>
          )}

        </article>

      </section>

      {/* LOCATION AND COMPANY ANALYSIS */}

      <section className="grid gap-6 xl:grid-cols-2">

        {[
          {
            title: "Applications by Location",
            description: "Your preferred job destinations.",
            data: locationData.slice(0, 8),
            icon: MapPin,
            color: "#10B981",
          },
          {
            title: "Top Companies",
            description: "Companies with the most applications.",
            data: companyData.slice(0, 8),
            icon: Building2,
            color: "#3B82F6",
          },
        ].map((chart) => (
          <article
            key={chart.title}
            className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >

            <div className="flex items-center gap-3">

              <chart.icon
                size={22}
                className="text-emerald-600"
              />

              <div>

                <h2 className="text-lg font-bold">
                  {chart.title}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {chart.description}
                </p>

              </div>

            </div>

            {chart.data.length > 0 ? (

              <div
                className="mt-6 min-w-0"
                style={{
                  height: Math.max(
                    240,
                    chart.data.length * 45
                  ),
                }}
              >

                <ResponsiveContainer width="100%" height="100%">

                  <BarChart
                    data={chart.data}
                    layout="vertical"
                    margin={{
                      top: 5,
                      right: 15,
                      left: 10,
                      bottom: 5,
                    }}
                  >

                    <CartesianGrid
                      horizontal={false}
                      strokeDasharray="3 3"
                      stroke="#E2E8F0"
                    />

                    <XAxis
                      type="number"
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11 }}
                    />

                    <YAxis
                      type="category"
                      dataKey="name"
                      width={110}
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fontSize: 11,
                        fill: "#64748B",
                      }}
                    />

                    <Tooltip contentStyle={tooltipStyle} />

                    <Bar
                      dataKey="value"
                      name="Applications"
                      fill={chart.color}
                      radius={[0, 6, 6, 0]}
                      barSize={25}
                    />

                  </BarChart>

                </ResponsiveContainer>

              </div>

            ) : (
              <p className="py-20 text-center text-sm text-slate-400">
                No data available.
              </p>
            )}

          </article>
        ))}

      </section>

      {/* DETAILED STATUS REPORT */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <h2 className="text-lg font-bold">
          Application Performance Report
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Detailed breakdown of recruitment stages.
        </p>

        <div className="mt-6 overflow-x-auto">

          <table className="w-full min-w-[400px] text-left text-sm">

            <thead className="border-b border-slate-200 text-xs text-slate-500">

              <tr>
                <th className="px-3 py-4">Stage</th>
                <th className="px-3 py-4">Applications</th>
                <th className="px-3 py-4">Percentage</th>
                <th className="px-3 py-4">Distribution</th>
              </tr>

            </thead>

            <tbody>

              {statusData.map((item) => (
                <tr
                  key={item.name}
                  className="border-b border-slate-100 hover:bg-slate-50"
                >

                  <td className="px-3 py-5">

                    <div className="flex items-center gap-3">

                      <span
                        style={{ backgroundColor: item.color }}
                        className="h-2.5 w-2.5 rounded-full"
                      />

                      <span className="font-medium">
                        {item.name}
                      </span>

                    </div>

                  </td>

                  <td className="px-3 py-5 font-semibold">
                    {item.value}
                  </td>

                  <td className="px-3 py-5 text-slate-500">
                    {percentage(item.value, stats.total)}%
                  </td>

                  <td className="px-3 py-5">

                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">

                      <div
                        style={{
                          width: `${percentage(
                            item.value,
                            stats.total
                          )}%`,
                          backgroundColor: item.color,
                        }}
                        className="h-full rounded-full"
                      />

                    </div>

                  </td>

                </tr>
              ))}

            </tbody>

            <tfoot className="bg-slate-50 font-bold">

              <tr>
                <td className="px-3 py-4">Total</td>
                <td className="px-3 py-4">{stats.total}</td>
                <td className="px-3 py-4">
                  {stats.total > 0 ? "100%" : "0%"}
                </td>
                <td />
              </tr>

            </tfoot>

          </table>

        </div>

      </section>

      {/* SMART CAREER INSIGHTS */}

      <section className="relative overflow-hidden rounded-2xl bg-slate-900 p-6 text-white md:p-8">

        <div className="pointer-events-none absolute right-0 top-0 h-64 w-64 rounded-full bg-emerald-500/10 blur-[100px]" />

        <div className="relative">

          <div className="flex items-center gap-4">

            <div className="rounded-xl bg-emerald-500/20 p-3 text-emerald-400">
              <Sparkles size={26} />
            </div>

            <div>

              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                Data-driven recommendations
              </p>

              <h2 className="mt-1 text-2xl font-bold">
                Career Insights
              </h2>

            </div>

          </div>

          <p className="mt-4 text-sm text-slate-400">
            Personalized, rule-based observations from your application records.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">

            {insights.map((insight, index) => (
              <div
                key={index}
                className="flex items-start gap-3 rounded-xl border border-slate-700 bg-slate-800/60 p-5"
              >

                <TrendingUp
                  size={19}
                  className="mt-0.5 shrink-0 text-emerald-400"
                />

                <p className="text-sm leading-6 text-slate-300">
                  {insight}
                </p>

              </div>
            ))}

          </div>

          {insights.length === 0 && (
            <p className="mt-4 text-sm text-slate-400">
              Add job applications to generate career insights.
            </p>
          )}

          <Link
            href="/dashboard/applications"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-500"
          >
            Manage Applications
            <ArrowRight size={17} />
          </Link>

        </div>

      </section>

      {/* FOOTER */}

      <footer className="flex flex-wrap justify-between gap-3 text-xs text-slate-400">

        <p>
          CareerFlow Workspace · Career Analytics
        </p>

        <p>
          Calculated from current application records
        </p>

      </footer>

    </div>
  );
}
