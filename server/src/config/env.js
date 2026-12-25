import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const required = (k) => {
  if (!process.env[k]) {
    throw new Error(`Missing required environment variable ${k}. Copy .env.example to .env.`);
  }
  return process.env[k];
};

const parseOrigins = (raw) =>
  (raw || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter((o) => o && o !== '*');

const clientOrigins = parseOrigins(process.env.CLIENT_URL);
const nodeEnv = process.env.NODE_ENV || 'development';

if (nodeEnv === 'production' && !process.env.CLIENT_URL) {
  console.warn('Warning: CLIENT_URL is not set in production; defaulting CORS origin to http://localhost:5173.');
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: clientOrigins[0] || 'http://localhost:5173',
  clientOrigins,
  uploadDir: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads'),
  tempTeamPassword: () => required('TEMP_TEAM_PASSWORD'),
};
