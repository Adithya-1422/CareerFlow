
"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { useEffect, useState, useRef, useCallback } from "react";
import {
  getCloudApplications,
  createCloudApplication,
  updateCloudApplication,
  deleteCloudApplication,
  updateCloudApplicationStatus,
  APPLICATION_EVENT,
} from "@/lib/supabase/applications";

import {
  Plus,
  Search,
  Download,
  LayoutGrid,
  List,
  Pencil,
  Trash2,
  X,
  BriefcaseBusiness,
  CalendarDays,
  Trophy,
  Building2,
  MapPin,
  ExternalLink,
  CircleCheck,
  SlidersHorizontal,
  AlertTriangle,
  Inbox,
} from "lucide-react";

// APPLICATION DATA TYPES

type Status = "Applied" | "Interview" | "Offer" | "Rejected";

type Application = {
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

type ApplicationForm = Omit<Application, "id">;

// CONFIGURATION


const statuses: Status[] = [
  "Applied",
  "Interview",
  "Offer",
  "Rejected",
];

const employmentTypes = [
  "Full-time",
  "Part-time",
  "Internship",
  "Contract",
  "Freelance",
];

const statusStyles: Record<Status, string> = {
  Applied: "bg-emerald-50 text-emerald-700",
  Interview: "bg-blue-50 text-blue-700",
  Offer: "bg-amber-50 text-amber-700",
  Rejected: "bg-red-50 text-red-700",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

function emptyForm(): ApplicationForm {
  const now = new Date();

  const localDate = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
  )
    .toISOString()
    .slice(0, 10);

  return {
    company: "",
    role: "",
    location: "",
    employmentType: "Full-time",
    salary: "",
    date: localDate,
    status: "Applied",
    jobUrl: "",
    notes: "",
  };
}

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );
}

