
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  pointerWithin,
  rectIntersection,
  type DragStartEvent,
  type DragEndEvent,
  type CollisionDetection,
} from "@dnd-kit/core";

import { CSS } from "@dnd-kit/utilities";

import {
  BriefcaseBusiness,
  CalendarDays,
  Trophy,
  XCircle,
  GripVertical,
  MapPin,
  Search,
  Plus,
  Inbox,
  CircleCheck,
  X,
  ArrowRight,
  Columns3,
  ExternalLink,
} from "lucide-react";

import {
  formatDate,
  statuses,
  type Application,
  type Status,
} from "@/lib/applications";

import {
  getCloudApplications,
  updateCloudApplicationStatus,
  APPLICATION_EVENT,
} from "@/lib/supabase/applications";

// PIPELINE CONFIGURATION

const stages = [
  {
    name: "Applied" as Status,
    icon: BriefcaseBusiness,
    color: "text-emerald-700",
    background: "bg-emerald-50",
    border: "border-emerald-400",
    dot: "bg-emerald-500",
    description: "Applications submitted",
  },
  {
    name: "Interview" as Status,
    icon: CalendarDays,
    color: "text-blue-700",
    background: "bg-blue-50",
    border: "border-blue-400",
    dot: "bg-blue-500",
    description: "Interview process",
  },
  {
    name: "Offer" as Status,
    icon: Trophy,
    color: "text-amber-700",
    background: "bg-amber-50",
    border: "border-amber-400",
    dot: "bg-amber-500",
    description: "Successful opportunities",
  },
  {
    name: "Rejected" as Status,
    icon: XCircle,
    color: "text-red-700",
    background: "bg-red-50",
    border: "border-red-400",
    dot: "bg-red-500",
    description: "Closed opportunities",
  },
];

// COLLISION DETECTION

const collisionDetection: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);

  if (pointerCollisions.length > 0) {
    return pointerCollisions;
  }

  return rectIntersection(args);
};

// APPLICATION CARD CONTENT

