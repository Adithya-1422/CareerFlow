
"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import {
  CalendarDays,
  CalendarPlus,
  Clock,
  CircleCheck,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Pencil,
  Trash2,
  Video,
  MapPin,
  Phone,
  X,
  ExternalLink,
  User,
  FileText,
  Inbox,
  AlertTriangle,
  BriefcaseBusiness,
} from "lucide-react";

import {
  type Application,
} from "@/lib/applications";

import {
  getInterviewStatistics,
  getInterviewTimestamp,
  formatInterviewDate,
  formatInterviewTime,
  isValidMeetingUrl,
  interviewRounds,
  interviewModes,
  interviewStatuses,
  interviewStatusStyles,
  type Interview,
  type InterviewForm,
  type InterviewMode,
  type InterviewStatus,
} from "@/lib/interviews";

import { getCloudApplications, APPLICATION_EVENT } from "@/lib/supabase/applications";
import {
  getCloudInterviews,
  createCloudInterview,
  updateCloudInterview,
  deleteCloudInterview,
  updateCloudInterviewStatus,
  INTERVIEW_EVENT,
} from "@/lib/supabase/interviews";

// FORM CONFIGURATION

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

const initialForm: InterviewForm = {
  applicationId: "",
  company: "",
  role: "",
  round: "Technical Interview",
  date: "",
  time: "10:00",
  duration: 60,
  mode: "Online",
  meetingLink: "",
  location: "",
  interviewer: "",
  notes: "",
  status: "Scheduled",
};

const weekDays = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

function localDateString(date: Date) {
  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
}

// MAIN COMPONENT

