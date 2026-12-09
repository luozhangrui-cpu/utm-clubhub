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

Quick links to the frontend script of each module.

| Module | Frontend Script |
| --- | --- |
| Authentication and Authorisation | [Authentication.jsx](frontend/src/modules/user-membership/Authentication.jsx) |
| Profile Management | [Profile.jsx](frontend/src/modules/user-membership/Profile.jsx) |
| Membership Management | [Membership.jsx](frontend/src/modules/user-membership/Membership.jsx) |
| Club Directory and Profile | [ClubDirectory.jsx](frontend/src/modules/club-management/ClubDirectory.jsx) |
| Committee Management | [Committee.jsx](frontend/src/modules/club-management/Committee.jsx) |
| Announcement and Notification | [Announcement.jsx](frontend/src/modules/club-management/Announcement.jsx) |
| Event Proposal and Approval | [EventProposal.jsx](frontend/src/modules/event-management/EventProposal.jsx) |
| Event Publishing and Registration | [EventRegistration.jsx](frontend/src/modules/event-management/EventRegistration.jsx) |
| Event Calendar | [EventCalendar.jsx](frontend/src/modules/event-management/EventCalendar.jsx) |
| QR Attendance | [QrAttendance.jsx](frontend/src/modules/attendance-merit/QrAttendance.jsx) |
| Merit Point Tracking | [MeritPoints.jsx](frontend/src/modules/attendance-merit/MeritPoints.jsx) |
| e-Certificate Generation | [ECertificate.jsx](frontend/src/modules/attendance-merit/ECertificate.jsx) |
| Club Activity Dashboard | [ClubDashboard.jsx](frontend/src/modules/analytics-reporting/ClubDashboard.jsx) |
| Participation Analytics | [ParticipationAnalytics.jsx](frontend/src/modules/analytics-reporting/ParticipationAnalytics.jsx) |
| Report Generation and Export | [ReportExport.jsx](frontend/src/modules/analytics-reporting/ReportExport.jsx) |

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

**Login.** Until the Authentication module is merged, the front end sends the chosen demo user in an `X-User-Id` header (`backend/src/middleware/currentUser.js`). The Authentication module will replace this with JWT.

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
