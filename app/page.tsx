
"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  ChartNoAxesCombined,
  LayoutDashboard,
  Columns3,
  Bell,
  ShieldCheck,
  CheckCircle2,
  ChevronDown,
  Menu,
  X,
  Layers3,
  Plus,
  Search,
  TrendingUp,
  Target,
  Clock,
  Sparkles,
  Code2,
  Globe,
  Mail,
} from "lucide-react";

const features = [
  {
    icon: BriefcaseBusiness,
    title: "Smart Application Tracker",
    description:
      "Manage every job application, company, role and status from one organized workspace.",
  },
  {
    icon: Columns3,
    title: "Visual Kanban Board",
    description:
      "Visualize your hiring pipeline and move applications through every recruitment stage.",
  },
  {
    icon: CalendarDays,
    title: "Interview Management",
    description:
      "Organize interviews, preparation notes and important recruitment deadlines.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Career Analytics",
    description:
      "Discover application trends, interview conversion rates and performance insights.",
  },
  {
    icon: Bell,
    title: "Smart Reminders",
    description:
      "Keep track of important follow-ups, upcoming interviews and pending applications.",
  },
  {
    icon: ShieldCheck,
    title: "Private Workspace",
    description:
      "Manage your career information in a dedicated personal workspace.",
  },
];

const faqs = [
  {
    question: "What is CareerFlow?",
    answer:
      "CareerFlow is a career management platform designed to help job seekers organize applications, track interviews and understand their job search progress.",
  },
  {
    question: "Who is CareerFlow designed for?",
    answer:
      "CareerFlow is designed for students, graduates, professionals and anyone actively searching for new career opportunities.",
  },
  {
    question: "Can I track multiple job applications?",
    answer:
      "Application tracking is a core feature planned for CareerFlow. You will be able to organize applications across multiple companies and job roles.",
  },
  {
    question: "Is CareerFlow available on mobile?",
    answer:
      "CareerFlow is designed with a responsive interface that adapts to desktop, tablet and mobile screen sizes.",
  },
];

const applications = [
  {
    company: "Google",
    initials: "G",
    role: "Data Analyst",
    status: "Interview",
    color: "bg-blue-100 text-blue-700",
  },
  {
    company: "Microsoft",
    initials: "M",
    role: "Software Engineer",
    status: "Applied",
    color: "bg-amber-100 text-amber-700",
  },
  {
    company: "Amazon",
    initials: "A",
    role: "Business Analyst",
    status: "Offer",
    color: "bg-emerald-100 text-emerald-700",
  },
];

