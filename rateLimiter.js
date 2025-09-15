export function tokenBucketRateLimiter(opts) {
    const {
        tokensPerInterval,
        intervalMs,
        bucketSize,
        keyGenerator = (req) =>
            req.ip || (req.headers["x-forwarded-for"] || "anon").toString(),
    } = opts;


const buckets = new Map();

// calculating refill rate 
const tokenPerMs = tokensPerInterval / intervalMs;

return function (req, res, next) {
    try {
        const key = keyGenerator(req);
        const now = Date.now();

        const bucket = buckets.get(key) || {
            tokens: bucketSize,
            lastRefill: now,
        };

        const elapsed = now - bucket.lastRefill;
        const refill = elapsed * tokenPerMs;

        bucket.tokens = Math.min(bucketSize, bucket.tokens + refill);
        bucket.lastRefill = now;

        console.log("before", bucket)

        if (bucket.tokens >=1) {
            //Consume a token and allow the request
            bucket.tokens-= 1;
            console.log("after", bucket)
            buckets.set(key, bucket);


            // Optional Headers
            res.setHeader("X-RateLimit-Limit", String(bucketSize));
            res.setHeader("X-RateLimit-Remaining", String(Math.floor(bucket.tokens)));
            const secondsToFull = Math.max(0, (bucketSize - bucket.tokens) / (tokensPerInterval / (intervalMs / 1000)));
            res.setHeader("X-RateLimit-Reset", secondsToFull.toFixed(0));

            return next();
        } else {
            res.setHeader("Retry-After", "1");
            return res.status(429).json({ error: "Too many requests" });
        }
    } catch (err) {
        console.error("Rate limiter error:", err);
        return next();
    }
};

}