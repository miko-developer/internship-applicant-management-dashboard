# Internly: Internship Applicant Management Dashboard

A responsive admin dashboard for reviewing internship applications and moving candidates through the hiring process. I built it as a sample project to show how I structure and build a front-end application.

**[Live demo](https://intership-application-managment.netlify.app/)**

## Demo login

| Email | Password |
| --- | --- |
| `admin@infnova.tech` | `InternChallenge2026!` |

The form is already filled in, so you only need to click **Sign in**.

## How it works

1. **Sign in.** The app receives a token and uses it for every request.
2. **Overview.** See the total number of applicants and the most recent applications.
3. **Applicants.** Search, filter by status, sort and page through the list.
4. **Details.** Open an applicant to see skills, experience, education, resume and portfolio.
5. **Update status.** Move a candidate between Pending, Reviewed, Interview, Accepted and Rejected.

## Features

- Protected, lazy-loaded routes
- Automatic sign-out when the session expires
- Debounced search, status filter, sorting and pagination
- Optimistic status updates that roll back if the request fails
- Loading skeletons, empty states and error states
- Card layout for applicants on small screens

## Tech stack

React 19, TypeScript, Vite, React Router, TanStack Query, Zustand, Axios, React Hook Form, Zod, Lucide and Sonner.

## Project structure

```
src/
  api/          HTTP client and endpoints
  app/          Routes
  components/   Layout and reusable UI
  features/     Applicant table, drawer and data hooks
  pages/        Login, dashboard and applicants
  stores/       Auth and theme state
  types/        Shared TypeScript types
```

## Run it locally

```bash
git clone <your-repository-url>
cd <repository-folder>
npm install
npm run dev
```

To use a different API, copy `.env.example` to `.env` and change `VITE_API_BASE_URL`.

## Deployment

Hosted on Netlify. Build command: `npm run build`. Publish directory: `dist`.

## Planned improvements

- Dashboard counts across all applicants, not only the latest five
- Mobile navigation menu
- Dark mode toggle
- Tests
