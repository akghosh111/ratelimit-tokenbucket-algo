import express from 'express';
import { tokenBucketRateLimiter } from './rateLimiter.js';

const app = express();

app.use(
    tokenBucketRateLimiter({
        tokensPerInterval : 5,
        intervalMs: 10_000,
        bucketSize: 10,
    })
);

app.get('/api/hello', (req, res) => {
  res.json({ ok: true, message: "Hello, world!"});
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Rate-limited API running at http://localhost:${port}`);
});
