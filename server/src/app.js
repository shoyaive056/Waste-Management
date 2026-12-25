import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { errorHandler, notFound } from './middleware/error.js';
import routes from './routes/index.js';
import { AppError } from './utils/AppError.js';

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })); // secure headers; allow the client to show /uploads images

const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser clients (curl, server health checks, automated tests) without an Origin header.
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/+$/, '');
    if (env.clientOrigins.includes(normalized)) {
      return callback(null, true);
    }
    return callback(new AppError(403, 'Origin not allowed by CORS policy.'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '100kb' }));
app.use('/uploads', express.static(env.uploadDir, { index: false, dotfiles: 'deny' }));

app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);
export default app;
