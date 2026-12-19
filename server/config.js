import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const config = {
  port: Number.parseInt(process.env.API_PORT || '4000', 10),
  jwtSecret: process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex'),
  pg: {
    host: process.env.PGHOST || '127.0.0.1',
    port: Number.parseInt(process.env.PGPORT || '5432', 10),
    user: process.env.PGUSER || 'postgres',
    password: String(process.env.PGPASSWORD ?? ''),
    database: process.env.PGDATABASE || 'digital_vyapari',
  },
};

export const usingEphemeralSecret = !process.env.JWT_SECRET;
