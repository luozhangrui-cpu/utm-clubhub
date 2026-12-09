// One entry per module. Each member replaces their placeholder component with the real page.
import Authentication from './modules/user-membership/Authentication.jsx';
import Profile from './modules/user-membership/Profile.jsx';
import Membership from './modules/user-membership/Membership.jsx';
import ClubDirectory from './modules/club-management/ClubDirectory.jsx';
import Committee from './modules/club-management/Committee.jsx';
import Announcement from './modules/club-management/Announcement.jsx';
import EventProposal from './modules/event-management/EventProposal.jsx';
import EventRegistration from './modules/event-management/EventRegistration.jsx';
import EventCalendar from './modules/event-management/EventCalendar.jsx';
import QrAttendance from './modules/attendance-merit/QrAttendance.jsx';
import MeritPoints from './modules/attendance-merit/MeritPoints.jsx';
import ECertificate from './modules/attendance-merit/ECertificate.jsx';
import ClubDashboard from './modules/analytics-reporting/ClubDashboard.jsx';
import ParticipationAnalytics from './modules/analytics-reporting/ParticipationAnalytics.jsx';
import ReportExport from './modules/analytics-reporting/ReportExport.jsx';

export const subsystems = [
  {
    name: 'User and Membership', owner: 'LIU XINGYU', modules: [
      { path: 'auth', title: 'Authentication', sprint: 1, component: Authentication },
      { path: 'profile', title: 'Profile', sprint: 2, component: Profile },
      { path: 'membership', title: 'Membership', sprint: 3, component: Membership },
    ],
  },
  {
    name: 'Club Management', owner: 'LIU ZHUOHAN', modules: [
      { path: 'clubs', title: 'Club Directory', sprint: 1, component: ClubDirectory },
      { path: 'committee', title: 'Committee', sprint: 2, component: Committee },
      { path: 'announcements', title: 'Announcements', sprint: 3, component: Announcement },
    ],
  },
  {
    name: 'Event Management', owner: 'LUO ZHANGRUI', modules: [
      { path: 'proposals', title: 'Event Proposals', sprint: 1, component: EventProposal },
      { path: 'registration', title: 'Event Registration', sprint: 2, component: EventRegistration },
      { path: 'calendar', title: 'Event Calendar', sprint: 3, component: EventCalendar },
    ],
  },
  {
    name: 'Attendance and Merit', owner: 'LIU LIKAI', modules: [
      { path: 'attendance', title: 'QR Attendance', sprint: 1, component: QrAttendance },
      { path: 'merit', title: 'Merit Points', sprint: 2, component: MeritPoints },
      { path: 'certificates', title: 'e-Certificates', sprint: 3, component: ECertificate },
    ],
  },
  {
    name: 'Analytics and Reporting', owner: 'YU HANG', modules: [
      { path: 'dashboard', title: 'Club Dashboard', sprint: 1, component: ClubDashboard },
      { path: 'analytics', title: 'Participation Analytics', sprint: 2, component: ParticipationAnalytics },
      { path: 'reports', title: 'Reports', sprint: 3, component: ReportExport },
    ],
  },
];
