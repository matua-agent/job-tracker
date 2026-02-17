# JobTracker 📋

A mobile-first job application pipeline with Kanban board, analytics dashboard, and follow-up reminders.

**Live:** [job-tracker-ten-theta.vercel.app](https://job-tracker-ten-theta.vercel.app)

## Features

- **Kanban Board** — Drag applications through your pipeline (Bookmarked → Applied → Phone Screen → Technical → Final → Offer)
- **Dashboard** — Pipeline funnel, stats cards, follow-up alerts, recent activity feed
- **Analytics** — Weekly/monthly application trends, response rates, top tags
- **Application Details** — Timeline events, contacts, notes, priority levels
- **Data Portability** — JSON import/export, pre-loaded seed data with researched job leads
- **Mobile-First** — Bottom navigation, responsive design, dark theme

## Tech Stack

- Next.js 16 + TypeScript
- Tailwind CSS 4
- Recharts for data visualization
- localStorage for client-side persistence (zero backend, zero data leaves your browser)

## Privacy

All data is stored locally in your browser. Nothing is sent to any server. Export your data anytime as JSON.

## Getting Started

```bash
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000).
