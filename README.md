# CIVORA — Smart Citizen Grievance System (Frontend)

CIVORA is a React + Vite application for a Smart Citizen Grievance System built around the motto **"Your Voice. Our Responsibility."** It connects authentication and all complaint workflows across the **Citizen**, **Admin**, and **Department Officer** portals to the Spring Boot backend API (`civora-backend` at `http://localhost:8080`) via `src/utils/api.js`.

> **Backend Prerequisite:** Authentication, complaint submission, triage, assignment, status updates, and analytics require the `civora-backend` Spring Boot service to be running at `http://localhost:8080`.

---

## Features

- **Landing Page (`/`)**: Hero showcase with sample grievance card, illustrative statistics strip, How It Works workflow, Grievance Categories, Platform Features, and responsive navigation/footer.
- **Authentication & Registration (`/login`, `/register`)**:
  - Role-based login (`Citizen`, `Admin`, `Officer`) connected to `POST /api/auth/login` with loading/error states, password show/hide toggle, and `AuthContext` / `localStorage` session persistence.
  - Citizen registration connected to `POST /api/auth/register` with client-side and backend validation feedback, redirecting to `/login` on success.
  - Route protection by role (`ProtectedRoute`) and logout returning to `/`.
- **Citizen Portal (`/citizen/*`)**:
  - **Dashboard**: Summary cards (Total, Awaiting Action, In Progress, Resolved) and recent complaints table loaded from `GET /api/complaints?userId=...`.
  - **Submit Complaint**: Description-first intake form (`POST /api/complaints`) with browser-based **Voice Input** (Web Speech API supporting Tamil `ta-IN` by default and English `en-IN`, appending dictated text to the description; Chrome or Edge recommended, internet connection required) and optional **Auto-fill with AI** (`POST /api/ai/classify` via `classifyComplaint` in `src/utils/api.js`) supporting both Tamil and English descriptions. When enabled (10+ characters), AI suggests Title, Category (across the 6 categories: `Road Damage`, `Streetlight Failure`, `Water Leakage`, `Garbage Problem`, `Drainage Issue`, `Other`), and a suggested department note while keeping every field editable and falling back gracefully to manual entry if voice input or AI is unavailable. Also supports optional image upload (up to 5 MB) with live preview.
  - **My Complaints**: Searchable and filterable (category & status) complaints table with loading, empty, and error states.
  - **Complaint Details**: Metadata, remarks, uploaded evidence preview, and a 5-stage visual timeline (`Submitted → Verified → Assigned → In Progress → Resolved`) reflecting Admin and Officer updates (`GET /api/complaints/{id}`).
  - **Profile**: Account summary and backend-loaded complaint activity counts.
- **Admin Portal (`/admin/*`)**:
  - **Dashboard & All Complaints**: Live stat cards (`Total`, `New`, `Pending`, `Resolved`), search, category/status/department filters (`GET /api/complaints`), inline verification (`PUT /api/complaints/{id}/verify`), and loading/empty/error states.
  - **Verify & Assign Departments**: Verify `Submitted` complaints (`PUT /api/complaints/{id}/verify`) and assign `Verified` complaints (`PUT /api/complaints/{id}/assign`) to `Roads`, `Electricity`, `Water Supply`, `Sanitation`, or `Drainage`.
  - **Analytics**: Pure-CSS horizontal bar charts showing live backend complaint counts by category and by status.
- **Department Officer Portal (`/officer/*`)**:
  - **Dashboard & Assigned Complaints**: Live stat cards (`Assigned`, `Pending`, `In Progress`, `Resolved`) and filterable assigned ticket list loaded from `GET /api/complaints`.
  - **Update Status**: Loads `Assigned` and `In Progress` complaints from the backend and calls `PUT /api/complaints/{id}/status` to move tickets to `In Progress` or `Resolved` (remarks required when marking `Resolved`), updating the shared timeline.

---

## Tech Stack

- React 19 + Vite
- `react-router-dom`
- `lucide-react`
- Custom CSS design system (`tokens.css`, `global.css`, `layout.css`, `landing.css`, `auth.css`, `dashboard.css`)

---

## Folder Structure