function CardContent({
  application,
  onStatusChange,
  disabled = false,
}: {
  application: Application;
  onStatusChange?: (id: string, status: Status) => void;
  disabled?: boolean;
}) {
  return (
    <div>

      <div className="flex items-center gap-3">

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-lg font-bold text-emerald-700">
          {application.company.charAt(0).toUpperCase()}
        </div>

        <div className="min-w-0">

          <h3 className="break-words text-sm font-bold text-slate-900">
            {application.company}
          </h3>

          <p className="mt-1 break-words text-xs text-slate-500">
            {application.role}
          </p>

        </div>

      </div>

      <div className="mt-5 space-y-3 text-xs text-slate-500">

        <div className="flex items-center gap-2">
          <MapPin size={14} />
          {application.location || "Location not specified"}
        </div>

        <div className="flex items-center gap-2">
          <BriefcaseBusiness size={14} />
          {application.employmentType}
        </div>

        <div className="flex items-center gap-2">
          <CalendarDays size={14} />
          {formatDate(application.date)}
        </div>

      </div>

      {application.salary && (
        <p className="mt-4 text-sm font-semibold text-emerald-700">
          {application.salary}
        </p>
      )}

      {application.notes && (
        <p className="mt-4 line-clamp-2 break-words rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-500">
          {application.notes}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">

        <span className="rounded-md bg-slate-100 px-2.5 py-1.5 text-[11px] font-medium text-slate-600">
          {application.employmentType}
        </span>

        {/^https?:\/\//i.test(application.jobUrl) && (
          <a
            href={application.jobUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${application.company} job listing`}
            className="rounded-md p-1.5 text-slate-400 hover:text-emerald-600"
          >
            <ExternalLink size={15} />
          </a>
        )}

      </div>

      {onStatusChange && (
        <div className="mt-4 border-t border-slate-100 pt-3">

          <label className="text-[11px] font-medium text-slate-400">
            Move to stage

            <select
              disabled={disabled}
              value={application.status}
              onChange={(event) =>
                onStatusChange(
                  application.id,
                  event.target.value as Status
                )
              }
              className="mt-2 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600"
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

          </label>

        </div>
      )}

    </div>
  );
}

// DRAGGABLE APPLICATION CARD

function ApplicationCard({
  application,
  onStatusChange,
  disabled = false,
}: {
  application: Application;
  onStatusChange: (id: string, status: Status) => void;
  disabled?: boolean;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: application.id,
    disabled,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.3 : 1,
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className="relative rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
    >

      <div className="mb-3 flex justify-end">

        <button
          type="button"
          disabled={disabled}
          ref={setActivatorNodeRef}
          {...listeners}
          {...attributes}
          aria-label={`Drag ${application.company} application`}
          className="touch-none cursor-grab rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 active:cursor-grabbing"
        >
          <GripVertical size={20} />
        </button>

      </div>

      <CardContent
        application={application}
        onStatusChange={onStatusChange}
        disabled={disabled}
      />

    </article>
  );
}

// DROPPABLE PIPELINE COLUMN

function PipelineColumn({
  stage,
  applications,
  onStatusChange,
  disabled = false,
}: {
  stage: (typeof stages)[number];
  applications: Application[];
  onStatusChange: (id: string, status: Status) => void;
  disabled?: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: stage.name,
  });

  return (
    <section
      ref={setNodeRef}
      className={`min-h-[550px] min-w-0 rounded-2xl border p-3 transition-colors ${
        isOver
          ? "border-emerald-400 bg-emerald-50"
          : "border-slate-200 bg-slate-100/70"
      }`}
    >

      {/* COLUMN HEADER */}

      <div
        className={`rounded-xl border-t-4 bg-white p-4 shadow-sm ${stage.border}`}
      >

        <div className="flex items-center gap-3">

          <div className={`rounded-lg p-2 ${stage.background} ${stage.color}`}>
            <stage.icon size={19} />
          </div>

          <h2 className="text-sm font-bold">
            {stage.name}
          </h2>

          <span className="ml-auto rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
            {applications.length}
          </span>

        </div>

        <p className="mt-3 text-xs text-slate-400">
          {stage.description}
        </p>

      </div>

      {/* APPLICATION CARDS */}

      <div className="mt-4 space-y-4">

        {applications.map((application) => (
          <ApplicationCard
            key={application.id}
            application={application}
            onStatusChange={onStatusChange}
        disabled={disabled}
          />
        ))}

        {applications.length === 0 && (
          <div
            className={`rounded-xl border-2 border-dashed px-4 py-12 text-center ${
              isOver
                ? "border-emerald-400"
                : "border-slate-300"
            }`}
          >
            <Inbox size={30} className="mx-auto text-slate-300" />

            <p className="mt-3 text-sm font-medium text-slate-500">
              No applications
            </p>

            <p className="mt-2 text-xs text-slate-400">
              Drop an application here.
            </p>
          </div>
        )}

      </div>

    </section>
  );
}

// MAIN PIPELINE PAGE

export default function PipelinePage() {
  const [applications, setApplications] =
    useState<Application[]>([]);

  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");

  const [activeId, setActiveId] =
    useState<string | null>(null);

  const [notification, setNotification] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const mountedRef = useRef(false);
  const requestRef = useRef(0);

  // DRAG SENSORS

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor)
  );

  // LOAD AND SYNCHRONIZE APPLICATIONS

  useEffect(() => {
    mountedRef.current = true;

    async function loadApplications() {
      const request = ++requestRef.current;
      try {
        const records = await getCloudApplications();
        if (!mountedRef.current || request !== requestRef.current) return;
        setApplications(records);
        setError("");
      } catch {
        if (!mountedRef.current || request !== requestRef.current) return;
        setError("Unable to load cloud applications. Refocus this page to retry.");
      } finally {
        if (mountedRef.current && request === requestRef.current) {
          setLoaded(true);
        }
      }
    }

    void loadApplications();
    window.addEventListener(APPLICATION_EVENT, loadApplications);
    window.addEventListener("focus", loadApplications);

    return () => {
      mountedRef.current = false;
      requestRef.current++;
      window.removeEventListener(APPLICATION_EVENT, loadApplications);
      window.removeEventListener("focus", loadApplications);
    };
  }, []);

  // AUTO-DISMISS NOTIFICATION

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [notification]);

  // FILTER APPLICATIONS

  const filteredApplications = applications.filter((job) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      job.company,
      job.role,
      job.location,
    ].some((value) =>
      value.toLowerCase().includes(query)
    );

    const matchesType =
      typeFilter === "All" ||
      job.employmentType === typeFilter;

    return matchesSearch && matchesType;
  });

  const employmentTypes = Array.from(
    new Set(applications.map((job) => job.employmentType))
  ).sort();

  const activeApplication = applications.find(
    (job) => job.id === activeId
  );

  // UPDATE APPLICATION STATUS

  async function updateApplicationStatus(
    id: string,
    newStatus: Status
  ) {
    const application = applications.find((job) => job.id === id);
    if (!application || application.status === newStatus || savingRef.current) return;

    savingRef.current = true;
    setSaving(true);
    setError("");

    try {
      const updated = await updateCloudApplicationStatus(id, newStatus);
      if (!mountedRef.current) return;
      setApplications((previous) =>
        previous.map((job) => job.id === id ? updated : job)
      );
      setNotification(`${updated.company} moved to ${updated.status}.`);
    } catch {
      if (mountedRef.current) {
        setError("Unable to save the status change. Please try again.");
      }
    } finally {
      savingRef.current = false;
      if (mountedRef.current) setSaving(false);
    }
  }

  // DRAG START

  function handleDragStart(event: DragStartEvent) {
    if (savingRef.current) return;
    setActiveId(String(event.active.id));
  }

  // DRAG END

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    if (savingRef.current) return;

    const { active, over } = event;

    if (!over) return;

    const newStatus = String(over.id) as Status;

    if (!statuses.includes(newStatus)) return;

    updateApplicationStatus(
      String(active.id),
      newStatus
    );
  }

  if (!loaded) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-slate-500">
          Loading your recruitment pipeline...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1800px] space-y-7">

      {/* NOTIFICATION */}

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
            Visual Workflow
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
            Recruitment Pipeline
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Visualize and manage every stage of your job search.
          </p>

        </div>

        <Link
          href="/dashboard/applications"
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <Plus size={18} />
          Manage Applications
        </Link>

      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {saving && (
        <p role="status" className="text-sm text-emerald-600">
          Saving status to Supabase...
        </p>
      )}

      {/* PIPELINE STATISTICS */}

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {stages.map((stage) => {
          const count = applications.filter(
            (job) => job.status === stage.name
          ).length;

          return (
            <article
              key={stage.name}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >

              <div className="flex items-center justify-between gap-2">

                <div>

                  <p className="text-sm font-medium text-slate-500">
                    {stage.name}
                  </p>

                  <p className="mt-3 text-3xl font-bold">
                    {count}
                  </p>

                </div>

                <div className={`rounded-xl p-3 ${stage.background} ${stage.color}`}>
                  <stage.icon size={24} />
                </div>

              </div>

              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100">

                <div
                  style={{
                    width: `${
                      applications.length
                        ? count / applications.length * 100
                        : 0
                    }%`,
                  }}
                  className={`h-full rounded-full transition-all ${stage.dot}`}
                />

              </div>

            </article>
          );
        })}

      </section>

      {/* TOOLBAR */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="flex flex-wrap items-center gap-3">

          <div className="flex min-w-[200px] flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">

            <Search size={18} className="text-slate-400" />

            <input
              aria-label="Search pipeline"
              placeholder="Search company, role or location..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className="w-full bg-transparent text-sm outline-none"
            />

          </div>

          <select
            aria-label="Filter employment type"
            value={typeFilter}
            onChange={(event) =>
              setTypeFilter(event.target.value)
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
          >
            <option value="All">All employment types</option>

            {employmentTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}

          </select>

          <button
            onClick={() => {
              setSearch("");
              setTypeFilter("All");
            }}
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 hover:text-emerald-600"
          >
            Reset filters
          </button>

        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

          <span className="text-xs text-slate-500">
            Showing {filteredApplications.length} of{" "}
            {applications.length} applications
          </span>

          <span className="flex items-center gap-2 text-xs font-medium text-emerald-600">
            <Columns3 size={15} />
            Kanban View
          </span>

        </div>

      </section>

      {/* DRAG AND DROP INSTRUCTIONS */}

      <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-700">

        <GripVertical size={20} className="shrink-0" />

        <p>
          Drag an application using its handle and drop it
          into another stage. You can also use the status
          dropdown on each card.
        </p>

      </div>

      {/* KANBAN BOARD */}

      <DndContext
        id="careerflow-pipeline"
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >

        <div className="overflow-x-auto pb-4">

          <div className="grid min-w-[1000px] grid-cols-4 gap-4">

            {stages.map((stage) => (
              <PipelineColumn
                key={stage.name}
                stage={stage}
                applications={filteredApplications.filter(
                  (job) => job.status === stage.name
                )}
                onStatusChange={updateApplicationStatus}
                disabled={saving}
              />
            ))}

          </div>

        </div>

        {/* FLOATING DRAG PREVIEW */}

        <DragOverlay>

          {activeApplication ? (
            <div className="w-64 rotate-2 rounded-xl border-2 border-emerald-400 bg-white p-5 shadow-2xl">

              <CardContent
                application={activeApplication}
              />

            </div>
          ) : null}

        </DragOverlay>

      </DndContext>

      {/* BOTTOM SUMMARY */}

      <section className="flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-slate-900 p-6 text-white">

        <div>

          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Your Career Journey
          </p>

          <h2 className="mt-2 text-xl font-bold">
            Every application is a step forward.
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Keep your pipeline organized and your
            application statuses up to date.
          </p>

        </div>

        <Link
          href="/dashboard"
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold hover:bg-emerald-500"
        >
          View Overview
          <ArrowRight size={17} />
        </Link>

      </section>

      <footer className="text-xs text-slate-400">
        CareerFlow Workspace · Recruitment Pipeline
      </footer>

    </div>
  );
}
