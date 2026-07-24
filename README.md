# Internly — Internship Applicant Management

A premium, responsive administrator workspace for reviewing internship applications and moving candidates through the hiring pipeline.

## Features

- Persistent, token-based authentication with automatic 401 logout
- Protected and lazy-loaded routes
- Server state handled by TanStack Query; persisted session state isolated in Zustand
- Applicant search (500 ms debounce), status filters, sorting, pagination and mobile cards
- Optimistic status updates with rollback and success notifications
- Accessible applicant detail drawer, skeletons, error and empty states
- Responsive dashboard with summary cards and recent applications

## Architecture

`src/api` contains Axios and endpoint adapters. `src/stores` is deliberately limited to auth. `src/features/applicants` owns applicant queries and UI; `src/pages` composes route-level views; `src/components` holds reusable primitives and layout.

## Setup

```bash
npm install
copy .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL` if deploying against an alternate API. The default is the supplied InfNova API URL.

## Deployment

Build with `npm run build`; deploy the `dist` directory to any static host configured with SPA route fallback.

## Future improvements

Add server-backed dashboard metrics, CSV export, test coverage, and a dedicated API schema generated from the service’s OpenAPI contract.
