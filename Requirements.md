# Kazakhstan Applications Hub: React End-Term Project Plan

**Author:** Fawad  
**Course:** KBTU React JS End-Term Project  
**Due:** Thursday, December 3, 2026, 1:00 PM (Almaty time)

---

## 1. The Idea
**Kazakhstan Applications Hub** is a website for international students who want to study in Kazakhstan. Today, a student must visit many university websites, each with a different form. This project puts everything in one place:

* The website shows a list of **130+ universities** in Kazakhstan, each with its own list of programs.
* A signed-in student creates **one application** (personal details, education, language test score, motivation text).
* The student can **send that one application** to as many universities as they want.
* The student then **follows the status** of each submission (`Submitted`, `Under Review`, `Accepted`, `Rejected`) on a personal dashboard.

> **Note:** The sending is simulated (we do not connect to real universities), but every step changes real data in our own database.

**What makes it different from other projects:** It is exclusively for international applicants, and one application goes to many universities at once.

---

## 2. Main User Workflow
1. The visitor opens the site and browses universities (search, filters, sorting, pages).
2. The visitor opens a university page and sees its details and programs.
3. The visitor signs up and logs in.
4. The user saves favorite universities.
5. The user creates an application (full CRUD: create, read, update, delete).
6. The user chooses universities (and optionally a program for each) and presses **Send**.
7. The user sees the result (*"Sent to 5 universities"*) and follows each status on the dashboard.

---

## 3. Data Model (3 Related Resources + Favorites)

### University (Primary Entity — 130+ records)
* `name`, `city`, `type` (state / private / national), `founded_year`, `languages_of_instruction`, `tuition_per_year`, `has_dormitory`, `has_scholarships`, `number_of_students`, `website`, `description`

### Program (Belongs to a University — 3 to 6 per university)
* `university`, `name`, `degree_level` (Bachelor / Master), `field_of_study`, `language`, `duration`

### Application (Secondary Entity — Full CRUD, private to its owner)
* `owner`, `full_name`, `nationality`, `date_of_birth`, `education_level`, `language_test` (IELTS / TOEFL) and `score`, `motivation_text`, `created_at`

### Submission (Third Resource — Custom business feature)
* `application`, `university`, `program` (optional), `status`, `submitted_at`
* *Rule:* One application cannot be sent to the same university twice.

### Favorite
* `user`, `university`

---

## 4. Technology Stack
* **Frontend:** React (Vite), React Router, Context API for global state, plain CSS or CSS modules
* **Backend:** Django + Django REST Framework, JWT authentication (`simplejwt`), `django-filter` for filters and ordering
* **Database:** PostgreSQL (free hosted database)
* **Deployment:** Frontend on Vercel (HTTPS), backend on Render or Railway (HTTPS)
* **PWA:** `vite-plugin-pwa` (service worker with Workbox)

> **Why Django:** The rubric requires search, 5+ filters, sorting, and pagination handled by the API. Django REST Framework provides these almost out of the box, and the same stack can be reused for the diploma project.

---

## 5. Requirements and Implementation Plan

### 5.1 Deployment and Routing (0.5 pts)
* Frontend and backend are both publicly deployed with HTTPS; nothing depends on `localhost`.
* React Router with nested routes, a shared layout (navbar + footer), dynamic route `/universities/:id`, and a custom 404 page.
* `React.lazy` + `Suspense` on at least 3 pages (Dashboard, Applications, Profile, University Details).
* Protected routes (Dashboard, Applications, Profile) redirect to Login.

### 5.2 Project Architecture (0.5 pts)
* **Folders:** `pages/`, `components/`, `hooks/`, `services/`, `context/`, `styles/`.
* One file per page.
* Components only render and handle clicks. API calls, data transformation, caching, and `localStorage` live in `services/` and `hooks/`.
* No direct `localStorage` inside UI components (only inside `authService` / `storageService`).

### 5.3 API and Data Models (0.5 pts)
* 3 related resources: `universities`, `applications`, `submissions`.
* 130+ universities loaded with a seed script.
* List and details fetched separately (`GET /api/universities/` and `GET /api/universities/:id/`).
* Details page shows 7+ fields.
* Loading, error, empty, and invalid-ID states on every page that fetches data.
* Data models documented in the `README.md`.

### 5.4 Search and Filtering (0.5 pts)
* Handled by the API with query parameters:
  * `search` (name, city)
  * **Filters:** `city`, `type`, `language`, `min_tuition`, `max_tuition`, `has_dormitory`, `has_scholarship`, `degree_level`
  * `ordering` (`name`, `tuition`, `students`, `founded`)
  * `page`, `page_size`
* Search input with a debounce hook (~400 ms).
* All values synced with the URL using `useSearchParams`, so refresh and browser back button preserve state.
* `AbortController` cancels outdated requests so old responses never overwrite newer ones.
* No duplicate requests when values have not changed.

### 5.5 CRUD and Business Logic (0.5 pts)
* **Applications:** Full CRUD with validation, loading, error, and success messages; data persists after reload.
* **Business Feature:** `POST /api/applications/:id/send/` with a list of university IDs creates one `Submission` per university, skips duplicates, and returns a summary.
* Statuses move forward automatically over time (simulated review), giving the user visible progress.

