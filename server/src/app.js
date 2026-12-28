import express from 'express';
import modulesRouter from './routes/modules.routes.js';
import assignmentsRouter from './routes/assignments.routes.js';
import revisionSessionsRouter from './routes/revisionSessions.routes.js';
import dashboardRouter from './routes/dashboard.routes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use('/api/modules', modulesRouter);
  app.use('/api/assignments', assignmentsRouter);
  app.use('/api/revision-sessions', revisionSessionsRouter);
  app.use('/api/dashboard', dashboardRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}