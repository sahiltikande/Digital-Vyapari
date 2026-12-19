import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { createToken, hashPassword, verifyPassword, verifyToken } from './auth.js';
import { config, usingEphemeralSecret } from './config.js';
import { describeDbError, initDatabase, pool } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors());
app.use(express.json());

let dbReady = false;
let dbError = null;
let dbConnecting = null;
let lastDbAttempt = 0;
const DB_RETRY_MS = 3_000;

// Connects (or reconnects) to PostgreSQL. Never rejects: failures are kept in
// dbError as a readable explanation.
function connectDatabase() {
  lastDbAttempt = Date.now();
  dbConnecting = initDatabase()
    .then(() => {
      dbReady = true;
      dbError = null;
    })
    .catch((err) => {
      dbReady = false;
      dbError = describeDbError(err);
      console.error('[DB] Connection failed:', err.message || String(err));
      console.error(`[DB] ${dbError}`);
    })
    .finally(() => {
      dbConnecting = null;
    });
  return dbConnecting;
}

// If PostgreSQL was down when the API started, try again on the next request
// (at most every few seconds) instead of staying offline until a restart.
async function ensureDb() {
  if (dbReady) return;
  if (dbConnecting) {
    await dbConnecting;
  } else if (Date.now() - lastDbAttempt >= DB_RETRY_MS) {
    await connectDatabase();
  }
}

function mapUserRow(row) {
  return {
    id: row.id,
    uid: row.uid,
    name: row.name,
    email: row.email,
    mobile: row.mobile,
    address: row.address,
    role: row.role,
    createdAt: row.created_at ? new Date(row.created_at).getTime() : 0,
  };
}

function mapMaterialRow(row) {
  return {
    key: String(row.id),
    id: row.id,
    type: row.material_type,
    material: row.material,
    quantity: Number(row.quantity),
    rate: Number(row.rate),
    finalPrice: Number(row.final_price),
    timestamp: row.created_at ? new Date(row.created_at).getTime() : 0,
    farmerName: row.name || 'Unknown',
    email: row.email || '',
    address: row.address || '',
    status: row.status || 'active',
  };
}

function mapOrderRow(row) {
  return {
    key: String(row.id),
    id: row.id,
    name: row.customer_name,
    address: row.address,
    material: row.material,
    type: row.type,
    listingKey: row.listing_id != null ? String(row.listing_id) : '',
    quantity: Number(row.quantity),
    rate: Number(row.rate),
    total: Number(row.total),
    timestamp: row.placed_at ? new Date(row.placed_at).getTime() : 0,
    status: row.status || 'pending',
  };
}

async function requireDb(_req, res, next) {
  await ensureDb();
  if (!dbReady) {
    return res.status(503).json({
      error: dbError
        ? `Database not connected. ${dbError}`
        : 'The database is still starting. Please try again in a moment.',
      code: 'DB_UNAVAILABLE',
    });
  }
  return next();
}

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Session expired. Please sign in again.' });
  }
  try {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [payload.sub]);
    if (result.rowCount === 0) {
      return res.status(401).json({ error: 'Account not found. Please sign in again.' });
    }
    req.user = mapUserRow(result.rows[0]);
    return next();
  } catch (err) {
    console.error('[Auth] User lookup failed:', err.message);
    return res.status(500).json({ error: 'Could not verify your session.' });
  }
}

// ── Health ───────────────────────────────────────────────────────────────

app.get('/api/health', async (_req, res) => {
  await ensureDb();
  if (!dbReady) {
    return res.status(503).json({
      ok: false,
      database: config.pg.database,
      host: config.pg.host,
      port: config.pg.port,
      error: dbError || 'Database not initialized',
    });
  }
  try {
    await pool.query('SELECT 1');
    return res.json({
      ok: true,
      database: config.pg.database,
      host: config.pg.host,
      port: config.pg.port,
    });
  } catch (err) {
    return res.status(503).json({ ok: false, error: err.message });
  }
});

// ── Auth ─────────────────────────────────────────────────────────────────

