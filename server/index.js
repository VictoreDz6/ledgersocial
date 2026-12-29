const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { rateLimit } = require('express-rate-limit');
const { randomBytes, createHash } = require('node:crypto');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const SESSION_COOKIE = 'ledger_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function createApp(options = {}) {
  const app = express();
  const pool = options.pool || require('./db/pool').pool;
  const dbConfigured = options.dbConfigured ?? Boolean(process.env.DATABASE_URL);
  const allowedOrigins = new Set(
    (process.env.CORS_ORIGINS || 'http://localhost:5173')
      .split(',').map((origin) => origin.trim()).filter(Boolean),
  );

  app.disable('x-powered-by');
  app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : false);
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
    next();
  });
  app.use(cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.has(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
    optionsSuccessStatus: 204,
  }));
  app.use(express.json({ limit: '16kb', strict: true }));
  app.use(cookieParser());

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'too_many_attempts' },
  });

  function requireDatabase(req, res, next) {
    if (!dbConfigured) return res.status(503).json({ error: 'database_not_configured' });
    return next();
  }

  function requireTrustedOrigin(req, res, next) {
    const origin = req.get('origin');
    if (origin && !allowedOrigins.has(origin)) {
      return res.status(403).json({ error: 'origin_not_allowed' });
    }
    return next();
  }

  async function loadSession(req, res, next) {
    try {
      const token = req.cookies[SESSION_COOKIE];
      if (!token || !dbConfigured) return res.status(401).json({ error: 'unauthorized' });
      const result = await pool.query(
        `SELECT s.id AS session_id, s.user_id, u.email, u.display_name
         FROM user_sessions s JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = $1 AND s.expires_at > NOW() AND s.revoked_at IS NULL
         LIMIT 1`,
        [hashToken(token)],
      );
      if (!result.rows.length) return res.status(401).json({ error: 'unauthorized' });
      req.auth = result.rows[0];
      return next();
    } catch (error) {
      return next(error);
    }
  }

  async function issueSession(userId, req, res) {
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
    await pool.query(
      `INSERT INTO user_sessions (user_id, token_hash, expires_at, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, hashToken(token), expiresAt, req.ip, req.get('user-agent') || null],
    );
    res.cookie(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/api',
      expires: expiresAt,
    });
  }

  app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'ledgersocial-api' });
  });

  // Readiness is distinct from liveness: verify a real PostgreSQL round trip.
  // Never return connection details or raw driver errors from this public endpoint.
  app.get('/api/ready', async (req, res) => {
    if (!dbConfigured) {
      return res.status(503).json({ status: 'not_ready', database: 'not_configured' });
    }
    try {
      await pool.query('SELECT 1');
      return res.status(200).json({ status: 'ready', database: 'connected' });
    } catch (error) {
      console.error('Database readiness check failed');
      return res.status(503).json({ status: 'not_ready', database: 'unavailable' });
    }
  });

  app.post('/api/auth/register', authLimiter, requireTrustedOrigin, requireDatabase, async (req, res, next) => {
    try {
      const email = normalizeEmail(req.body?.email);
      const password = String(req.body?.password || '');
      const displayName = String(req.body?.displayName || '').trim();
      if (!EMAIL_PATTERN.test(email) || email.length > 254) {
        return res.status(400).json({ error: 'invalid_email' });
      }
      if (password.length < 12 || password.length > 128) {
        return res.status(400).json({ error: 'password_policy' });
      }
      if (displayName.length > 60) return res.status(400).json({ error: 'invalid_display_name' });

      const passwordHash = await bcrypt.hash(password, 12);
      const result = await pool.query(
        `INSERT INTO users (email, password_hash, display_name)
         VALUES ($1, $2, $3)
         RETURNING id, email, display_name, created_at`,
        [email, passwordHash, displayName || null],
      );
      const user = result.rows[0];
      await issueSession(user.id, req, res);
      return res.status(201).json({ user });
    } catch (error) {
      if (error.code === '23505') return res.status(409).json({ error: 'email_already_registered' });
      return next(error);
    }
  });

  app.post('/api/auth/login', authLimiter, requireTrustedOrigin, requireDatabase, async (req, res, next) => {
    try {
      const email = normalizeEmail(req.body?.email);
      const password = String(req.body?.password || '');
      if (!EMAIL_PATTERN.test(email) || password.length > 128) {
        return res.status(401).json({ error: 'invalid_credentials' });
      }
      const result = await pool.query(
        'SELECT id, email, display_name, password_hash FROM users WHERE email = $1 LIMIT 1',
        [email],
      );
      const user = result.rows[0];
      const valid = user ? await bcrypt.compare(password, user.password_hash) : false;
      if (!valid) return res.status(401).json({ error: 'invalid_credentials' });
      await issueSession(user.id, req, res);
      return res.status(200).json({
        user: { id: user.id, email: user.email, display_name: user.display_name },
      });
    } catch (error) {
      return next(error);
    }
  });

  app.get('/api/auth/me', requireDatabase, loadSession, (req, res) => {
    res.status(200).json({
      user: {
        id: req.auth.user_id,
        email: req.auth.email,
        display_name: req.auth.display_name,
      },
    });
  });

  app.post('/api/auth/logout', requireTrustedOrigin, requireDatabase, async (req, res, next) => {
    try {
      const token = req.cookies[SESSION_COOKIE];
      if (token) {
        await pool.query(
          'UPDATE user_sessions SET revoked_at = NOW() WHERE token_hash = $1 AND revoked_at IS NULL',
          [hashToken(token)],
        );
      }
      res.clearCookie(SESSION_COOKIE, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/api',
      });
      return res.status(204).end();
    } catch (error) {
      return next(error);
    }
  });

  // Real money movement stays disabled until custody/payment integration and
  // audited ledger posting are implemented and reviewed.
  const financialFeatureDisabled = (req, res) => res.status(503).json({
    error: 'financial_operations_unavailable',
    message: 'Deposits, withdrawals, trading, and staking are not enabled.',
  });
  app.all(['/api/withdrawals', '/api/withdrawals/:id', '/api/deposits', '/api/trades', '/api/staking'], financialFeatureDisabled);

  app.use((req, res) => res.status(404).json({ error: 'not_found' }));
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err && (err.type === 'entity.too.large' || err.type === 'entity.parse.failed')) {
      return res.status(err.type === 'entity.too.large' ? 413 : 400).json({
        error: err.type === 'entity.too.large' ? 'payload_too_large' : 'invalid_json',
      });
    }
    if (process.env.NODE_ENV !== 'test') console.error('API request failed:', err.message);
    return res.status(500).json({ error: 'internal_server_error' });
  });

  return app;
}

const app = createApp();
const port = Number(process.env.PORT || 3001);
if (require.main === module) {
  app.listen(port, () => console.log(`LedgerSocial API listening on port ${port}`));
}
module.exports = { app, createApp, hashToken, normalizeEmail };