function isSafeUrl(value: string) {
  try {
    const url = new URL(value);

    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
}

// MAIN COMPONENT

function ApplicationsContent() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [search, setSearch] = useState("");

  // GLOBAL SEARCH URL SYNCHRONIZATION

const searchParams = useSearchParams();

const globalSearchQuery =
  searchParams.get("search");

useEffect(() => {
  setSearch(globalSearchQuery ?? "");
}, [globalSearchQuery]);

  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [view, setView] = useState<"table" | "grid">("table");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  
const [form, setForm] = useState<ApplicationForm>({
  company: "",
  role: "",
  location: "",
  employmentType: "Full-time",
  salary: "",
  date: "",
  status: "Applied",
  jobUrl: "",
  notes: "",
});
  
  const [notification, setNotification] = useState("");
  const [formError, setFormError] = useState("");
  const [storageError, setStorageError] = useState("");

  const [busy, setBusy] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const mutation = useRef(false);
  const active = useRef(false);
  const requestId = useRef(0);

  const refreshApplications = useCallback(async () => {
    const id = ++requestId.current;
    try {
      const data = await getCloudApplications();
      if (!active.current || id !== requestId.current) return;
      setApplications(data);
      setLoadFailed(false);
      setStorageError("");
    } catch (error) {
      if (!active.current || id !== requestId.current) return;
      console.error("Unable to load applications:", error);
      setLoadFailed(true);
      setStorageError("Unable to load cloud applications. Please retry.");
    } finally {
      if (active.current && id === requestId.current) setLoaded(true);
    }
  }, []);

  useEffect(() => {
    active.current = true;
    void refreshApplications();
    const refresh = () => {
      if (!mutation.current) void refreshApplications();
    };
    window.addEventListener(APPLICATION_EVENT, refresh);
    window.addEventListener("focus", refresh);
    return () => {
      active.current = false;
      ++requestId.current;
      window.removeEventListener(APPLICATION_EVENT, refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [refreshApplications]);

  function beginMutation() {
    if (mutation.current || loadFailed) return false;
    mutation.current = true;
    ++requestId.current;
    setBusy(true);
    setStorageError("");
    return true;
  }

  function endMutation() {
    mutation.current = false;
    if (active.current) setBusy(false);
  }

  // AUTO-DISMISS NOTIFICATIONS

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [notification]);

  // CLOSE DIALOGS WITH ESCAPE

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !mutation.current) {
        setModalOpen(false);
        setDeleteId(null);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // CALCULATE STATISTICS

  const statistics = [
    {
      title: "Total Applications",
      value: applications.length,
      icon: BriefcaseBusiness,
      color: "bg-slate-100 text-slate-700",
    },
    {
      title: "Applied",
      value: applications.filter(
        (job) => job.status === "Applied"
      ).length,
      icon: Building2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Interviews",
      value: applications.filter(
        (job) => job.status === "Interview"
      ).length,
      icon: CalendarDays,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Offers Received",
      value: applications.filter(
        (job) => job.status === "Offer"
      ).length,
      icon: Trophy,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  // SEARCH, FILTER AND SORT

  const filteredApplications = applications
    .filter((job) => {
      const query = search.trim().toLowerCase();

      const matchesSearch = [
        job.company,
        job.role,
        job.location,
      ].some((value) =>
        value.toLowerCase().includes(query)
      );

      const matchesStatus =
        statusFilter === "All" ||
        job.status === statusFilter;

      const matchesType =
        typeFilter === "All" ||
        job.employmentType === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    })
    .sort((a, b) => {
      if (sortBy === "oldest") {
        return a.date.localeCompare(b.date);
      }

      if (sortBy === "company") {
        return a.company.localeCompare(b.company);
      }

      return b.date.localeCompare(a.date);
    });

  // OPEN CREATE FORM

  function openCreateModal() {
    setEditingId(null);
    setForm(emptyForm());
    setFormError("");
    setModalOpen(true);
  }

  // OPEN EDIT FORM

  function openEditModal(application: Application) {
    setEditingId(application.id);
    setForm({
      company: application.company,
      role: application.role,
      location: application.location,
      employmentType: application.employmentType,
      salary: application.salary,
      date: application.date,
      status: application.status,
      jobUrl: application.jobUrl,
      notes: application.notes,
    });

    setFormError("");
    setModalOpen(true);
  }

  // CREATE OR UPDATE APPLICATION

  async function saveApplication(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!form.company.trim() || !form.role.trim()) {
      setFormError("Company and job role are required.");
      return;
    }

    if (form.jobUrl && !isSafeUrl(form.jobUrl)) {
      setFormError("Enter a valid HTTP or HTTPS job URL.");
      return;
    }

    const cleanForm = {
      ...form,
      company: form.company.trim(),
      role: form.role.trim(),
      location: form.location.trim(),
      salary: form.salary.trim(),
      jobUrl: form.jobUrl.trim(),
      notes: form.notes.trim(),
    };

    if (!beginMutation()) return;
    try {
      const saved = editingId
        ? await updateCloudApplication(editingId, cleanForm)
        : await createCloudApplication(cleanForm);
      if (!active.current) return;
      setApplications((previous) => [saved, ...previous.filter((job) => job.id !== saved.id)]);
      setNotification(editingId ? "Application updated successfully." : "New application added successfully.");
      setModalOpen(false);
      setFormError("");
    } catch (error) {
      console.error("Unable to save application:", error);
      if (active.current) setFormError("Unable to save application. Check your connection and try again.");
    } finally {
      endMutation();
    }
  }

  // DELETE APPLICATION

  async function confirmDelete() {
    if (!deleteId || !beginMutation()) return;
    try {
      await deleteCloudApplication(deleteId);
      if (!active.current) return;
      setApplications((previous) => previous.filter((job) => job.id !== deleteId));
      setDeleteId(null);
      setNotification("Application deleted successfully.");
    } catch (error) {
      console.error("Unable to delete application:", error);
      if (active.current) setStorageError("Unable to delete application. Please try again.");
    } finally {
      endMutation();
    }
  }

  // QUICK STATUS UPDATE

  async function updateStatus(id: string, status: Status) {
    if (!beginMutation()) return;
    try {
      const saved = await updateCloudApplicationStatus(id, status);
      if (!active.current) return;
      setApplications((previous) => previous.map((job) => job.id === id ? saved : job));
      setNotification("Application status updated.");
    } catch (error) {
      console.error("Unable to update status:", error);
      if (active.current) setStorageError("Unable to update application status. Please try again.");
    } finally {
      endMutation();
    }
  }

  // EXPORT FILTERED APPLICATIONS

  function exportCSV() {
    const headers = [
      "Company",
      "Role",
      "Location",
      "Employment Type",
      "Salary",
      "Date Applied",
      "Status",
      "Job URL",
      "Notes",
    ];

    const rows = filteredApplications.map((job) => [
      job.company,
      job.role,
      job.location,
      job.employmentType,
      job.salary,
      job.date,
      job.status,
      job.jobUrl,
      job.notes,
    ]);

    function escapeCSV(value: string) {
      const safeValue = /^[\s]*[=+\-@\t\r]/.test(value)
        ? "'" + value
        : value;

      return `"${safeValue.replace(/"/g, '""')}"`;
    }

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\r\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "careerflow-applications.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    setNotification("Applications exported successfully.");
  }

  function resetFilters() {
    setSearch("");
    setStatusFilter("All");
    setTypeFilter("All");
    setSortBy("newest");
  }

  if (!loaded) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-slate-500">
          Loading your applications...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-7">

      {/* SUCCESS NOTIFICATION */}

      {notification && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-[100] flex max-w-[90vw] items-center gap-3 rounded-xl border border-emerald-200 bg-white px-5 py-4 text-sm font-medium text-emerald-700 shadow-xl"
        >
          <CircleCheck size={21} />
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
            Applications
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage, organize and track your career opportunities.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={exportCSV}
                  disabled={busy || loadFailed}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold hover:border-emerald-400"
          >
            <Download size={17} />
            Export CSV
          </button>

          <button
            onClick={openCreateModal}
                  disabled={busy || loadFailed}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Plus size={19} />
            Add Application
          </button>

        </div>
      </section>

      {/* STORAGE NOTICE */}

      <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700">
        Cloud workspace — applications on this page are stored in your Supabase account.
        Other workspace pages are still being migrated.
      </div>

      {storageError && (
        <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {storageError}
          <button disabled={busy} onClick={() => void refreshApplications()} className="ml-3 font-semibold underline">Retry loading</button>
        </div>
      )}

      {/* KPI CARDS */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {statistics.map((stat) => (
          <article
            key={stat.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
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

      {/* FILTER TOOLBAR */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="flex flex-wrap items-center gap-3">

          <div className="flex min-w-[220px] flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">

            <Search size={18} className="text-slate-400" />

            <input
              value={search}
              aria-label="Search applications"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search company, role, location..."
              className="w-full bg-transparent text-sm outline-none"
            />

            {search && (
              <button
                aria-label="Clear search"
                onClick={() => setSearch("")}
              >
                <X size={16} />
              </button>
            )}

          </div>

          <select
            aria-label="Filter status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
          >
            <option value="All">All statuses</option>

            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            aria-label="Employment type"
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
          >
            <option value="All">All employment types</option>

            {employmentTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort applications"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="company">Company A–Z</option>
          </select>

          <div className="flex rounded-xl border border-slate-200 p-1">

            <button
              aria-label="Table view"
              aria-pressed={view === "table"}
              onClick={() => setView("table")}
              className={`rounded-lg p-2 ${
                view === "table"
                  ? "bg-emerald-50 text-emerald-600"
                  : "text-slate-400"
              }`}
            >
              <List size={20} />
            </button>

            <button
              aria-label="Grid view"
              aria-pressed={view === "grid"}
              onClick={() => setView("grid")}
              className={`rounded-lg p-2 ${
                view === "grid"
                  ? "bg-emerald-50 text-emerald-600"
                  : "text-slate-400"
              }`}
            >
              <LayoutGrid size={20} />
            </button>

          </div>

        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

          <p className="text-xs text-slate-500">
            Showing {filteredApplications.length} of{" "}
            {applications.length} applications
          </p>

          <button
            onClick={resetFilters}
            className="flex items-center gap-2 text-xs font-semibold text-emerald-600"
          >
            <SlidersHorizontal size={14} />
            Reset filters
          </button>

        </div>
      </section>

      {/* EMPTY STATE */}

      {!loadFailed && filteredApplications.length === 0 && (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white py-20 text-center">

          <Inbox size={45} className="mx-auto text-slate-300" />

          <h2 className="mt-5 text-lg font-bold">
            No applications found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Add a new application or adjust your filters.
          </p>

          <button
            onClick={openCreateModal}
                  disabled={busy || loadFailed}
            className="mt-6 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white"
          >
            Add Application
          </button>

        </section>
      )}

      {/* TABLE VIEW */}

      {view === "table" && filteredApplications.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="overflow-x-auto">

            <table className="w-full min-w-[950px] text-left">

              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-5 py-4">Company / Role</th>
                  <th className="px-5 py-4">Location</th>
                  <th className="px-5 py-4">Type</th>
                  <th className="px-5 py-4">Salary</th>
                  <th className="px-5 py-4">Date Applied</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredApplications.map((job) => (
                  <tr
                    key={job.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >

                    <td className="px-5 py-5">

                      <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-lg font-bold text-emerald-700">
                          {job.company.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <p className="text-sm font-semibold">
                            {job.company}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {job.role}
                          </p>
                        </div>

                      </div>

                    </td>

                    <td className="px-5 py-5 text-sm text-slate-500">
                      {job.location || "—"}
                    </td>

                    <td className="px-5 py-5 text-sm text-slate-500">
                      {job.employmentType}
                    </td>

                    <td className="px-5 py-5 text-sm font-medium">
                      {job.salary || "—"}
                    </td>

                    <td className="px-5 py-5 text-xs text-slate-500">
                      {formatDate(job.date)}
                    </td>

                    <td className="px-5 py-5">

                      <select
                        aria-label={`Status for ${job.company}`}
                        value={job.status}
                        disabled={busy || loadFailed}
                        onChange={(event) =>
                          updateStatus(
                            job.id,
                            event.target.value as Status
                          )
                        }
                        className={`rounded-full border-0 px-3 py-2 text-xs font-semibold ${statusStyles[job.status]}`}
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>

                    </td>

                    <td className="px-5 py-5">

                      <div className="flex items-center gap-2">

                        <button
                          title="Edit application"
                          aria-label={`Edit ${job.company}`}
                          onClick={() => openEditModal(job)}
                  disabled={busy || loadFailed}
                          className="rounded-lg p-2 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          title="Delete application"
                          aria-label={`Delete ${job.company}`}
                          onClick={() => setDeleteId(job.id)}
                  disabled={busy || loadFailed}
                          className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={17} />
                        </button>

                        {job.jobUrl && isSafeUrl(job.jobUrl) && (
                          <a
                            href={job.jobUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${job.company} job listing`}
                            className="rounded-lg p-2 text-slate-500 hover:text-emerald-600"
                          >
                            <ExternalLink size={17} />
                          </a>
                        )}

                      </div>

                    </td>

                  </tr>
                ))}

              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* GRID VIEW */}

      {view === "grid" && (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

          {filteredApplications.map((job) => (
            <article
              key={job.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-lg"
            >

              <div className="flex items-start justify-between gap-3">

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-xl font-bold text-emerald-700">
                  {job.company.charAt(0).toUpperCase()}
                </div>

                <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[job.status]}`}>
                  {job.status}
                </span>

              </div>

              <h2 className="mt-5 text-lg font-bold">
                {job.role}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {job.company}
              </p>

              <div className="mt-5 space-y-3 text-sm text-slate-500">

                <p className="flex items-center gap-2">
                  <MapPin size={16} />
                  {job.location || "Location not specified"}
                </p>

                <p className="flex items-center gap-2">
                  <BriefcaseBusiness size={16} />
                  {job.employmentType}
                </p>

                <p className="flex items-center gap-2">
                  <CalendarDays size={16} />
                  {formatDate(job.date)}
                </p>

              </div>

              <p className="mt-5 font-semibold text-emerald-700">
                {job.salary || "Salary not specified"}
              </p>

              {job.notes && (
                <p className="mt-4 line-clamp-2 text-xs leading-6 text-slate-500">
                  {job.notes}
                </p>
              )}

              <div className="mt-6 flex gap-3 border-t border-slate-100 pt-4">

                <button
                  onClick={() => openEditModal(job)}
                  disabled={busy || loadFailed}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-sm font-medium hover:bg-emerald-50"
                >
                  <Pencil size={15} />
                  Edit
                </button>

                <button
                  aria-label={`Delete ${job.company}`}
                  onClick={() => setDeleteId(job.id)}
                  disabled={busy || loadFailed}
                  className="rounded-lg border border-red-100 px-4 text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={17} />
                </button>

              </div>

            </article>
          ))}

        </section>
      )}

      {/* ADD AND EDIT APPLICATION MODAL */}

      {modalOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => { if (!mutation.current) setModalOpen(false); }}
        >

          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-modal-title"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
          >

            <div className="flex items-center justify-between border-b border-slate-200 p-6">

              <div>
                <h2 id="application-modal-title" className="text-2xl font-bold">
                  {editingId
                    ? "Edit Application"
                    : "New Application"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Enter your job application details.
                </p>
              </div>

              <button
                aria-label="Close form"
                onClick={() => { if (!mutation.current) setModalOpen(false); }}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={23} />
              </button>

            </div>

            <form onSubmit={saveApplication} className="p-6">
              <fieldset disabled={busy} className="space-y-5">

              <div className="grid gap-5 sm:grid-cols-2">

                <label className="space-y-2">
                  <span className="text-sm font-semibold">
                    Company Name *
                  </span>

                  <input
                    required
                    autoFocus
                    value={form.company}
                    onChange={(event) =>
                      setForm({ ...form, company: event.target.value })
                    }
                    placeholder="e.g. Google"
                    className={inputClass}
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-semibold">
                    Job Role *
                  </span>

                  <input
                    required
                    value={form.role}
                    onChange={(event) =>
                      setForm({ ...form, role: event.target.value })
                    }
                    placeholder="e.g. Data Analyst"
                    className={inputClass}
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-semibold">
                    Location
                  </span>

                  <input
                    value={form.location}
                    onChange={(event) =>
                      setForm({ ...form, location: event.target.value })
                    }
                    placeholder="e.g. Chennai"
                    className={inputClass}
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-semibold">
                    Employment Type
                  </span>

                  <select
                    value={form.employmentType}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        employmentType: event.target.value,
                      })
                    }
                    className={inputClass}
                  >
                    {employmentTypes.map((type) => (
                      <option key={type}>{type}</option>
                    ))}
                  </select>
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-semibold">
                    Expected Salary
                  </span>

                  <input
                    value={form.salary}
                    onChange={(event) =>
                      setForm({ ...form, salary: event.target.value })
                    }
                    placeholder="e.g. 6 LPA"
                    className={inputClass}
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-semibold">
                    Application Date *
                  </span>

                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={(event) =>
                      setForm({ ...form, date: event.target.value })
                    }
                    className={inputClass}
                  />
                </label>

              </div>

              <label className="block space-y-2">

                <span className="text-sm font-semibold">
                  Application Status
                </span>

                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      status: event.target.value as Status,
                    })
                  }
                  className={inputClass}
                >
                  {statuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>

              </label>

              <label className="block space-y-2">

                <span className="text-sm font-semibold">
                  Job Listing URL
                </span>

                <input
                  type="url"
                  value={form.jobUrl}
                  onChange={(event) =>
                    setForm({ ...form, jobUrl: event.target.value })
                  }
                  placeholder="https://company.com/careers"
                  className={inputClass}
                />

              </label>

              <label className="block space-y-2">

                <span className="text-sm font-semibold">
                  Notes
                </span>

                <textarea
                  rows={4}
                  value={form.notes}
                  onChange={(event) =>
                    setForm({ ...form, notes: event.target.value })
                  }
                  placeholder="Interview preparation, recruiter details, follow-up notes..."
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
                  onClick={() => { if (!mutation.current) setModalOpen(false); }}
                  className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                   disabled={busy || loadFailed}
                  className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  {busy ? "Saving..." : editingId
                    ? "Save Changes"
                    : "Add Application"}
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
          className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => { if (!mutation.current) setDeleteId(null); }}
        >

          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl"
          >

            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle size={28} />
            </div>

            <h2 id="delete-title" className="mt-5 text-xl font-bold">
              Delete application?
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              This will permanently remove the application
              for{" "}
              <strong>
                {applications.find((job) => job.id === deleteId)?.company}
              </strong>
              . This action cannot be undone.
            </p>

            <div className="mt-7 flex justify-end gap-3">

              <button
                autoFocus
                onClick={() => { if (!mutation.current) setDeleteId(null); }}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold"
              >
                Cancel
              </button>

              <button
                onClick={confirmDelete}
                 disabled={busy || loadFailed}
                className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
              >
                {busy ? "Deleting..." : "Delete Application"}
              </button>

            </div>

          </section>
        </div>
      )}

      <footer className="text-xs text-slate-400">
        CareerFlow Workspace · Application Management
      </footer>

    </div>
  );
}

// APPLICATIONS PAGE WRAPPER

export default function ApplicationsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">

          <div className="flex flex-col items-center gap-4">

            <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600" />

            <p className="text-sm text-slate-500">
              Loading applications...
            </p>

          </div>

        </div>
      }
    >
      <ApplicationsContent />
    </Suspense>
  );
}