### 5.6 Authentication (1 pt)
* JWT backend with server-side token validation on every private endpoint.
* **Signup:** Email validation, password confirmation, password with 8+ characters, at least one number, and at least one special character (validated in both React and Django).
* Login, logout, persistent session (tokens saved and refreshed by `authService`).
* Auth state in Context (`user`, `loading`, `error`).
* Every private query is filtered by `request.user` so users cannot access others' applications.
* **Profile Page:** Displays account information and personal activity (favorites, applications, submissions).
* User data persists across logout/login cycles in the database.
* Guests can save temporary favorites locally; these merge into their account upon login.

### 5.7 State Management and Custom Hooks (1 pt)
* Context for authentication and favorites; local UI state remains in components.
* **Custom Hooks:**
  * `useDebounce`
  * `useFetch` (loading / error / data, with abort)
  * `useUniversities` (query parameters + URL sync)
  * `useFavorites` (business logic)
  * `useApplications`
  * `useOnlineStatus`
* Proper usage of `useState`, `useEffect`, `useMemo`, and `useCallback`.
* Small in-memory cache for list queries, cleared after mutations (cache invalidation), to avoid redundant requests.

### 5.8 PWA and Offline Support (0.5 pts)
* Valid manifest (`name`, `icons`, `display: standalone`).
* Registered service worker that caches the app shell and static files.
* **Caching Strategy:** Network-first for API data, cache-first for static assets.
* Dedicated offline fallback page.
* Online/offline status indicator in the navbar.
* Previously visited universities remain accessible offline.
* Tested on the deployed site: installation, offline navigation, and reconnection.

### 5.9 UI/UX and Dashboard (1 pt)
* Responsive layout for mobile and desktop with consistent navigation.
* Reusable components: `Card`, `Button`, `Input`, `Loader`, `ErrorMessage`, `EmptyState`.
* Accessible forms with `<label>` elements and clear validation messages.
* **Dashboard with 4+ Calculated Statistics:**
  * Total applications
  * Total submissions
  * Acceptance rate
  * Favorite universities count
* **Dashboard with 2 Interactive Breakdowns:**
  * Submissions by status
  * Submissions by city
  * Clicking a status or city opens the filtered list of submissions.

---

## 6. Pages (One File Each)
* `Home`
* `About`
* `Login`
* `Signup`
* `Universities List`
* `University Details`
* `Dashboard`
* `Applications` (CRUD + Send)
* `Profile / Favorites`
* `Not Found (404)`

---

## 7. Bonus Features (Up to 4 Extra Points)
*Note: Confirm with the instructor which features qualify before implementing. Ordered by value-to-effort ratio, to be tackled only after all core requirements work:*

1. **Compare Universities Side-by-Side (up to 3):** Tuition, city, languages, dormitory.
2. **Offline Drafts:** Edit an application offline and sync when the connection returns.
3. **Bilingual Support:** English and Russian.
4. **Automated Tests:** Vitest and React Testing Library for hooks and services.
5. **Documents Checklist per Application:** Passport, diploma, language certificate.
6. **Dark Mode.**
7. **CI/CD:** GitHub Actions for automatic deployment.
8. **High Lighthouse Scores:** Performance, accessibility, and PWA audits.

> Bonus points are only awarded during the individual defense, and core requirements always take priority.

---

## 8. Timeline

| Day | Goal |
| :--- | :--- |
| **Thu Nov 26** | Register the project. Collect university data. Django models and seed script. |
| **Fri Nov 27** | Complete API (list, details, JWT, applications CRUD, send). Deploy the backend. |
| **Sat Nov 28** | React skeleton: router, layouts, lazy loading, 404, auth, protected routes. Start list page. |
| **Sun Nov 29** | Hackathon day. Only small fixes. |
| **Mon Nov 30** | Finish list page, details, applications, send feature, profile, favorites. Deploy frontend. |
| **Tue Dec 1** | Dashboard, then PWA (service worker, offline page, indicator). |
| **Wed Dec 2** | Full testing on the deployed site, README, bug fixes, defense practice. |
| **Thu Dec 3** | Final check and submit well before 1:00 PM. |

---

## 9. Submission Checklist
* [ ] Public deployed URL (HTTPS) with login, API, routing, and PWA all working
* [ ] GitHub repository URL
* [ ] `README.md`: project description, setup instructions, environment variable names, API documentation, implemented features
* [ ] Project registered in the shared list before development
* [ ] Ready for individual defense: demo of full workflow, explanation of architecture, hooks and state, caching and offline demo, and live coding questions

---

## 10. Main Risks & Mitigation
* **University data takes too long:** Keep ~8 simple fields per university, use approximate values where needed, and document this in the `README.md`.
* **Deployment problems:** Deploy the backend early and test the frontend against it.
* **Free backend "sleeps":** Wake it up before the defense. PWA caching also helps.
* **PWA left to the end:** Keep it simple and test thoroughly on the deployed HTTPS site.
* **Not understanding the code:** Be prepared to explain every file during the individual defense.