function InterviewsContent() {
  const [applications, setApplications] =
    useState<Application[]>([]);

  const [interviews, setInterviews] =
    useState<Interview[]>([]);

  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState(0);

  const [month, setMonth] = useState({
    year: 2026,
    month: 0,
  });

  const [selectedDate, setSelectedDate] =
    useState("");

  const [search, setSearch] = useState("");


// GLOBAL SEARCH URL SYNCHRONIZATION

const searchParams = useSearchParams();

const globalSearchQuery =
  searchParams.get("search");

useEffect(() => {
  setSearch(globalSearchQuery ?? "");
}, [globalSearchQuery]);

  const [statusFilter, setStatusFilter] =
    useState("All");

  const [modalOpen, setModalOpen] =
    useState(false);

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [deleteId, setDeleteId] =
    useState<string | null>(null);

  const [form, setForm] =
    useState<InterviewForm>(initialForm);

  const [notification, setNotification] =
    useState("");

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const mutationLock = useRef(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  // LOAD AND SYNCHRONIZE DATA

  useEffect(() => {
    let active = true;
    let requestId = 0;
    async function loadData() {
      const id = ++requestId;
      try {
        const [jobs, records] = await Promise.all([
          getCloudApplications(), getCloudInterviews(),
        ]);
        if (!active || id !== requestId) return;
        setApplications(jobs);
        setInterviews(records);
        setLoadFailed(false);
      } catch (err) {
        if (!active || id !== requestId) return;
        console.error("Unable to load cloud interviews", err);
        setLoadFailed(true);
      } finally {
        if (active && id === requestId) setLoaded(true);
      }
    }
    const today = new Date();
    setNow(today.getTime());
    setMonth({ year: today.getFullYear(), month: today.getMonth() });
    void loadData();
    const events = [INTERVIEW_EVENT, APPLICATION_EVENT, "focus"];
    events.forEach(event => window.addEventListener(event, loadData));
    const timer = setInterval(() => {
      setNow(Date.now());
      void loadData();
    }, 60000);
    return () => {
      active = false;
      events.forEach(event => window.removeEventListener(event, loadData));
      clearInterval(timer);
    };
  }, [retry]);

  // NOTIFICATION TIMER

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [notification]);

  // ESCAPE KEY

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !mutationLock.current) {
        setModalOpen(false);
        setDeleteId(null);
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

  // INTERVIEW STATISTICS

  const stats = getInterviewStatistics(
    interviews,
    now
  );

  const statistics = [
    {
      label: "Total Interviews",
      value: stats.total,
      icon: CalendarDays,
      color: "bg-slate-100 text-slate-700",
    },
    {
      label: "Upcoming",
      value: stats.upcoming,
      icon: Clock,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Completed",
      value: stats.completed,
      icon: CircleCheck,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Cancelled",
      value: stats.cancelled,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  // CALENDAR CALCULATIONS

  const monthStart = new Date(
    month.year,
    month.month,
    1
  );

  const monthTitle =
    monthStart.toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });

  const firstDay =
    (monthStart.getDay() + 6) % 7;

  const daysInMonth = new Date(
    month.year,
    month.month + 1,
    0
  ).getDate();

  const cellCount =
    Math.ceil((firstDay + daysInMonth) / 7) * 7;

  const calendarDays = Array.from(
    { length: cellCount },
    (_, index) => {
      const date = new Date(
        month.year,
        month.month,
        index - firstDay + 1
      );

      const key = localDateString(date);

      return {
        key,
        day: date.getDate(),
        currentMonth:
          date.getMonth() === month.month,
        interviews: interviews.filter(
          (item) =>
            item.date === key &&
            item.status !== "Cancelled"
        ),
      };
    }
  );

  const today = now
    ? localDateString(new Date(now))
    : "";

  function changeMonth(direction: number) {
    const date = new Date(
      month.year,
      month.month + direction,
      1
    );

    setMonth({
      year: date.getFullYear(),
      month: date.getMonth(),
    });
  }

  // SEARCH AND FILTER

  const filteredInterviews = interviews
    .filter((item) => {
      const query = search.trim().toLowerCase();

      const matchesSearch = [
        item.company,
        item.role,
        item.round,
        item.interviewer,
      ].some((value) =>
        value.toLowerCase().includes(query)
      );

      const matchesStatus =
        statusFilter === "All" ||
        item.status === statusFilter;

      const matchesDate =
        !selectedDate ||
        item.date === selectedDate;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesDate
      );
    })
    .sort((a, b) => {
      const aUpcoming =
        a.status === "Scheduled" &&
        getInterviewTimestamp(a) >= now;

      const bUpcoming =
        b.status === "Scheduled" &&
        getInterviewTimestamp(b) >= now;

      if (aUpcoming !== bUpcoming) {
        return aUpcoming ? -1 : 1;
      }

      if (aUpcoming) {
        return (
          getInterviewTimestamp(a) -
          getInterviewTimestamp(b)
        );
      }

      return (
        getInterviewTimestamp(b) -
        getInterviewTimestamp(a)
      );
    });

  // CREATE INTERVIEW

  function openCreateModal() {
    setEditingId(null);
    setFormError("");

    setForm({
      ...initialForm,
      date:
        selectedDate ||
        localDateString(new Date()),
    });

    setModalOpen(true);
  }

  // SELECT APPLICATION

  function selectApplication(id: string) {
    const application = applications.find(
      (item) => item.id === id
    );

    setForm((previous) => ({
      ...previous,
      applicationId: id,
      company: application?.company || (editingId ? previous.company : ""),
      role: application?.role || (editingId ? previous.role : ""),
    }));
  }

  // EDIT INTERVIEW

  function openEditModal(item: Interview) {
    const { id, ...details } = item;

    setEditingId(id);
    setForm(details);
    setFormError("");
    setModalOpen(true);
  }

  // SAVE CHANGES

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    if (mutationLock.current || loadFailed) return;

    setFormError("");

    if (
      (!form.applicationId && !editingId) ||
      !form.company ||
      !form.role
    ) {
      setFormError(
        "Please select a job application."
      );
      return;
    }

    if (
      !form.date ||
      !form.time ||
      !Number.isFinite(
        new Date(
          `${form.date}T${form.time}`
        ).getTime()
      )
    ) {
      setFormError(
        "Enter a valid interview date and time."
      );
      return;
    }

    if (
      !Number.isInteger(form.duration) ||
      form.duration < 15 ||
      form.duration > 480
    ) {
      setFormError(
        "Duration must be between 15 and 480 minutes."
      );
      return;
    }

    const meetingLink = form.meetingLink.trim();

    if (
      meetingLink &&
      !isValidMeetingUrl(meetingLink)
    ) {
      setFormError(
        "Enter a valid HTTP or HTTPS meeting URL."
      );
      return;
    }

    if (!editingId && !applications.some(job => job.id === form.applicationId)) {
      setFormError("Please select an existing application.");
      return;
    }

    const cleanForm = {
      ...form,
      applicationId: applications.some(job => job.id === form.applicationId)
        ? form.applicationId : "",
      meetingLink:
        form.mode === "Online"
          ? meetingLink
          : "",
      location: form.location.trim(),
      interviewer: form.interviewer.trim(),
      notes: form.notes.trim(),
    };

    mutationLock.current = true;
    setBusy(true);
    try {
      if (editingId) {
        await updateCloudInterview(editingId, cleanForm);
      } else {
        await createCloudInterview(cleanForm);
      }
      setModalOpen(false);
      setNotification(editingId ? "Interview updated successfully." : "Interview scheduled successfully.");
      setError("");
    } catch (err) {
      console.error("Unable to save cloud interview", err);
      setFormError("Unable to save interview. Please try again.");
    } finally {
      mutationLock.current = false;
      setBusy(false);
    }
  }

  // QUICK STATUS UPDATE

  async function updateStatus(id: string, status: InterviewStatus) {
    if (mutationLock.current || loadFailed) return;
    mutationLock.current = true;
    setBusy(true);
    try {
      await updateCloudInterviewStatus(id, status);
      setNotification("Interview status updated.");
      setError("");
    } catch (err) {
      console.error("Unable to update cloud interview", err);
      setError("Unable to update interview.");
    } finally {
      mutationLock.current = false;
      setBusy(false);
    }
  }

  // DELETE INTERVIEW

  async function confirmDelete() {
    if (!deleteId || mutationLock.current || loadFailed) return;
    mutationLock.current = true;
    setBusy(true);
    try {
      await deleteCloudInterview(deleteId);
      setDeleteId(null);
      setNotification("Interview deleted successfully.");
      setError("");
    } catch (err) {
      console.error("Unable to delete cloud interview", err);
      setError("Unable to delete interview.");
    } finally {
      mutationLock.current = false;
      setBusy(false);
    }
  }

  if (!loaded) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-slate-500">
          Loading your interview schedule...
        </p>
      </div>
    );
  }

  if (loadFailed) {
    return (
      <div role="alert" className="rounded-xl bg-red-50 p-6 text-sm text-red-700">
        Unable to load cloud workspace records.
        <button className="ml-4 font-semibold underline" onClick={() => { setLoaded(false); setRetry(value => value + 1); }}>Retry</button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-7">

      {/* NOTIFICATION */}

      {notification && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-[100] flex max-w-[90vw] items-center gap-3 rounded-xl border border-emerald-200 bg-white p-4 text-sm font-medium text-emerald-700 shadow-xl"
        >
          <CircleCheck size={20} />
          {notification}

          <button
            aria-label="Dismiss notification"
            onClick={() => setNotification("")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* PAGE HEADER */}

      <section className="flex flex-wrap items-end justify-between gap-4">

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600">
            Career Management
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
            Interviews
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Prepare, schedule and manage your interviews.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          disabled={busy || applications.length === 0}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CalendarPlus size={19} />
          Schedule Interview
        </button>

      </section>

      {error && (
        <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {applications.length === 0 && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700">

          Add a job application before scheduling
          an interview.{" "}

          <Link
            href="/dashboard/applications"
            className="font-semibold underline"
          >
            Go to Applications
          </Link>

        </div>
      )}

      {/* KPI CARDS */}

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {statistics.map((stat) => (
          <article
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >

            <div className="flex flex-wrap items-center justify-between gap-3">

              <div>
                <p className="text-sm text-slate-500">
                  {stat.label}
                </p>

                <p className="mt-3 text-4xl font-bold">
                  {stat.value}
                </p>
              </div>

              <div className={`rounded-xl p-3 ${stat.color}`}>
                <stat.icon size={24} />
              </div>

            </div>

          </article>
        ))}

      </section>

      {stats.overdue > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <AlertTriangle
            size={20}
            className="shrink-0"
          />

          You have {stats.overdue} past scheduled
          interview(s). Update their status when ready.
        </div>
      )}

      {/* CALENDAR AND INTERVIEW LIST */}

      <section className="grid items-start gap-6 2xl:grid-cols-[380px_1fr]">

        {/* CALENDAR */}

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex items-center justify-between gap-2">

            <h2 className="font-bold">
              {monthTitle}
            </h2>

            <div className="flex gap-1">

              <button
                aria-label="Previous month"
                onClick={() => changeMonth(-1)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <ChevronLeft size={19} />
              </button>

              <button
                aria-label="Next month"
                onClick={() => changeMonth(1)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <ChevronRight size={19} />
              </button>

            </div>

          </div>

          <div className="mt-5 grid grid-cols-7 gap-1">

            {weekDays.map((day) => (
              <span
                key={day}
                className="py-2 text-center text-xs font-medium text-slate-400"
              >
                {day}
              </span>
            ))}

            {calendarDays.map((day) => (
              <button
                key={day.key}
                type="button"
                aria-label={`${day.key}, ${day.interviews.length} interviews`}
                aria-pressed={selectedDate === day.key}
                onClick={() =>
                  setSelectedDate(
                    selectedDate === day.key
                      ? ""
                      : day.key
                  )
                }
                className={`relative flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg text-sm transition ${
                  selectedDate === day.key
                    ? "bg-emerald-600 text-white"
                    : day.key === today
                      ? "bg-emerald-50 font-bold text-emerald-700 ring-1 ring-emerald-300"
                      : day.currentMonth
                        ? "text-slate-700 hover:bg-slate-100"
                        : "text-slate-300"
                }`}
              >

                {day.day}

                {day.interviews.length > 0 && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      selectedDate === day.key
                        ? "bg-white"
                        : "bg-emerald-500"
                    }`}
                  />
                )}

              </button>
            ))}

          </div>

          <div className="mt-5 border-t border-slate-100 pt-4">

            <div className="flex items-center gap-2 text-xs text-slate-500">

              <span className="h-2 w-2 rounded-full bg-emerald-500" />

              Interview scheduled

            </div>

            <button
              onClick={() => {
                const date = new Date();

                setMonth({
                  year: date.getFullYear(),
                  month: date.getMonth(),
                });

                setSelectedDate("");
              }}
              className="mt-4 w-full rounded-lg border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-emerald-50"
            >
              Back to Today
            </button>

          </div>

          {selectedDate && (
            <div className="mt-4 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700">

              <p className="font-semibold">
                Selected date
              </p>

              <p className="mt-1">
                {formatInterviewDate(selectedDate)}
              </p>

              <button
                onClick={() => setSelectedDate("")}
                className="mt-2 font-semibold underline"
              >
                Clear date filter
              </button>

            </div>
          )}

        </article>

        {/* INTERVIEW LIST */}

        <div className="min-w-0 space-y-5">

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex flex-wrap gap-3">

              <div className="flex min-w-[180px] flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">

                <Search
                  size={17}
                  className="text-slate-400"
                />

                <input
                  aria-label="Search interviews"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search interviews..."
                  className="w-full bg-transparent text-sm outline-none"
                />

              </div>

              <select
                aria-label="Filter interviews"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
              >

                <option value="All">
                  All statuses
                </option>

                {interviewStatuses.map((status) => (
                  <option key={status}>
                    {status}
                  </option>
                ))}

              </select>

            </div>

            <div className="mt-4 flex justify-between gap-3 text-xs text-slate-500">

              <span>
                {filteredInterviews.length} interviews
              </span>

              <button
                onClick={() => {
                  setSearch("");
                  setStatusFilter("All");
                  setSelectedDate("");
                }}
                className="font-semibold text-emerald-600"
              >
                Reset filters
              </button>

            </div>

          </section>

          {/* EMPTY STATE */}

          {filteredInterviews.length === 0 && (
            <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">

              <Inbox
                size={45}
                className="mx-auto text-slate-300"
              />

              <h2 className="mt-5 text-lg font-bold">
                No interviews found
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Schedule an interview or adjust your filters.
              </p>

              <button
                onClick={openCreateModal}
                disabled={busy || applications.length === 0}
                className="mt-6 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                Schedule Interview
              </button>

            </section>
          )}

          {/* INTERVIEW CARDS */}

          {filteredInterviews.map((item) => {
            const interviewDate = new Date(
              `${item.date}T00:00:00`
            );

            const overdue =
              item.status === "Scheduled" &&
              getInterviewTimestamp(item) < now;

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md md:p-6"
              >

                <div className="flex flex-wrap items-start gap-4">

                  {/* DATE BOX */}

                  <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-emerald-50">

                    <span className="text-2xl font-bold text-emerald-700">
                      {interviewDate.getDate()}
                    </span>

                    <span className="text-xs font-semibold uppercase text-emerald-600">
                      {interviewDate.toLocaleDateString(
                        "en-IN",
                        { month: "short" }
                      )}
                    </span>

                  </div>

                  <div className="min-w-0 flex-1">

                    <h2 className="break-words text-lg font-bold">
                      {item.company}
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      {item.role}
                    </p>

                    <p className="mt-2 text-sm font-medium text-emerald-700">
                      {item.round}
                    </p>

                  </div>

                  <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    overdue
                      ? "bg-amber-50 text-amber-700"
                      : interviewStatusStyles[item.status]
                  }`}>

                    {overdue
                      ? "Overdue"
                      : item.status}

                  </span>

                </div>

                {/* DETAILS */}

                <div className="mt-6 grid gap-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600 sm:grid-cols-2">

                  <div className="flex items-center gap-2">
                    <CalendarDays size={16} />
                    {formatInterviewDate(item.date)}
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock size={16} />
                    {formatInterviewTime(item.time)}
                    {" · "}
                    {item.duration} min
                  </div>

                  <div className="flex items-center gap-2">

                    {item.mode === "Online" ? (
                      <Video size={16} />
                    ) : item.mode === "Telephone" ? (
                      <Phone size={16} />
                    ) : (
                      <MapPin size={16} />
                    )}

                    {item.mode}

                  </div>

                  <div className="flex items-center gap-2">
                    <User size={16} />

                    {item.interviewer ||
                      "Interviewer not specified"}

                  </div>

                </div>

                {item.location && (
                  <p className="mt-4 flex items-center gap-2 text-sm text-slate-500">
                    <MapPin size={16} />
                    {item.location}
                  </p>
                )}

                {/* PREPARATION NOTES */}

                {item.notes && (
                  <div className="mt-5">

                    <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <FileText size={15} />
                      Preparation Notes
                    </h3>

                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                      {item.notes}
                    </p>

                  </div>
                )}

                {/* ACTIONS */}

                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">

                  <select
                    aria-label={`Status for ${item.company} interview`}
                    value={item.status}
                    disabled={busy}
                    onChange={(event) =>
                      updateStatus(
                        item.id,
                        event.target.value as InterviewStatus
                      )
                    }
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium"
                  >

                    {interviewStatuses.map(
                      (status) => (
                        <option key={status}>
                          {status}
                        </option>
                      )
                    )}

                  </select>

                  {item.mode === "Online" &&
                    item.meetingLink &&
                    isValidMeetingUrl(
                      item.meetingLink
                    ) && (
                      <a
                        href={item.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <Video size={15} />
                        Join Meeting
                        <ExternalLink size={13} />
                      </a>
                    )}

                  <div className="ml-auto flex gap-2">

                    <button
                      disabled={busy}
                      aria-label={`Edit ${item.company} interview`}
                      onClick={() =>
                        openEditModal(item)
                      }
                      className="rounded-lg border border-slate-200 p-2.5 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      disabled={busy}
                      aria-label={`Delete ${item.company} interview`}
                      onClick={() =>
                        setDeleteId(item.id)
                      }
                      className="rounded-lg border border-red-100 p-2.5 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                </div>

              </article>
            );
          })}

        </div>

      </section>

      {/* SCHEDULING MODAL */}

      {modalOpen && (
        <div
          onClick={() => { if (!mutationLock.current) setModalOpen(false); }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
        >

          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="interview-title"
            onClick={(event) =>
              event.stopPropagation()
            }
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
          >

            <div className="flex items-center justify-between border-b border-slate-200 p-6">

              <div>

                <h2 id="interview-title" className="text-2xl font-bold">

                  {editingId
                    ? "Edit Interview"
                    : "Schedule Interview"}

                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Organize your next career opportunity.
                </p>

              </div>

              <button
                aria-label="Close interview form"
                onClick={() => { if (!mutationLock.current) setModalOpen(false); }}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={23} />
              </button>

            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 p-6"
            >
              <fieldset disabled={busy} className="space-y-5">

              {/* APPLICATION SELECTION */}

              <label className="block space-y-2">

                <span className="flex items-center gap-2 text-sm font-semibold">
                  <BriefcaseBusiness size={16} />
                  Select Application *
                </span>

                <select
                  required={!editingId || !!form.applicationId}
                  autoFocus
                  value={form.applicationId}
                  onChange={(event) =>
                    selectApplication(
                      event.target.value
                    )
                  }
                  className={inputClass}
                >

                  <option value="">
                    {editingId && !form.applicationId ? `${form.company} — ${form.role} (Unlinked)` : "Choose a job application"}
                  </option>

                  {form.applicationId &&
                    !applications.some(
                      (job) =>
                        job.id === form.applicationId
                    ) && (
                      <option value={form.applicationId}>
                        {form.company} — {form.role}
                        {" (Archived application)"}
                      </option>
                    )}

                  {applications.map((job) => (
                    <option
                      key={job.id}
                      value={job.id}
                    >
                      {job.company} — {job.role}
                    </option>
                  ))}

                </select>

              </label>

              <div className="grid gap-5 sm:grid-cols-2">

                <label className="space-y-2">

                  <span className="text-sm font-semibold">
                    Interview Round
                  </span>

                  <select
                    value={form.round}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        round: event.target.value,
                      })
                    }
                    className={inputClass}
                  >

                    {interviewRounds.map((round) => (
                      <option key={round}>
                        {round}
                      </option>
                    ))}

                  </select>

                </label>

                <label className="space-y-2">

                  <span className="text-sm font-semibold">
                    Interview Mode
                  </span>

                  <select
                    value={form.mode}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        mode: event.target.value as InterviewMode,
                      })
                    }
                    className={inputClass}
                  >

                    {interviewModes.map((mode) => (
                      <option key={mode}>
                        {mode}
                      </option>
                    ))}

                  </select>

                </label>

                <label className="space-y-2">

                  <span className="text-sm font-semibold">
                    Interview Date *
                  </span>

                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        date: event.target.value,
                      })
                    }
                    className={inputClass}
                  />

                </label>

                <label className="space-y-2">

                  <span className="text-sm font-semibold">
                    Interview Time *
                  </span>

                  <input
                    required
                    type="time"
                    value={form.time}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        time: event.target.value,
                      })
                    }
                    className={inputClass}
                  />

                </label>

                <label className="space-y-2">

                  <span className="text-sm font-semibold">
                    Duration (minutes)
                  </span>

                  <input
                    required
                    type="number"
                    min={15}
                    max={480}
                    value={form.duration}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        duration: Number(
                          event.target.value
                        ),
                      })
                    }
                    className={inputClass}
                  />

                </label>

                <label className="space-y-2">

                  <span className="text-sm font-semibold">
                    Interview Status
                  </span>

                  <select
                    value={form.status}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        status: event.target.value as InterviewStatus,
                      })
                    }
                    className={inputClass}
                  >

                    {interviewStatuses.map(
                      (status) => (
                        <option key={status}>
                          {status}
                        </option>
                      )
                    )}

                  </select>

                </label>

              </div>

              {form.mode === "Online" && (
                <label className="block space-y-2">

                  <span className="text-sm font-semibold">
                    Meeting Link
                  </span>

                  <input
                    type="url"
                    value={form.meetingLink}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        meetingLink: event.target.value,
                      })
                    }
                    placeholder="https://meet.google.com/..."
                    className={inputClass}
                  />

                </label>
              )}

              <label className="block space-y-2">

                <span className="text-sm font-semibold">
                  Location / Contact Details
                </span>

                <input
                  value={form.location}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      location: event.target.value,
                    })
                  }
                  placeholder="Office address or phone details"
                  className={inputClass}
                />

              </label>

              <label className="block space-y-2">

                <span className="text-sm font-semibold">
                  Interviewer Name
                </span>

                <input
                  value={form.interviewer}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      interviewer: event.target.value,
                    })
                  }
                  placeholder="Recruiter or interviewer"
                  className={inputClass}
                />

              </label>

              <label className="block space-y-2">

                <span className="text-sm font-semibold">
                  Preparation Notes
                </span>

                <textarea
                  rows={4}
                  value={form.notes}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      notes: event.target.value,
                    })
                  }
                  placeholder="Topics to revise, questions to prepare, documents required..."
                  className={`${inputClass} resize-y`}
                />

              </label>

              {formError && (
                <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">

                <button
                  type="button"
                  onClick={() =>
                    setModalOpen(false)
                  }
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={busy}
                  className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <Plus size={16} />

                  {busy ? "Saving..." : editingId
                    ? "Save Changes"
                    : "Schedule Interview"}

                </button>

              </div>

              </fieldset>
            </form>

          </section>

        </div>
      )}

      {/* DELETE CONFIRMATION */}

      {deleteId && (
        <div
          onClick={() => { if (!mutationLock.current) setDeleteId(null); }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
        >

          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-interview-title"
            onClick={(event) =>
              event.stopPropagation()
            }
            className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl"
          >

            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle size={27} />
            </div>

            <h2 id="delete-interview-title" className="mt-5 text-xl font-bold">
              Delete interview?
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              This will permanently remove the selected
              interview record and its preparation notes.
              Your job application will not be deleted.
            </p>

            {error && (
              <p className="mt-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">

              <button
                autoFocus
                onClick={() => { if (!mutationLock.current) setDeleteId(null); }}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold"
              >
                Cancel
              </button>

              <button
                onClick={confirmDelete}
                disabled={busy}
                className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
              >
                {busy ? "Deleting..." : "Delete Interview"}
              </button>

            </div>

          </section>

        </div>
      )}

      <footer className="text-xs text-slate-400">
        CareerFlow Workspace · Interview Management
        · Local browser time
      </footer>

    </div>
  );
}

// INTERVIEWS PAGE WRAPPER

export default function InterviewsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">

          <div className="flex flex-col items-center gap-4">

            <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600" />

            <p className="text-sm text-slate-500">
              Loading interviews...
            </p>

          </div>

        </div>
      }
    >
      <InterviewsContent />
    </Suspense>
  );
}
