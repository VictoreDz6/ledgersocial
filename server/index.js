const express = require('express');
const cors = require('cors');
require('dotenv').config();

function createApp() {
  const app = express();
  const allowedOrigins = new Set(
    (process.env.CORS_ORIGINS || '')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  );

  app.disable('x-powered-by');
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
      // Requests without an Origin header are server-to-server or local health checks.
      if (!origin || allowedOrigins.has(origin)) return callback(null, true);
      return callback(null, false);
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    optionsSuccessStatus: 204,
  }));
  app.use(express.json({ limit: '16kb', strict: true }));

  app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'ledgersocial-api' });
  });

  // Financial endpoints are intentionally fail-closed. The previous implementation
  // generated fake transaction hashes and exposed every user's withdrawal records.
  // Re-enable only after authentication, authorization, durable ledgering, and a
  // reviewed custody/payment-provider integration are implemented.
  const financialFeatureDisabled = (req, res) => res.status(503).json({
    error: 'financial_operations_unavailable',
    message: 'Withdrawals are disabled until secure authentication and a verified payment or custody provider are configured.',
  });
  app.all(['/api/withdrawals', '/api/withdrawals/:id'], financialFeatureDisabled);

  app.use((req, res) => res.status(404).json({ error: 'not_found' }));
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err && (err.type === 'entity.too.large' || err.type === 'entity.parse.failed')) {
      return res.status(err.type === 'entity.too.large' ? 413 : 400).json({
        error: err.type === 'entity.too.large' ? 'payload_too_large' : 'invalid_json',
      });
    }
    return res.status(500).json({ error: 'internal_server_error' });
  });

  return app;
}

const app = createApp();
const port = Number(process.env.PORT || 3001);

if (require.main === module) {
  app.listen(port, () => console.log(`LedgerSocial API listening on port ${port}`));
}

module.exports = { app, createApp };