```text
civora/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── components/
    │   ├── AnalyticsBarCharts.jsx
    │   ├── BrandLogo.jsx
    │   ├── ComplaintsFilterTable.jsx
    │   ├── Footer.jsx
    │   ├── FormField.jsx
    │   ├── Navbar.jsx
    │   ├── ProtectedRoute.jsx
    │   ├── SectionHeader.jsx
    │   └── StatusBadge.jsx
    ├── constants/
    │   └── complaints.js
    ├── context/
    │   └── AuthContext.jsx
    ├── data/
    │   └── landingData.js
    ├── layouts/
    │   ├── AuthLayout.jsx
    │   ├── DashboardLayout.jsx
    │   └── MainLayout.jsx
    ├── pages/
    │   ├── AdminAnalyticsPage.jsx
    │   ├── AdminAssignPage.jsx
    │   ├── AdminComplaintsPage.jsx
    │   ├── AdminDashboardPage.jsx
    │   ├── CitizenDashboardPage.jsx
    │   ├── ComplaintDetailsPage.jsx
    │   ├── LandingPage.jsx
    │   ├── LoginPage.jsx
    │   ├── MyComplaintsPage.jsx
    │   ├── NotFoundPage.jsx
    │   ├── OfficerComplaintsPage.jsx
    │   ├── OfficerDashboardPage.jsx
    │   ├── OfficerUpdateStatusPage.jsx
    │   ├── ProfilePage.jsx
    │   ├── RegisterPage.jsx
    │   └── SubmitComplaintPage.jsx
    ├── styles/
    │   ├── auth.css
    │   ├── dashboard.css
    │   ├── global.css
    │   ├── landing.css
    │   ├── layout.css
    │   └── tokens.css
    └── utils/
        ├── api.js
        ├── demoAuth.js
        └── validation.js
```

---

## Run Commands

Start the `civora-backend` Spring Boot server first (`http://localhost:8080`), then run the frontend:

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build production bundle
npm run build

# Preview production bundle locally
npm run preview
```

---

## Deployment

`vercel.json` is included with a catch-all rewrite to `/index.html` so React Router routes work on direct load and browser refresh. Copy `.env.example` for local overrides, and configure the environment variable below in your hosting provider (e.g., Vercel):

| Variable | Description | Default |
| :--- | :--- | :--- |
| `VITE_API_URL` | Base URL of the deployed `civora-backend` API (no trailing slash). | `http://localhost:8080` |

---

## Login & Seeded Demo Credentials

**The Spring Boot backend (`civora-backend`) must be running at `http://localhost:8080`** for login, registration, and complaint operations to work.

Admin and Officer demo accounts are seeded automatically on backend startup (`DataSeeder`). Citizens register a new account at `/register` (assigned the `Citizen` role):

| Role | Email | Password | Account Source | Lands On |
| :--- | :--- | :--- | :--- | :--- |
| **Citizen** | *(register at `/register`)* | *(chosen at registration)* | Registered via `POST /api/auth/register` | `/citizen/dashboard` |
| **Admin** | `admin@civora.demo` | `Password123` | Backend seeded user | `/admin/dashboard` |
| **Officer** | `officer@civora.demo` | `Password123` | Backend seeded user | `/officer/dashboard` |

### Testing the End-to-End Cross-Role Flow

1. Sign in as **Citizen** and submit a new complaint under **Submit Complaint**.
2. **Logout** and sign in as **Admin**, open **Assign Departments** (or the complaint's **View Details** page), verify the complaint, and assign a department.
3. **Logout** and sign in as **Officer**, open **Update Status** (or **View Details**), mark the complaint `In Progress` and then `Resolved` (with remarks), and save.
4. Sign back in as **Citizen** and open **My Complaints → View Details** to see every Admin and Officer update reflected in the timeline.

---

## Notes & Scope

- **Backend Required**: `civora-backend` must be running at `http://localhost:8080` for authentication and all Citizen, Admin, and Officer complaint endpoints.
- **Session Storage**: User session metadata (`id`, `fullName`, `email`, `role`) is stored in `localStorage` (`civora_auth_session_v1`) without storing passwords (JWT and endpoint authorization are scoped for a later stage).
- **Image Uploads**: Optional complaint evidence images (JPG, JPEG, PNG, WEBP, GIF up to 5 MB) are uploaded to the backend via `multipart/form-data`.
- **Voice Input (Web Speech API)**: The Submit Complaint page includes Tamil (`ta-IN`, default) and English (`en-IN`) speech-to-text dictation via `window.SpeechRecognition` / `webkitSpeechRecognition`. **Google Chrome or Microsoft Edge is recommended**, and an **active internet connection** is needed for browser speech recognition. If unsupported, blocked, or errored, the mic button is disabled and manual typing + AI auto-fill continue working normally.
- **Optional AI Classification**: Complaint auto-fill calls `POST /api/ai/classify` and never blocks submission—if the AI endpoint returns an error (such as `503`), the form displays a fallback message and continues working manually.
- **No Real Civic Integration**: Not connected to external municipal systems, maps, or notification gateways.
https://github.com/dharudharanib-balu/civora-backend
