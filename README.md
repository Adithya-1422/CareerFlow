# CareerFlow — Career Management Platform

CareerFlow is a full-stack career management platform designed to simplify job searching, application tracking, interview scheduling and career performance analysis through a centralized cloud-connected workspace.

## Live Demo

https://career-flow-chi-five.vercel.app

## Key Features

- **Interactive Dashboard** — Monitor applications, interviews, offers and career goals.
- **Application Management** — Create, edit, track and delete job applications.
- **Kanban Pipeline** — Manage application stages using drag-and-drop functionality.
- **Interview Scheduler** — Organize interview schedules, preparation notes and meeting details.
- **Career Analytics** — Visualize application trends, conversion rates and career performance.
- **Global Search** — Search applications, interviews and workspace pages.
- **Notifications** — Interview reminders, application follow-ups and career milestone alerts.
- **Authentication** — Registration, login, email verification and password recovery.
- **Cloud Database** — Persistent storage powered by Supabase.
- **Personalization** — Dark mode, light mode, compact mode and customizable preferences.
- **Data Management** — JSON backup, restoration, legacy data migration and workspace reset.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React |
| Programming Language | TypeScript |
| Styling | Tailwind CSS |
| Data Visualization | Recharts |
| Drag and Drop | dnd-kit |
| Icons | Lucide React |
| Backend | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Database Access Control | Row Level Security |
| Hosting | Vercel |
| Version Control | Git and GitHub |

## System Architecture

```text
User Browser
     |
     v
Next.js Application
     |
     +-- Dashboard
     +-- Applications
     +-- Kanban Pipeline
     +-- Interviews
     +-- Analytics
     +-- Notifications
     +-- Settings
     |
     v
Supabase Services
     |
     +-- Authentication
     +-- PostgreSQL Database
     +-- Row Level Security
     +-- Workspace Functions
```

## Database Design

The application uses five primary database tables:

- `profiles` — User profile information.
- `applications` — Job application records.
- `interviews` — Interview schedules and preparation details.
- `settings` — User preferences and career goals.
- `notification_reads` — Notification read history.

## Local Installation

Clone the repository:

```bash
git clone https://github.com/Adithya-1422/CareerFlow.git
cd CareerFlow
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

Configure a Supabase project with the required database tables, authentication settings, RLS policies and workspace functions.

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Production Build

```bash
npm run build
npm run start
```

## Security and Privacy

- Authentication-based dashboard access.
- Account-scoped database queries.
- Row Level Security policies.
- Environment variable configuration.
- Account-specific browser search history.
- Confirmation prompts for destructive workspace operations.

## Project Status

- Full-stack implementation completed.
- Production build passed.
- Deployed using Vercel.
- Comprehensive security and data recovery testing pending.

## Future Enhancements

- AI-powered resume analysis.
- Job recommendation engine.
- Automated email reminders.
- Resume-to-job-description matching.
- Advanced career forecasting.
- External calendar integration.

## Developer

**Adithya Nandan**

GitHub: https://github.com/Adithya-1422

Built as an independent full-stack web development portfolio project.
