// ──────────────────────────────────────────────
// Vercel Serverless Entry Point
// ──────────────────────────────────────────────
// This file imports the Express app from server.js
// and exports it as a Vercel serverless function.
// Vercel automatically handles the request/response lifecycle.

const app = require('../server');

module.exports = app;