app.post('/api/auth/register', requireDb, async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const mobile = String(req.body?.mobile || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const address = String(req.body?.address || '').trim();
  const role = String(req.body?.role || '').trim();

  if (!name) return res.status(400).json({ error: 'Full name is required.' });
  if (!/^\d{10}$/.test(mobile)) return res.status(400).json({ error: 'Mobile must be 10 digits.' });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  if (!address) return res.status(400).json({ error: 'Address is required.' });
  if (role !== 'Vyapari' && role !== 'Shopkeeper') {
    return res.status(400).json({ error: 'Role must be Vyapari or Shopkeeper.' });
  }

  try {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rowCount > 0) {
      return res.status(409).json({ error: 'This email is already registered.' });
    }

    const uid = crypto.randomUUID();
    const passwordHash = hashPassword(password);
    const inserted = await pool.query(
      `INSERT INTO users (uid, name, email, mobile, address, role, password_hash)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [uid, name, email, mobile, address, role, passwordHash],
    );
    return res.status(201).json({ user: mapUserRow(inserted.rows[0]) });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'This email is already registered.' });
    }
    console.error('[Auth] Register failed:', err.message);
    return res.status(500).json({ error: 'Could not create account. Please try again.' });
  }
});

app.post('/api/auth/login', requireDb, async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const expectedRole = String(req.body?.expectedRole || '').trim();

  if (!email || !password) {
    return res.status(400).json({ error: 'Enter your email and password.' });
  }

  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rowCount === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const row = result.rows[0];
    if (!verifyPassword(password, row.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (expectedRole && row.role.toLowerCase() !== expectedRole.toLowerCase()) {
      return res.status(403).json({
        error: `This account is registered as ${row.role}. Please go back and select "I'm a ${row.role}".`,
      });
    }

    const user = mapUserRow(row);
    const token = createToken(user);
    return res.json({ token, user });
  } catch (err) {
    console.error('[Auth] Login failed:', err.message);
    return res.status(500).json({ error: 'Could not sign in. Please try again.' });
  }
});

app.get('/api/auth/me', requireDb, requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// ── Materials / Inventory ────────────────────────────────────────────────

app.get('/api/materials', requireDb, requireAuth, async (_req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM farmer_data ORDER BY created_at DESC, id DESC',
    );
    return res.json(result.rows.map(mapMaterialRow));
  } catch (err) {
    console.error('[Materials] Fetch failed:', err.message);
    return res.status(500).json({ error: 'Could not load inventory.' });
  }
});

app.post('/api/materials', requireDb, requireAuth, async (req, res) => {
  if (req.user.role !== 'Vyapari') {
    return res.status(403).json({ error: 'Only Vyapari accounts can add supply entries.' });
  }

  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim() || null;
  const address = String(req.body?.address || '').trim() || null;
  const type = String(req.body?.type || '').trim();
  const material = String(req.body?.material || '').trim().toLowerCase();
  const quantity = Number(req.body?.quantity);
  const rate = Number(req.body?.rate);

  if (!name) return res.status(400).json({ error: "Enter the farmer's name." });
  if (!type) return res.status(400).json({ error: 'Choose a category.' });
  if (!material) return res.status(400).json({ error: 'Enter the produce name.' });
  if (!Number.isFinite(quantity) || quantity <= 0) {
    return res.status(400).json({ error: 'Quantity must be more than 0.' });
  }
  if (!Number.isFinite(rate) || rate <= 0) {
    return res.status(400).json({ error: 'Rate must be more than 0.' });
  }

  try {
    const inserted = await pool.query(
      `INSERT INTO farmer_data (name, email, address, material_type, material, quantity, rate, status, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'active', $8)
       RETURNING *`,
      [name, email, address, type, material, quantity, rate, req.user.id],
    );
    return res.status(201).json(mapMaterialRow(inserted.rows[0]));
  } catch (err) {
    console.error('[Materials] Create failed:', err.message);
    return res.status(500).json({ error: 'Could not save the entry.' });
  }
});

// ── Orders ───────────────────────────────────────────────────────────────

app.get('/api/orders', requireDb, requireAuth, async (req, res) => {
  try {
    const result =
      req.user.role === 'Vyapari'
        ? await pool.query('SELECT * FROM orders ORDER BY placed_at DESC, id DESC')
        : await pool.query(
            'SELECT * FROM orders WHERE placed_by = $1 ORDER BY placed_at DESC, id DESC',
            [req.user.id],
          );
    return res.json(result.rows.map(mapOrderRow));
  } catch (err) {
    console.error('[Orders] Fetch failed:', err.message);
    return res.status(500).json({ error: 'Could not load orders.' });
  }
});

app.post('/api/orders', requireDb, requireAuth, async (req, res) => {
  const customerName = String(req.body?.customerName || '').trim();
  const address = String(req.body?.address || '').trim();
  const listingId = Number.parseInt(req.body?.listingKey, 10);
  const qty = Number.parseInt(req.body?.quantity, 10);

  if (!customerName) return res.status(400).json({ error: 'Enter your name.' });
  if (!address) return res.status(400).json({ error: 'Enter a delivery address.' });
  if (!Number.isInteger(listingId) || listingId <= 0) {
    return res.status(400).json({ error: 'Invalid listing selected.' });
  }
  if (!Number.isInteger(qty) || qty <= 0) {
    return res.status(400).json({ error: 'Quantity must be greater than zero.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const listingRes = await client.query(
      'SELECT * FROM farmer_data WHERE id = $1 FOR UPDATE',
      [listingId],
    );
    if (listingRes.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'This listing is no longer available.' });
    }

    const listing = listingRes.rows[0];
    const available = Number(listing.quantity);
    if (available < qty) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: `Only ${Math.floor(available)} kg left in stock.` });
    }

    const remaining = available - qty;
    let savedListingId = listing.id;

    // Insert order before possibly deleting sold-out listing so listing_id FK stays valid when remaining > 0
    const orderRes = await client.query(
      `INSERT INTO orders (customer_name, address, material, type, listing_id, quantity, rate, status, placed_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending', $8)
       RETURNING *`,
      [
        customerName,
        address,
        listing.material,
        listing.material_type,
        savedListingId,
        qty,
        Number(listing.rate),
        req.user.id,
      ],
    );

    if (remaining <= 0) {
      // FK is ON DELETE SET NULL, so the order record remains intact
      await client.query('DELETE FROM farmer_data WHERE id = $1', [listing.id]);
    } else {
      await client.query('UPDATE farmer_data SET quantity = $1 WHERE id = $2', [
        remaining,
        listing.id,
      ]);
    }

    await client.query('COMMIT');
    return res.status(201).json(mapOrderRow(orderRes.rows[0]));
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('[Orders] Place failed:', err.message);
    return res.status(500).json({ error: 'Could not place order. Please try again.' });
  } finally {
    client.release();
  }
});

app.patch('/api/orders/:id/status', requireDb, requireAuth, async (req, res) => {
  if (req.user.role !== 'Vyapari') {
    return res.status(403).json({ error: 'Only Vyapari accounts can update order status.' });
  }
  const orderId = Number.parseInt(req.params.id, 10);
  const status = String(req.body?.status || '').trim().toLowerCase();
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return res.status(400).json({ error: 'Invalid order ID.' });
  }
  if (!['pending', 'completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }

  try {
    const updated = await pool.query(
      'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
      [status, orderId],
    );
    if (updated.rowCount === 0) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    return res.json(mapOrderRow(updated.rows[0]));
  } catch (err) {
    console.error('[Orders] Status update failed:', err.message);
    return res.status(500).json({ error: 'Could not update order status.' });
  }
});

// Serve production build if present
const distDir = path.resolve(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

async function start() {
  if (usingEphemeralSecret) {
    console.warn('[API] JWT_SECRET not set in .env; using an ephemeral secret for this session.');
  }
  await connectDatabase();

  app.listen(config.port, '127.0.0.1', () => {
    console.log(`[API] Digital Vyapari server listening on http://127.0.0.1:${config.port}`);
  });
}

start();
