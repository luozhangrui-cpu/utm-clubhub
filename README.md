# UTM ClubHub

UTM ClubHub is a website for managing club and society activities at UTM Kuala Lumpur. Students, club committees, advisors and HEP can handle every step of an activity in one place, from joining a club to receiving merit points and an e-certificate.

This is the project repository of Group D, SCSE2243 Application Development Project I, Section 16, Semester I 2026/2027.

## Team

| Member | Subsystem | Branch |
| --- | --- | --- |
| LIU XINGYU | User and Membership Management | `feature/user-membership` |
| LIU ZHUOHAN | Club Management | `feature/club-management` |
| LUO ZHANGRUI | Event Management | `feature/event-management` |
| LIU LIKAI | Attendance and Merit | `feature/attendance-merit` |
| YU HANG | Analytics and Reporting | `feature/analytics-reporting` |

## Module index

Each member's subsystem, with links to the front end, back end and database of every module. Modules marked *Planned* belong to later sprints and still show a placeholder page.

### Subsystem 1: User and Membership Management (LIU XINGYU)

| Sprint | Module | FrontEnd | BackEnd | Database |
| --- | --- | --- | --- | --- |
| 1 | Authentication and Authorisation | • [Login, Register and Reset Password Page](frontend/src/modules/user-membership/Authentication.jsx) | • [Auth Routes](backend/src/routes/auth.js)<br>• [Auth Store](backend/src/routes/authStore.js) | • [users](database/schema.sql#L8-L18)<br>• [password_resets](database/schema.sql#L20-L27) |
| 2 | Profile Management | • [Profile Page](frontend/src/modules/user-membership/Profile.jsx) | • [Profile Routes](backend/src/routes/profile.js) | • [users (profile cols)](database/schema.sql#L156-L159) |
| 3 | Membership Management | • [Membership Page](frontend/src/modules/user-membership/Membership.jsx) | • [Membership Routes](backend/src/routes/memberships.js) | • [club_memberships](database/schema.sql#L122-L131) |

### Subsystem 2: Club Management (LIU ZHUOHAN)

| Sprint | Module | FrontEnd | BackEnd | Database |
| --- | --- | --- | --- | --- |
| 1 | Club Directory and Profile | • [Club Directory, Club Profile and Edit Page](frontend/src/modules/club-management/ClubDirectory.jsx) | • [Club Routes](backend/src/routes/clubs.js)<br>• [Club Store](backend/src/routes/clubStore.js) | • [clubs](database/schema.sql#L30-L40)<br>• [club_committee](database/schema.sql#L42-L50) |
| 2 | Committee Management | • [Committee Page](frontend/src/modules/club-management/Committee.jsx) | • [Committee Routes](backend/src/routes/committees.js) | • [club_committee](database/schema.sql#L42-L50) |
| 3 | Announcement and Notification | • [Announcement Page](frontend/src/modules/club-management/Announcement.jsx) | • [Announcement Routes](backend/src/routes/announcements.js) | • [notifications](database/schema.sql#L83-L90) |

### Subsystem 3: Event Management (LUO ZHANGRUI)

| Sprint | Module | FrontEnd | BackEnd | Database |
| --- | --- | --- | --- | --- |
| 1 | Event Proposal and Approval | • [Proposal Form and Review Page](frontend/src/modules/event-management/EventProposal.jsx) | • [Proposal Routes](backend/src/routes/proposals.js)<br>• [Proposal Store](backend/src/routes/proposalStore.js) | • [event_proposals](database/schema.sql#L53-L69)<br>• [proposal_reviews](database/schema.sql#L71-L81)<br>• [notifications](database/schema.sql#L83-L90) |
| 2 | Event Publishing and Registration | • [Event Registration Page](frontend/src/modules/event-management/EventRegistration.jsx) | • [Event Routes](backend/src/routes/events.js) | • [published_events](database/schema.sql#L162-L179)<br>• [event_registrations](database/schema.sql#L181-L189) |
| 3 | Event Calendar | • [Event Calendar Page](frontend/src/modules/event-management/EventCalendar.jsx) | • [Calendar Routes](backend/src/routes/calendar.js) | • [published_events](database/schema.sql#L162-L179) |

### Subsystem 4: Attendance and Merit (LIU LIKAI)

| Sprint | Module | FrontEnd | BackEnd | Database |
| --- | --- | --- | --- | --- |
| 1 | QR Attendance | • [QR Code, Check-in and Live Attendance Page](frontend/src/modules/attendance-merit/QrAttendance.jsx) | • [Attendance Routes](backend/src/routes/attendance.js)<br>• [Attendance Store](backend/src/routes/attendanceStore.js) | • [event_qr_codes](database/schema.sql#L93-L102)<br>• [attendance](database/schema.sql#L104-L113) |
| 2 | Merit Point Tracking | • [Merit Points Page](frontend/src/modules/attendance-merit/MeritPoints.jsx) | • [Merit Routes](backend/src/routes/merit.js) | • [merit_records](database/schema.sql#L192-L203) |
| 3 | e-Certificate Generation | • [e-Certificate Page](frontend/src/modules/attendance-merit/ECertificate.jsx) | • [Certificate Routes](backend/src/routes/certificates.js) | • [attendance](database/schema.sql#L104-L113) |

### Subsystem 5: Analytics and Reporting (YU HANG)

| Sprint | Module | FrontEnd | BackEnd | Database |
| --- | --- | --- | --- | --- |
| 1 | Club Activity Dashboard | • [Club Dashboard Page](frontend/src/modules/analytics-reporting/ClubDashboard.jsx) | • [Dashboard Routes](backend/src/routes/dashboard.js) | • [academic_semesters](database/schema.sql#L115-L120)<br>• [club_memberships](database/schema.sql#L122-L131)<br>• [attendance](database/schema.sql#L104-L113) |
| 2 | Participation Analytics | • [Participation Analytics Page](frontend/src/modules/analytics-reporting/ParticipationAnalytics.jsx) | • [Analytics Routes](backend/src/routes/analytics.js) | • [event_registrations](database/schema.sql#L181-L189)<br>• [attendance](database/schema.sql#L104-L113) |
| 3 | Report Generation and Export | • [Report Export Page](frontend/src/modules/analytics-reporting/ReportExport.jsx) | • [Report Routes](backend/src/routes/reports.js) | • [published_events](database/schema.sql#L162-L179)<br>• [merit_records](database/schema.sql#L192-L203) |

## Technology

React with Vite and Tailwind CSS for the front end, Node.js with Express for the back end, and MySQL for the database.

## Getting started

You need [Node.js](https://nodejs.org/) 20 or newer. MySQL is optional while developing.

```bash
# 1. Back end (http://localhost:5000)
cd backend
npm install
cp .env.example .env      # leave DB_HOST empty to use demo mode
npm run dev

# 2. Front end (http://localhost:5173), in a second terminal
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and pick a demo user (Student, Committee, Advisor or HEP) at the top right.

**Demo mode.** When `DB_HOST` in `backend/.env` is empty, the API keeps its data in memory and starts with the sample data in `backend/src/store/memory.js`. Restarting the server resets it.

**Using MySQL.** Create the database with `database/schema.sql`, add sample rows with `database/seed.sql`, then fill in `DB_HOST`, `DB_USER` and `DB_PASSWORD` in `backend/.env`.

**Login.** The Authentication page supports register, log in and reset password; in demo mode every sample account uses the password `Demo@1234`. The other modules still read the demo user chosen at the top right, sent in an `X-User-Id` header (`backend/src/middleware/currentUser.js`), until they switch to the JWT from the Authentication module.

### Club Activity Dashboard

Open `/dashboard` as the SOF-EA Advisor to see the club's totals and open an event's faculty breakdown. Choose semester `2025/2026-2` to see the earlier sample activity, or `2025/2026-1` to see an empty semester. Committee members can view their own clubs' dashboards, and HEP can view all clubs.

For MySQL, reapply `database/schema.sql` to add the dashboard tables and view to an existing database. Populate `academic_semesters` with your term dates and `club_memberships` with membership history. The dates in `database/seed.sql` and the demo store are sample dates. Dashboard totals count approved events up to today, their check-ins, and members active through the semester end or today, whichever comes first.

## Project structure

```
backend/
  src/index.js            Express app; each module mounts its routes here
  src/db.js               MySQL pool (null in demo mode)
  src/middleware/         currentUser and requireRole
  src/routes/             one file per module
  src/store/memory.js     sample data for demo mode
database/
  schema.sql              all Sprint 1 tables
  seed.sql                sample users and a club
frontend/
  src/App.jsx             layout, navigation, demo user switcher
  src/modules.js          list of all 15 modules and their pages
  src/modules/<subsystem>/ one page component per module
```

To add your module: write the API in `backend/src/routes/<module>.js` and mount it in `backend/src/index.js`, then replace your placeholder page in `frontend/src/modules/`.

## How we work

Each member works on their own branch and does not push directly to `main`. When a module is ready, the member opens a pull request, another member reviews it, and then it is merged into `main`.

Commit messages follow the format `type: short description`, for example `feat: add event registration form` or `fix: show error for empty username`. Common types are `feat`, `fix`, `update`, `refactor`, `docs` and `test`.