export default function Home() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  return (
    <main className="min-h-screen scroll-smooth bg-[#F8FAFC] text-slate-900 selection:bg-emerald-200">

      {/* NAVIGATION */}

      <nav className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          <a href="/" className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-600 p-2.5 text-white">
              <Layers3 size={24} />
            </div>

            <span className="text-2xl font-bold tracking-tight">
              Career<span className="text-emerald-600">Flow</span>
            </span>
          </a>

          <div className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="hover:text-emerald-600">
              Features
            </a>

            <a href="#workflow" className="hover:text-emerald-600">
              How it works
            </a>

            <a href="#faq" className="hover:text-emerald-600">
              FAQ
            </a>
          </div>

          <div className="hidden items-center gap-4 md:flex">
            <a href="#preview" className="text-sm font-semibold">
              View Demo
            </a>
            <a href="/login" className="text-sm font-semibold hover:text-emerald-600">
              Sign In
            </a>

            <a
              href="/register"
              className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Get Started
              <ArrowRight size={16} />
            </a>
          </div>

          <button
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={mobileMenu}
            onClick={() => setMobileMenu(!mobileMenu)}
            className="md:hidden"
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>

        {mobileMenu && (
          <div className="space-y-4 border-t bg-white px-6 py-5 md:hidden">
            {[
              ["Features", "#features"],
              ["How it works", "#workflow"],
              ["FAQ", "#faq"],
              ["View Demo", "#preview"],
              ["Sign In", "/login"],
              ["Open Dashboard", "/dashboard"],
              ["Get Started", "/register"],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                onClick={() => setMobileMenu(false)}
                className="block text-sm font-medium"
              >
                {label}
              </a>
            ))}
          </div>
        )}
      </nav>

      {/* HERO SECTION */}

      <section className="relative overflow-hidden px-6 pb-16 pt-24 md:pt-28">

        <div className="pointer-events-none absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full bg-emerald-200/40 blur-[120px]" />

        <div className="relative mx-auto max-w-5xl text-center">

          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
            <Sparkles size={16} />
            A smarter way to manage your career
          </div>

          <h1 className="mt-8 text-5xl font-extrabold leading-[1.1] tracking-tight md:text-7xl lg:text-8xl">
            Your next opportunity
            <span className="block bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
              starts here.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-slate-500 md:text-xl">
            Stop managing your job search across spreadsheets,
            emails and scattered notes. Organize everything in
            one intelligent career workspace.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">

            <a
              href="/register"
              className="flex items-center gap-3 rounded-xl bg-emerald-600 px-7 py-4 font-semibold text-white shadow-lg shadow-emerald-200 transition hover:-translate-y-1 hover:bg-emerald-700"
            >
              Start Your Journey
              <ArrowRight size={20} />
            </a>

            <a
              href="/dashboard"
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-4 font-semibold transition hover:border-emerald-400"
            >
              <LayoutDashboard size={19} />
              Open Dashboard
            </a>

          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-5 text-sm text-slate-500">
            {["Organized workflow", "Career insights", "Responsive design"].map(
              (item) => (
                <span key={item} className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-600" />
                  {item}
                </span>
              )
            )}
          </div>
        </div>
      </section>

      {/* DASHBOARD PREVIEW */}

      <section id="preview" className="scroll-mt-24 px-6 pb-24">

        <div className="mx-auto max-w-6xl rounded-3xl border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-200/80">

          <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4">
            <span className="h-3 w-3 rounded-full bg-red-400" />
            <span className="h-3 w-3 rounded-full bg-amber-400" />
            <span className="h-3 w-3 rounded-full bg-emerald-400" />

            <span className="ml-3 text-xs text-slate-400">
              CareerFlow — Demo Workspace
            </span>
          </div>

          <div className="flex min-h-[480px]">

            {/* SIDEBAR */}

            <aside className="hidden w-52 shrink-0 border-r border-slate-200 p-5 lg:block">

              <div className="mb-8 flex items-center gap-2 font-bold">
                <Layers3 className="text-emerald-600" />
                CareerFlow
              </div>

              {[
                { icon: LayoutDashboard, label: "Overview" },
                { icon: BriefcaseBusiness, label: "Applications" },
                { icon: Columns3, label: "Pipeline" },
                { icon: CalendarDays, label: "Interviews" },
                { icon: ChartNoAxesCombined, label: "Analytics" },
                { icon: Bell, label: "Notifications" },
              ].map((item, index) => (
                <div
                  key={item.label}
                  className={`mb-2 flex items-center gap-3 rounded-lg px-3 py-3 text-sm ${
                    index === 0
                      ? "bg-emerald-50 font-semibold text-emerald-700"
                      : "text-slate-500"
                  }`}
                >
                  <item.icon size={17} />
                  {item.label}
                </div>
              ))}
            </aside>

            {/* DASHBOARD CONTENT */}

            <div className="min-w-0 flex-1 bg-slate-50 p-5 md:p-8">

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-emerald-600">
                    CAREER OVERVIEW · SAMPLE DATA
                  </p>

                  <h2 className="mt-2 text-2xl font-bold">
                    Welcome back!
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Here is your job search performance.
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-xs font-medium text-white">
                  <Plus size={16} />
                  New Application
                </div>
              </div>

              {/* STATISTIC CARDS */}

              <div className="mt-7 grid grid-cols-2 gap-3 xl:grid-cols-4">

                {[
                  { title: "Applications", value: "48", icon: BriefcaseBusiness },
                  { title: "Interviews", value: "12", icon: CalendarDays },
                  { title: "Offers", value: "03", icon: Target },
                  { title: "Response Rate", value: "31%", icon: TrendingUp },
                ].map((stat) => (
                  <div
                    key={stat.title}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <stat.icon size={19} className="text-emerald-600" />

                    <p className="mt-3 text-xs text-slate-500">
                      {stat.title}
                    </p>

                    <p className="mt-1 text-2xl font-bold">
                      {stat.value}
                    </p>
                  </div>
                ))}

              </div>

              {/* ACTIVITY CHART */}

              <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5">

                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">
                    Weekly Application Activity
                  </h3>

                  <span className="text-xs text-slate-400">
                    This week
                  </span>
                </div>

                <div className="mt-6 flex h-32 items-end justify-around gap-3">

                  {[40, 70, 55, 95, 65, 45, 80].map((height, index) => (
                    <div
                      key={index}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                    >
                      <div
                        style={{ height: `${height}%` }}
                        className="w-full max-w-10 rounded-t-md bg-gradient-to-t from-emerald-600 to-emerald-300"
                      />

                      <span className="text-[10px] text-slate-400">
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}
                      </span>
                    </div>
                  ))}

                </div>
              </div>

              {/* RECENT APPLICATIONS */}

              <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5">

                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-bold">
                    Recent Applications
                  </h3>

                  <Search size={17} className="text-slate-400" />
                </div>

                {applications.map((job) => (
                  <div
                    key={job.company}
                    className="flex items-center justify-between gap-3 border-t border-slate-100 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 font-bold">
                        {job.initials}
                      </div>

                      <div>
                        <p className="text-sm font-semibold">
                          {job.company}
                        </p>

                        <p className="text-xs text-slate-500">
                          {job.role}
                        </p>
                      </div>
                    </div>

                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${job.color}`}>
                      {job.status}
                    </span>
                  </div>
                ))}

              </div>
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-sm text-slate-400">
          Interactive workspace concept — illustrative sample data.
        </p>

      </section>

      {/* FEATURES */}

      <section id="features" className="scroll-mt-20 border-y border-slate-200 bg-white px-6 py-24">

        <div className="mx-auto max-w-7xl">

          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-emerald-600">
              Powerful features
            </p>

            <h2 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">
              Everything you need.
              <br />
              Nothing you don&apos;t.
            </h2>

            <p className="mt-5 leading-7 text-slate-500">
              A complete toolkit designed to make your job search
              more productive, organized and measurable.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">

            {features.map((feature) => (
              <article
                key={feature.title}
                className="group rounded-2xl border border-slate-200 p-8 transition duration-300 hover:-translate-y-2 hover:border-emerald-300 hover:shadow-xl"
              >

                <div className="flex items-start justify-between">
                  <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white">
                    <feature.icon size={25} />
                  </div>

                  <ArrowUpRight
                    size={20}
                    className="text-slate-300 group-hover:text-emerald-600"
                  />
                </div>

                <h3 className="mt-6 text-xl font-bold">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {feature.description}
                </p>

              </article>
            ))}

          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}

      <section id="workflow" className="scroll-mt-20 px-6 py-24">

        <div className="mx-auto max-w-6xl text-center">

          <p className="text-sm font-bold uppercase tracking-widest text-emerald-600">
            Simple workflow
          </p>

          <h2 className="mt-4 text-4xl font-bold md:text-5xl">
            Three steps to a better job search.
          </h2>

          <div className="mt-14 grid gap-8 md:grid-cols-3">

            {[
              {
                number: "01",
                icon: Plus,
                title: "Add your applications",
                description:
                  "Record companies, job roles, application dates and recruitment details.",
              },
              {
                number: "02",
                icon: Clock,
                title: "Track your progress",
                description:
                  "Manage interview stages, follow-ups and important deadlines.",
              },
              {
                number: "03",
                icon: TrendingUp,
                title: "Improve your strategy",
                description:
                  "Use career analytics to understand and improve your job search.",
              },
            ].map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-slate-200 bg-white p-8 text-left"
              >
                <div className="flex items-center justify-between">
                  <step.icon className="text-emerald-600" size={30} />

                  <span className="text-5xl font-bold text-slate-100">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-7 text-xl font-bold">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {step.description}
                </p>
              </div>
            ))}

          </div>
        </div>
      </section>

      {/* FAQ SECTION */}

      <section id="faq" className="scroll-mt-20 border-y border-slate-200 bg-white px-6 py-24">

        <div className="mx-auto max-w-3xl">

          <div className="mb-12 text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-emerald-600">
              FAQ
            </p>

            <h2 className="mt-4 text-4xl font-bold">
              Frequently asked questions
            </h2>
          </div>

          {faqs.map((faq, index) => (
            <div
              key={faq.question}
              className="mb-4 overflow-hidden rounded-xl border border-slate-200"
            >
              <button
                type="button"
                aria-expanded={activeFaq === index}
                onClick={() =>
                  setActiveFaq(activeFaq === index ? null : index)
                }
                className="flex w-full items-center justify-between gap-4 p-5 text-left font-semibold"
              >
                {faq.question}

                <ChevronDown
                  size={20}
                  className={`shrink-0 transition-transform ${
                    activeFaq === index ? "rotate-180" : ""
                  }`}
                />
              </button>

              {activeFaq === index && (
                <p className="px-5 pb-5 text-sm leading-7 text-slate-500">
                  {faq.answer}
                </p>
              )}
            </div>
          ))}

        </div>
      </section>

      {/* CALL TO ACTION */}

      <section id="get-started" className="scroll-mt-20 px-6 py-20">

        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-slate-950 px-8 py-20 text-center text-white">

          <div className="pointer-events-none absolute right-0 top-0 h-64 w-64 rounded-full bg-emerald-500/20 blur-[100px]" />

          <div className="relative">

            <Sparkles className="mx-auto text-emerald-400" size={32} />

            <h2 className="mx-auto mt-6 max-w-3xl text-4xl font-bold md:text-6xl">
              Build your future.
              <span className="block text-emerald-400">
                One opportunity at a time.
              </span>
            </h2>

            <p className="mx-auto mt-6 max-w-xl leading-7 text-slate-400">
              Bring clarity, confidence and organization to your
              career journey with CareerFlow.
            </p>

            <a
              href="/dashboard"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-emerald-500 px-7 py-4 font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Explore the Workspace
              <ArrowRight size={20} />
            </a>

          </div>
        </div>
      </section>

      {/* FOOTER */}

      <footer className="border-t border-slate-200 bg-white px-6 pb-8 pt-12">

        <div className="mx-auto max-w-7xl">

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">

            <div>
              <div className="flex items-center gap-2 text-2xl font-bold">
                <Layers3 className="text-emerald-600" />
                CareerFlow
              </div>

              <p className="mt-4 text-sm leading-7 text-slate-500">
                Your career journey deserves a smarter workspace.
              </p>
            </div>

            <div>
              <h3 className="font-bold">Product</h3>

              <div className="mt-4 space-y-3 text-sm text-slate-500">
                <a href="#features" className="block hover:text-emerald-600">
                  Features
                </a>
                <a href="/dashboard" className="block hover:text-emerald-600">
                  Dashboard
                </a>
                <a href="#workflow" className="block hover:text-emerald-600">
                  How it works
                </a>
              </div>
            </div>

            <div>
              <h3 className="font-bold">Resources</h3>

              <div className="mt-4 space-y-3 text-sm text-slate-500">
                <a href="#faq" className="block hover:text-emerald-600">
                  FAQ
                </a>
                <a href="/register" className="block hover:text-emerald-600">
                  Getting started
                </a>
              </div>
            </div>

            <div>
              <h3 className="font-bold">Connect</h3>

              <div className="mt-4 flex gap-4 text-slate-400">
                <Code2 size={21} />
                <Globe size={21} />
                <Mail size={21} />
              </div>

              <p className="mt-4 text-xs text-slate-400">
                Portfolio development project
              </p>
            </div>

          </div>

          <div className="mt-12 flex flex-wrap justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-400">
            <p>© 2026 CareerFlow. All rights reserved.</p>
            <p>Designed for your next opportunity.</p>
          </div>

        </div>
      </footer>

    </main>
  );
}
