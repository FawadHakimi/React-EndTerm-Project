# Kazakhstan Applications Hub

One application, many Kazakhstan universities.

A website for **international students** who want to study in Kazakhstan. Instead of filling in a different form on every university website, a student:

1. browses **130 universities** (search, 8 filters, sorting, pages) and their programs,
2. writes **one application** (personal details, education, IELTS/TOEFL score, motivation),
3. **sends it to many universities at once** (optionally choosing a program at each),
4. follows every **status** (`Submitted → Under review → Accepted / Rejected`) on a dashboard.

Sending is simulated (we do not contact real universities), but every step changes real data in our own database, and statuses move forward by themselves over time.

KBTU · JS Framework (React) · End-term project · Author: Fawad

| | URL |
|---|---|
| Frontend (Vercel) | https://kz-applications-hub.vercel.app |
| Backend API (Render) | https://react-endterm-project-api.onrender.com/api/ |

> The free Render server sleeps when unused. The first request after a while can take ~30-60 s.

---

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Run it locally](#run-it-locally)
- [Environment variables](#environment-variables)
- [Data models](#data-models)
- [API documentation](#api-documentation)
- [Frontend architecture](#frontend-architecture)
- [Offline support (PWA)](#offline-support-pwa)
- [Deployment](#deployment)
- [Notes and limitations](#notes-and-limitations)

---

## Features

**Universities**
- List of 130 universities with search (name, city), 8 filters (city, type, language, degree level, min/max tuition, dormitory, scholarships), sorting (most popular, name, tuition, students, founding year) and pagination with a page size of 12, 24 or 48, all done by the API.
- Every value is kept in the URL (`/universities?city=Almaty&type=private&page=2`): refresh, the back button and shared links keep the same list.
- The search waits 400 ms after typing stops (debounce). Old requests are cancelled with `AbortController`, and a request is only sent when a value really changes.
- Details page with 8 key facts, description, website link (when there is one) and the list of programs. Invalid or unknown ids show "University not found".
- **Cost calculator** on the details page: pick a program, where you will live (dormitory, rented room, with family) and a currency (USD, KZT, EUR). It shows tuition, housing and daily costs per year and for the whole program. Figures are estimates (`utils/costs.js`).
- **Compare** up to 3 universities side by side. A compare button sits on every card and details page, and a bar at the bottom shows what is picked. `/compare?ids=33,1,34` shows tuition, estimated yearly cost, students, rank, languages, dormitory, scholarships and program counts, with the best value of each row highlighted. The link can be shared, and unknown ids are skipped with a message.

**Accounts**
- Signup and login with JWT. Passwords need 8+ characters, a number and a special character (checked in React **and** Django).
- **Continue with Google** (Firebase Authentication). The first Google sign-in creates the account; an existing account with the same email simply signs in. Django checks the Firebase ID token itself (Google's public keys, project id, issuer, expiry, verified email) and returns the same JWT session as a normal login. See [Google sign-in setup](#google-sign-in-setup-firebase).
- The session survives a page refresh. The access token is refreshed automatically, and several failed requests share one refresh call.
- Protected pages (Dashboard, Applications, Profile) send guests to Login and back afterwards.
- Every private query is filtered by `request.user`, so users never see each other's data.

**Favorites**
- Heart button on every card and on the details page. The screen updates instantly (optimistic) and rolls back with a message if saving fails.
- Guests' favorites are saved on the device and **merged into the account on login or signup**.

**My application (full CRUD + Send)**
- **One application per user**, sent to as many universities as needed. Create, edit and delete it, with validation that matches the backend and server errors shown under each field.
- The form collects personal details (name, nationality, birth date, passport, phone), education (level, school, graduation year, GPA and its scale), a language test score, motivation and optional extracurricular activities.
- **Send** one application to many universities: search, add from favorites, optional program per university. Universities it was already sent to are blocked, and a summary appears ("Sent to 3 universities", skipped ones).
- "Apply" on a university page pre-selects that university.
- Statuses refresh by themselves every 15 s while any are still pending.

**Dashboard and Profile**
- 4 calculated statistics: universities applied to, waiting for a decision, acceptance rate (accepted / decided), favorites.
- 2 interactive breakdowns, by status and by city. Clicking a row opens the API-filtered list of those submissions, and the selection is kept in the URL.
- The Profile page shows account information and recent activity.

**Appearance**
- Light, dark or system theme: a toggle in the navbar and a Light / Dark / System choice on the Profile page. The choice is saved on the device, and a small script in `index.html` applies it before React starts, so there is no white flash.

**PWA**
- Installable (manifest, icons, standalone), works offline for pages and universities already visited, dedicated offline page, online/offline indicator in the navbar.

---

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React 19, Vite 8, React Router 7, Context API, plain CSS (design tokens) |
| Icons | [Iconsax](https://iconsax.io) (MIT, via `iconsax-react`) as inline SVG: Linear by default, Bold for active states, Bulk (two-tone) for large icons. `npm run icons` rebuilds `src/components/ui/iconPaths.js` from `scripts/build-icons.mjs`, keeping only the icons and styles the app uses |
| PWA | vite-plugin-pwa (injectManifest) + Workbox |
| Backend | Django 6, Django REST Framework, simplejwt, django-filter, django-cors-headers |
| Database | PostgreSQL online (via `DATABASE_URL`), SQLite locally |
| Hosting | Vercel (frontend), Render (backend), both HTTPS |

---

## Project structure

```
kz-hub/
├── backend/                  Django project
│   ├── config/               settings, root urls
│   └── api/
│       ├── models.py         University, Program, Application, Submission, Favorite
│       ├── serializers.py    validation (passwords, scores, ages...)
│       ├── views.py          API endpoints
│       ├── filters.py        university and submission filters
│       ├── services.py       "send" logic and simulated status changes
│       ├── pagination.py     page / page_size
│       └── management/commands/seed_data.py
└── frontend/                 React app
    ├── public/               icons, offline.html
    └── src/
        ├── pages/            one file per page
        ├── components/       layout/, ui/, universities/, applications/, dashboard/
        ├── hooks/            custom hooks (logic lives here)
        ├── services/         API calls, cache, localStorage
        ├── context/          AuthProvider, FavoritesProvider
        ├── utils/            validators, formatters
        ├── styles/           tokens, base, components, layout
        └── sw.js             service worker
```

---

## Run it locally

You need **Python 3.12+** and **Node.js 20.19+ or 22.12+** (required by Vite 8).

### 1. Backend (http://127.0.0.1:8000)

```bash
cd backend
python -m venv venv
venv\Scripts\activate            # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data       # 130 universities + programs (use --reset to start again)
python manage.py runserver
```

Without `DATABASE_URL`, the backend uses a local `db.sqlite3` file.
Optional: `python manage.py createsuperuser` to use the Django admin at `/admin/`.
Tests: `python manage.py test api` (Google sign-in endpoint and token checks).

### 2. Frontend (http://localhost:5173)

```bash
cd frontend
npm install
```

Point the frontend at your local backend. Create `frontend/.env.localapi.local`:

```
VITE_API_URL=http://127.0.0.1:8000/api
```

(`frontend/.env.local` can keep the deployed API URL; `npm run dev` uses that one.)

Then:

```bash
npm run dev:local    # development server using the LOCAL backend (127.0.0.1:8000)
npm run dev          # development server using the API in .env.local (e.g. the deployed one)
npm run build        # production build (also builds the service worker)
npm run preview      # serve the build: needed to test the PWA / offline mode
npm run lint         # oxlint
```

The service worker only runs in the built app (`build` + `preview`, or the deployed site), not in `npm run dev`.

---

## Environment variables

### Backend (`backend/.env` locally, Render dashboard online)

| Name | Required | Example / default | Purpose |
|---|---|---|---|
| `SECRET_KEY` | online: yes | `dev-secret-key-change-me` (dev only) | Django secret key |
| `DEBUG` | online: yes | `True` locally, `False` online | Debug mode |
| `DATABASE_URL` | online: yes | `postgres://user:pass@host:5432/db` | PostgreSQL connection. If missing, SQLite is used |
| `ALLOWED_HOSTS` | no | `127.0.0.1,localhost` | Extra hostnames, comma separated |
| `CORS_ALLOWED_ORIGINS` | online: yes | `https://your-app.vercel.app` | Frontend origins allowed to call the API (default: `http://localhost:5173,http://127.0.0.1:5173`) |
| `RENDER_EXTERNAL_HOSTNAME` | set by Render | - | Added to `ALLOWED_HOSTS` automatically |
| `FIREBASE_PROJECT_ID` | for Google sign-in | `kz-applications-hub` | Firebase project id used to check Google sign-in tokens. Empty = Google sign-in off |

### Frontend (`frontend/.env.local` locally, Vercel dashboard online)

| Name | Example | Purpose |
|---|---|---|
| `VITE_API_URL` | `https://react-endterm-project-api.onrender.com/api` | Base URL of the API (no trailing slash) |
| `VITE_FIREBASE_API_KEY` | `AIza...` | Firebase web app config (public, not a secret). All four needed to show the Google button |
| `VITE_FIREBASE_AUTH_DOMAIN` | `kz-applications-hub.firebaseapp.com` | |
| `VITE_FIREBASE_PROJECT_ID` | `kz-applications-hub` | Must match `FIREBASE_PROJECT_ID` on the backend |
| `VITE_FIREBASE_APP_ID` | `1:1234:web:abcd` | |

### Google sign-in setup (Firebase)

1. In the [Firebase console](https://console.firebase.google.com/), create a project (Google Analytics is not needed).
2. **Build > Authentication > Get started > Sign-in method**: enable **Google** and choose a support email.
3. **Authentication > Settings > Authorized domains**: `localhost` is there already; add your Vercel domain (e.g. `your-app.vercel.app`).
4. **Project settings > General > Your apps**: add a **Web app** and copy `apiKey`, `authDomain`, `projectId` and `appId` into the `VITE_FIREBASE_*` variables (`frontend/.env.localapi.local` for local work, Vercel for production).
5. Set `FIREBASE_PROJECT_ID` to the same project id in `backend/.env` and on Render.

No service account or secret key is needed: the backend only uses the project id and Google's public keys.

---

## Data models

```
User ──< Application ──< Submission >── University ──< Program
  │                           └──────────(optional)──────┘
  └──< Favorite >── University
```

### University (130 records)
| Field | Type | Notes |
|---|---|---|
| `name` | string | |
| `city` | string | |
| `type` | `state` / `private` / `national` | |
| `founded_year` | integer | |
| `languages` | string | stored as `"Kazakh,Russian,English"`, returned as a list |
| `tuition_per_year` | integer | approximate, USD |
| `has_dormitory` | boolean | |
| `has_scholarships` | boolean | |
| `students_count` | integer | |
| `website` | URL | optional; empty in the seed data |
| `description` | text | |
| `rank` | integer | 1 = best-known (20 ranked, see `api/rankings.py`); the API returns `null` for the rest. Default order: rank, then name |

### Program (3-6 per university, 576 in total)
| Field | Type |
|---|---|
| `university` | FK → University |
| `name` | string |
| `degree_level` | `bachelor` / `master` |
| `field_of_study` | string |
| `language` | string |
| `duration_years` | integer |

### Application (private to its owner, full CRUD)
| Field | Type | Validation |
|---|---|---|
| `owner` | FK → User | set from the token, never from the request; **unique: one application per user** |
| `full_name` | string | 2-150 characters |
| `nationality` | string | required |
| `date_of_birth` | date | in the past, age 14-80 |
| `passport_number` | string | 6-12 letters or digits (spaces removed, upper case) |
| `phone_number` | string | 7-15 digits; `+`, spaces, `()` and `-` allowed |
| `education_level` | `high_school` / `bachelor` / `other` | |
| `school_name` | string | 2-200 characters |
| `graduation_year` | integer | 1950 to next year |
| `gpa` | decimal (2 places) | 0 to the chosen scale |
| `gpa_scale` | `4` / `5` / `100` | |
| `language_test` | `ielts` / `toefl` | |
| `language_score` | decimal (1 place) | IELTS 0-9, TOEFL 0-120 |
| `motivation_text` | text | at least 30 characters |
| `extracurricular_activities` | text | optional, up to 2000 characters |
| `created_at`, `updated_at` | datetime | automatic |

### Submission (one application sent to one university)
| Field | Type | Notes |
|---|---|---|
| `application` | FK → Application | |
| `university` | FK → University | **unique together with `application`**: never sent twice |
| `program` | FK → Program, optional | must belong to that university |
| `status` | `submitted` / `under_review` / `accepted` / `rejected` | moves forward over time |
| `submitted_at` | datetime | automatic |

**Simulated review:** when submissions are read, the server moves them forward: after 30 s to `under_review`, after 90 s to a decision. The decision follows a fixed rule (about 60% accepted), so it is the same every time. These times are set in `settings.py` (`STATUS_REVIEW_AFTER_SECONDS`, `STATUS_DECISION_AFTER_SECONDS`).

### Favorite
`user` (FK → User), `university` (FK → University), `created_at`. Unique per user and university.

---

## API documentation

Base URL: `/api`. Private endpoints need the header `Authorization: Bearer <access token>`.
Lists are paginated: `?page=2&page_size=12` (max 100) and return `{ count, next, previous, results }`.

### Auth
| Method | Endpoint | Auth | Body → Response |
|---|---|---|---|
| POST | `/auth/signup/` | - | `{ email, first_name?, password, password_confirm }` → `201 { user, access, refresh }` |
| POST | `/auth/login/` | - | `{ email, password }` → `{ user, access, refresh }` |
| POST | `/auth/google/` | - | `{ id_token }` (Firebase ID token) → `201 { user, access, refresh, created: true }` the first time, `200 { ..., created: false }` after. `401` invalid token, `503` Google sign-in not set up |
| POST | `/auth/refresh/` | - | `{ refresh }` → `{ access }` |
| GET | `/auth/me/` | yes | → `{ id, email, first_name, date_joined }` |

Access tokens last 30 minutes, refresh tokens 7 days.

### Universities (public)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/universities/` | List. Query parameters below |
| GET | `/universities/{id}/` | Details with `website`, `description` and `programs` |
| GET | `/filter-options/` | `{ cities, types, languages, degree_levels }` for the filter controls |

Query parameters for `/universities/`:

| Parameter | Example | Meaning |
|---|---|---|
| `search` | `search=kaz` | name or city contains |
| `city` | `city=Almaty` | exact city (case-insensitive) |
| `type` | `type=private` | `state`, `private`, `national` |
| `language` | `language=English` | taught in this language |
| `degree_level` | `degree_level=master` | has at least one program of this level |
| `min_tuition`, `max_tuition` | `min_tuition=2000` | tuition range (USD) |
| `has_dormitory` | `has_dormitory=true` | |
| `has_scholarship` | `has_scholarship=true` | |
| `ordering` | `ordering=-tuition_per_year` | `rank` (default: most famous first), `name`, `tuition_per_year`, `students_count`, `founded_year`; `-` = descending |
| `page`, `page_size` | `page=2&page_size=12` | pagination |

Example: `GET /api/universities/?city=Almaty&has_scholarship=true&ordering=tuition_per_year&page=1`

### Applications (private)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/applications/` | The user's application (a list with 0 or 1 item, with `submissions_count`) |
| POST | `/applications/` | Create (400 if the user already has one) |
| GET | `/applications/{id}/` | One application |
| PUT / PATCH | `/applications/{id}/` | Update |
| DELETE | `/applications/{id}/` | Delete (its submissions are deleted too) |
| POST | `/applications/{id}/send/` | **Send to many universities** (below) |

Another user's application id returns `404`.

**Send:**

```json
POST /api/applications/3/send/
{ "items": [ { "university": 22, "program": 105 }, { "university": 46 } ] }
```

```json
201 Created
{
  "message": "Sent to 2 universities",
  "sent_count": 2,
  "skipped_count": 0,
  "skipped": [],
  "invalid": [],
  "submissions": [ { "id": 10, "university": 22, "university_name": "...", "status": "submitted", ... } ]
}
```

- At most 50 universities per request.
- A university this application was already sent to is **skipped** (listed in `skipped`).
- An unknown university, or a program from another university, is listed in `invalid`.
- If nothing new was sent, the response is `200` with `"message": "Nothing was sent"`.

### Submissions (private, read only)
| Method | Endpoint | Query parameters |
|---|---|---|
| GET | `/submissions/` | `status`, `city`, `application`, `university`, `search`, `ordering` (`submitted_at`, `status`) |
| GET | `/submissions/{id}/` | |

Each submission includes `university_name`, `university_city`, `program_name`, `application_name`, `status`, `status_label` and `submitted_at`.

### Favorites (private)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/favorites/` | `[{ id, university: {...}, created_at }]` |
| POST | `/favorites/` | `{ university: 22 }` → `201` (or `200` if it already existed) |
| DELETE | `/favorites/{university_id}/` | `204` |
| POST | `/favorites/sync/` | `{ university_ids: [4, 22] }`: adds the guest's favorites after login and returns the full list |

### Other
`GET /api/health/` → `{ "status": "ok" }`

---

## Frontend architecture

**Rule:** components only show data and handle clicks. API calls, caching, data shaping and `localStorage` live in `services/` and `hooks/`. `localStorage` is used **only** in `services/storageService.js`.

### Pages (one file each)
`Home`, `About`, `Login`, `Signup`, `Universities`, `UniversityDetails`, `Favorites`, `Compare`, `Applications`, `Dashboard`, `Profile`, `NotFound`.

Routing uses a shared layout (navbar, footer, mobile bottom navigation), the nested route `/universities/:id`, a custom 404 page and protected routes. `UniversityDetails`, `Compare`, `Dashboard`, `Applications` and `Profile` load lazily (`React.lazy` + `Suspense`).

### Global state (Context)
| Context | Holds |
|---|---|
| `AuthProvider` | `user`, `loading`, `error`, `login`, `signup`, `logout`. Restores the session at start |
| `FavoritesProvider` | Favorites for whoever is signed in (device list for guests, API list for users), merge on login, optimistic toggle |
| `ThemeProvider` | `theme` (light / dark / system), the `resolved` theme (follows the system with `useSyncExternalStore`), `setTheme`, `toggleTheme` |
| `CompareProvider` | Up to 3 universities picked for comparison (saved on the device): `toggleCompare`, `removeFromCompare`, `replaceCompare`, `clearCompare` |

Local UI state (form values, open panels, selected rows) stays in components or in the URL.

### Custom hooks
| Hook | Job |
|---|---|
| `useDebounce` | Returns a value only after it stopped changing (400 ms) |
| `useFetch` | `{ data, loading, error, reload }` for a request key. Cancels old requests (`AbortController`), sends nothing when the key is unchanged, optional `keepPreviousData` |
| `useUniversities` | Reads/writes search, filters, sorting and page in the URL (`useSearchParams`) and loads the list |
| `useFavorites` | Reads the favorites context |
| `useApplications` | Applications + submissions, create/update/delete/send, status polling |
| `useActivity` | Calculated statistics for the Dashboard and Profile |
| `useAuth` | Reads the auth context |
| `useTheme`, `useCompare` | Read the theme and compare contexts |
| `useComparison` | Compare page logic: ids from the URL (or the picked list), loads every university in parallel, builds the rows and finds the best value in each |
| `useCostCalculator` | Cost calculator state (program, housing, currency) and the estimate |
| `useOnlineStatus` | `true` / `false` from the browser's online/offline events |
| `useValidatedForm` | Form values, per-field validation, server errors |

### Services
| Service | Job |
|---|---|
| `apiClient` | `fetch` wrapper: base URL, JWT header, shared token refresh, `ApiError` with status and field errors |
| `authService`, `storageService` | Session tokens, guest favorites, theme and compare list (the only `localStorage` code) |
| `cacheService` | Small in-memory cache for GET requests (1 min, max 50 entries). Cleared after every change (cache invalidation) and on login/logout |
| `universityService`, `applicationService`, `submissionService`, `favoriteService` | One function per API call |

---

## Offline support (PWA)

Made with `vite-plugin-pwa` in **injectManifest** mode: the service worker is our own file (`frontend/src/sw.js`) built from Workbox modules.

| What | Strategy |
|---|---|
| App shell: built JS, CSS, HTML, icons, `offline.html` | **Precached** when the app is installed → cache-first |
| Pages (navigations) | **Network-first** (3 s timeout) → cached app shell → `offline.html` |
| Public API data: `/api/universities/…`, `/api/filter-options/` | **Network-first** (4 s timeout), saved copy when offline (7 days, max 300) |
| Google Fonts | CSS stale-while-revalidate, font files cache-first |
| Private API data (applications, submissions, favorites, auth) | **Never cached** by the service worker, so the next person on a shared device cannot see it |

- Universities you have already opened still work offline. Others show "You are offline" with a "Try again" button.
- An **Offline** chip appears in the navbar, and "Back online." shows when the connection returns.
- `registerType: "autoUpdate"`: a new deploy activates by itself. `vercel.json` sends `sw.js` with `Cache-Control: no-cache`.

**How to test:** run `npm run build` and `npm run preview` (or open the deployed site). Visit a few universities, then set DevTools → Network → **Offline** and reload.

---

## Deployment

### Backend on Render
1. Create a PostgreSQL database and a **Web Service** from the `backend` folder.
2. Set the environment variables: `SECRET_KEY`, `DEBUG=False`, `DATABASE_URL`, `CORS_ALLOWED_ORIGINS=https://<your-app>.vercel.app`, and `FIREBASE_PROJECT_ID` for Google sign-in.
3. Example commands:
   - Build: `pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate && python manage.py seed_data`
   - Start: `gunicorn config.wsgi`

### Frontend on Vercel
1. Import the repository and set **Root Directory** to `frontend` (framework: Vite).
2. Set `VITE_API_URL=https://react-endterm-project-api.onrender.com/api` and the four `VITE_FIREBASE_*` variables.
3. Deploy. `vercel.json` sends every route to `index.html`, so deep links like `/universities/22` work.
4. Add the Vercel URL to `CORS_ALLOWED_ORIGINS` on Render.

---

## Notes and limitations

- **University data is approximate.** 85 universities are real names. Their founding year, tuition, student numbers and languages are approximate and generated with a fixed seed. 45 more are marked "Sample record" to reach 130. Every university has 3-6 sample programs.
- **Sending is simulated:** no real university receives anything. Statuses change by time, following a fixed rule.
- **Rollup WASM override:** `frontend/package.json` has `"overrides": { "rollup": "npm:@rollup/wasm-node" }`. On the development PC, Windows Application Control blocks Rollup's native file, which the PWA build needs. The WASM build does the same job without a native file and works everywhere, including Vercel.
- The free Render plan sleeps after inactivity, so the first request can be slow.
