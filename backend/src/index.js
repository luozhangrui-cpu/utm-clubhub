import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { isDemoMode } from './db.js';
import { users } from './store/memory.js';
import { currentUser } from './middleware/currentUser.js';
import proposalRoutes from './routes/proposals.js';
import attendanceRoutes from './routes/attendance.js';
import authRoutes from './routes/auth.js';
import dashboardRoutes from './routes/dashboard.js';
import clubRoutes from './routes/clubs.js';
import profileRoutes from './routes/profile.js';
import committeeRoutes from './routes/committees.js';
import eventRoutes from './routes/events.js';
import meritRoutes from './routes/merit.js';
import analyticsRoutes from './routes/analytics.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use(currentUser);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', mode: isDemoMode ? 'demo (in-memory data)' : 'mysql' });
});

// Demo accounts for the user switcher, until the Authentication module is merged.
app.get('/api/demo/users', (_req, res) => res.json(users));

// Each module registers its routes here.
app.use('/api/proposals', proposalRoutes); // Event Proposal and Approval (LUO ZHANGRUI)
app.use('/api/attendance', attendanceRoutes); // QR Attendance (LIU LIKAI)
app.use('/api/auth', authRoutes); // Authentication and Authorisation (LIU XINGYU)
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/clubs', clubRoutes); // Club Directory and Profile (LIU ZHUOHAN)
app.use('/api/profile', profileRoutes); // Profile Management (LIU XINGYU — Sprint 2)
app.use('/api/committees', committeeRoutes); // Committee Management (LIU ZHUOHAN — Sprint 2)
app.use('/api/events', eventRoutes); // Event Publishing & Registration (LUO ZHANGRUI — Sprint 2)
app.use('/api/merit', meritRoutes); // Merit Point Tracking (LIU LIKAI — Sprint 2)
app.use('/api/analytics', analyticsRoutes); // Participation Analytics (YU HANG — Sprint 2)

const port = Number(process.env.PORT || 5000);
app.listen(port, () => {
  console.log(`UTM ClubHub API on http://localhost:${port} (${isDemoMode ? 'demo mode' : 'MySQL'})`);
});
