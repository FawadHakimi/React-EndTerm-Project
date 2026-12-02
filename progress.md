# Project Progress

## Overview
- **Backend:** Completed and deployed online.
- **Frontend (React):** In progress (setup done, authentication half done).
- **Deadline:** Thursday, December 3, 2026, 1:00 PM (Almaty time).

---

## Backend (Completed)
- [x] 1. Set up the backend project
- [x] 2. Create the database models
- [x] 3. Fill the database with 130+ universities
- [x] 4. Authentication API (signup, login)
- [x] 5. Universities API (search, filters, sorting, pages)
- [x] 6. Applications CRUD + favorites API
- [x] 7. The “Send” feature + status changes over time
- [x] 8. Deploy the backend online

---

## Frontend (React) — In Progress
### 9. Setup (Completed)
- [x] 9.1 Vite + React project, folders (`pages/`, `components/`, `hooks/`, `services/`, `context/`, `styles/`)
- [x] 9.2 Router with shared layout (navbar, footer, bottom nav), nested `/universities/:id`, 404 page
- [x] 9.3 Lazy loading for 4 pages (Details, Dashboard, Applications, Profile)
- [x] 9.4 Design system (tokens, base styles, Button, Loader, StateMessage, StatusBadge, Icon)

### 10. Authentication
- [x] 10.1 `apiClient` (base URL, JWT header, auto token refresh, `ApiError`)
- [x] 10.2 `storageService` + `authService` (only place that uses `localStorage`)
- [x] 10.3 `AuthProvider` context (`user`, `loading`, `error`) + `useAuth` hook
- [x] 10.4 Login page with validation (`useValidatedForm`, `TextField`, validators)
- [x] 10.5 Protected routes redirect to Login and come back after login
- [x] 10.6 User menu in navbar (logout), basic Profile info
- [x] 10.7 Signup page: email, name, password, confirm password, with the same password rules as Django (8+ chars, a number, a special character)
- [x] 10.8 Show server errors on Signup (e.g. "email already used")
- [x] 10.9 Test: signup → logout → login → refresh page keeps session
- [x] 10.10 Commit authentication

### 11. Shared hooks and components
- [x] 11.1 `useDebounce` hook (~400 ms)
- [x] 11.2 `useFetch` hook (data / loading / error, cancels old requests with `AbortController`)
- [x] 11.3 Small in-memory cache for list requests in `services/`, with a `clear` function for after changes
- [x] 11.4 Missing UI components: `Card`, `Input` (or reuse `TextField`), `ErrorMessage`, `EmptyState`

### 12. Universities list
- [x] 12.1 `universityService` (`getUniversities(params)`, `getUniversity(id)`, `getFilterOptions()`)
- [x] 12.2 `useUniversities` hook: reads/writes all values with `useSearchParams` (search, filters, ordering, page)
- [x] 12.3 Search input with debounce
- [x] 12.4 Filters: city, type, language, min/max tuition, dormitory, scholarship, degree level
- [x] 12.5 Sorting dropdown (name, tuition, students, founded)
- [x] 12.6 University cards + pagination
- [x] 12.7 Loading, error and empty states
- [x] 12.8 Check: no duplicate requests, refresh and back button keep the filters
- [x] 12.9 Commit

### 13. University details + favorites
- [x] 13.1 Details page: 7+ fields + list of programs
- [x] 13.2 Loading, error and invalid-ID ("university not found") states
- [x] 13.3 `favoriteService` (list, add, remove, sync) + guest favorites in `storageService`
- [x] 13.4 `FavoritesProvider` context + `useFavorites` hook
- [x] 13.5 Merge guest favorites into the account after login/signup
- [x] 13.6 Favorite button on cards and details page
- [x] 13.7 Favorites page (list, remove, empty state)
- [x] 13.8 Commit

