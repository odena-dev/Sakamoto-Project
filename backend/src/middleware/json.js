import express from 'express';

// Preserve exact, uncompressed webhook bytes before JSON decoding. No route is mounted yet.
export const jsonBody = express.json({
  limit: '100kb',
  inflate: false,
  verify(req, res, buffer) {
    if (req.originalUrl.split('?')[0] === '/api/webhooks/paystack') req.rawBody = Buffer.from(buffer);
  },
});
