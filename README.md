
<div align="center">

# FinPlan

**Plan your money. Build your future.**

A personal financial planning web application for turning monthly income into a structured budget, actionable savings goals, and long-term financial projections.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-FinPlan-1786B4?style=for-the-badge&logo=githubpages&logoColor=white)](https://akmaldwim24.github.io/FinPlan/)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-State%20Management-8B5E3C)

[Live Demo](https://akmaldwim24.github.io/FinPlan/) · [Report an Issue](https://github.com/akmaldwiM24/FinPlan/issues)

</div>

---

## Overview

FinPlan helps users plan their finances before spending their money. Rather than focusing on recording past transactions, it focuses on allocating income, estimating recurring expenses, setting savings targets, and exploring future financial outcomes.

Designed with simplicity and flexibility in mind, FinPlan lets users build a personalized financial plan without creating an account. Financial amounts are displayed in Indonesian Rupiah (IDR).

## Features

| Feature | Description |
| --- | --- |
| First-Time Onboarding | Set up a personal profile, monthly income, and initial savings target. |
| Overview Dashboard | View income, planned savings, living budget, estimated expenses, and remaining budget at a glance. |
| Salary Planner | Set a recommended or custom savings percentage, or enter a specific savings amount. |
| Budget Planner | Create custom expense categories with daily, weekly, or monthly frequencies and automatic cost estimates. |
| Financial Goals | Create savings goals, assign priorities, allocate monthly contributions, and record actual savings progress. |
| Financial Projection | Explore future savings under different income, expense, and growth assumptions. Compare scenarios and estimated goal timelines. |
| Personal Settings | Customize your profile, budgeting preferences, and smooth scrolling. |
| Persistent Storage | Retain financial plans and preferences locally across browser sessions. |

## How It Works

1. Open FinPlan and complete the initial onboarding.
2. Enter your monthly take-home income and choose a savings target.
3. Add recurring expenses, such as food, transportation, or subscriptions.
4. Create financial goals and allocate monthly savings toward them.
5. Explore long-term projections and adjust your plan when necessary.

### Example Financial Plan

| Category | Monthly Amount |
| --- | ---: |
| Net Income | Rp4.500.000 |
| Planned Savings (60%) | Rp2.700.000 |
| Living Budget | Rp1.800.000 |
| Estimated Expenses | Rp970.000 |
| Remaining Living Budget | Rp830.000 |

*Illustrative example only. Users can customize all financial inputs to suit their circumstances.*

## Tech Stack

| Technology | Purpose |
| --- | --- |
| React & TypeScript | Component-based interface and type-safe application logic |
| Vite | Development server and production build tooling |
| Tailwind CSS v4 | Styling and UI layout |
| Zustand | Global state management and persistence |
| React Router | Client-side navigation |
| Recharts | Financial charts and data visualization |
| GSAP & Motion | Interface animations and transitions |
| Lenis | Smooth scrolling |
| Lucide React | Interface icons |
| Plus Jakarta Sans | Application typography |
| GitHub Actions & GitHub Pages | Automated deployment and static hosting |

## Getting Started

### Prerequisites

- Git
- Node.js 22.12+
- npm

### Installation

Clone the repository:

```bash
git clone https://github.com/akmaldwiM24/FinPlan.git
```

Navigate to the project directory:

```bash
cd FinPlan
```

Install dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

### Available Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Run TypeScript compilation and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

## Data Storage & Privacy

FinPlan is currently a frontend-only application. Financial information, goals, profile settings, and onboarding status are saved using Zustand Persist and the browser's Local Storage.

- No account or backend database is required.
- Each browser profile maintains its own financial data.
- Financial plans do not automatically synchronize across devices.
- Refreshing or closing the browser normally preserves saved data.
- Clearing site data or losing access to the browser profile may result in data loss.
- Private browsing sessions do not provide permanent storage.

Local Storage is not encrypted storage or an authentication mechanism. Avoid entering sensitive financial information on shared or untrusted devices.

## Deployment

FinPlan is hosted on GitHub Pages, with a GitHub Actions workflow for building and deploying the application from the `main` branch.

Every push to the `main` branch triggers the automated deployment workflow.

**Live Application:**

https://akmaldwim24.github.io/FinPlan/

## Development Roadmap

- [x] Overview Dashboard
- [x] Salary Planner
- [x] Dynamic Expense Planner
- [x] Budget Planner
- [x] Financial Goals
- [x] Actual Savings Tracking
- [x] Financial Projection
- [x] Scenario Comparison
- [x] Goal Timeline
- [x] Personal Settings
- [x] Persistent Local Storage
- [x] First-Time Onboarding
- [x] GitHub Pages Deployment
- [ ] Dark Mode and Appearance Preferences
- [ ] Export Financial Data as JSON
- [ ] Import and Restore Financial Backups
- [ ] Reset Financial Data with Confirmation

## Feedback

Suggestions, feature requests, and bug reports are welcome.

Please use the [GitHub Issues](https://github.com/akmaldwiM24/FinPlan/issues) page to share feedback.

## Author

Developed by [akmaldwiM24](https://github.com/akmaldwiM24).

---

<div align="center">

**Your future starts with a plan.**

FinPlan is a personal planning tool. Financial projections are estimates, not guarantees of future results.

Made with React, TypeScript, and a passion for building better financial habits.

</div>