### 14. Applications + Send
- [x] 14.1 `applicationService` (list, get, create, update, delete, send) + `submissionService`
- [x] 14.2 `useApplications` hook (clears the cache after changes)
- [x] 14.3 Applications list with loading, error, empty states
- [x] 14.4 Create / edit form with validation (full name, nationality, birth date, education, test + score, motivation)
- [x] 14.5 Delete with confirmation + success messages
- [x] 14.6 Send screen: choose universities (and optional program for each)
- [x] 14.7 Show the result ("Sent to 5 universities", skipped ones)
- [x] 14.8 List of submissions with status badges
- [x] 14.9 Commit

### 15. Dashboard + Profile
- [x] 15.1 Dashboard stats: total applications, total submissions, acceptance rate, favorites count
- [x] 15.2 Breakdown by status (clickable)
- [x] 15.3 Breakdown by city (clickable)
- [x] 15.4 Clicking opens the filtered list of submissions (URL params)
- [x] 15.5 Profile: add activity (favorites, applications, submissions)
- [x] 15.6 Commit

### 16. PWA + offline
- [x] 16.1 Install `vite-plugin-pwa`, add manifest (`name`, icons, `display: standalone`)
- [x] 16.2 App icons (192 and 512 px)
- [x] 16.3 Caching: network-first for API, cache-first for static files
- [x] 16.4 Offline fallback page
- [x] 16.5 Online/offline indicator in navbar (uses `useOnlineStatus`)
- [x] 16.6 Check: visited universities open offline
- [x] 16.7 Commit

### 17. Fixes from the first review
- [x] 17.1 One color palette: blue accent + neutral grays; status colors (pending, review, accepted, rejected) taken from the palette, no extra reds/greens/yellows
- [x] 17.2 Same shape everywhere: one radius and height for inputs, selects, search and buttons
- [x] 17.3 Stop the page shaking sideways when switching pages (scrollbar space)
- [x] 17.4 Rounded `Select` dropdown component, used for every list (filters, sort, forms)
- [x] 17.5 Rounded `DatePicker` component for the birth date
- [x] 17.6 Universities page: filter sidebar scrolls on its own (sticky), header and cards aligned
- [x] 17.7 University card: same layout for every card (facts and badges in fixed places)
- [x] 17.8 Backend: `rank` field for famous universities, default order = most famous first, then A–Z
- [x] 17.9 Backend: one application per user (keep the newest one for old accounts)
- [x] 17.10 Backend: more application fields (passport number, school name, graduation year, GPA, extracurricular activities)
- [x] 17.11 Frontend: "My application" page (create once, then edit / send), form with the new fields
- [x] 17.12 New Home page (hero, search, famous universities, how it works, numbers)
- [x] 17.13 About page in the navbar with useful content
- [x] 17.14 Test everything again, update README
- [x] 17.15 "Per page" selector (12 / 24 / 48), kept in the URL as `page_size`

### 18. Deploy and finish
- [ ] 18.1 Deploy frontend to Vercel with `VITE_API_URL`
- [ ] 18.2 Add the Vercel URL to backend `CORS_ALLOWED_ORIGINS` on Render
- [ ] 18.3 Test the full workflow on the live site (signup → browse → favorite → application → send → dashboard)
- [ ] 18.4 Test PWA on the live site: install, offline, reconnect
- [x] 18.5 Write `README.md`: description, setup, environment variables, data models, API list, features
- [ ] 18.6 Fix bugs found during testing
- [ ] 18.7 Wake up the backend before the defense, final commit and submit before 1:00 PM

### 19. Bonus (only if time is left)
- [x] 19.1 Compare universities side by side (up to 3, floating bar, `/compare?ids=` shareable link, best value per row)
- [x] 19.2 Dark mode (Light / Dark / System, saved on the device, no flash on load)
- [x] 19.4 Cost calculator on the university page (program, housing, USD / KZT / EUR)
- [ ] 19.3 Backend tests in `backend/api/tests.py` / Vitest for hooks