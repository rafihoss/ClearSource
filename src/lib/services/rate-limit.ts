const WINDOW_MS = 60_000;
const MAX_SUBMISSIONS_PER_WINDOW = 5;

type Bucket = {
  timestamps: number[];
};

declare global {
  var submissionRateLimiter: Map<string, Bucket> | undefined;
}

const store = globalThis.submissionRateLimiter ?? new Map<string, Bucket>();

if (!globalThis.submissionRateLimiter) {
  globalThis.submissionRateLimiter = store;
}

export function enforceSubmissionRateLimit(userId: string) {
  const now = Date.now();
  const bucket = store.get(userId) ?? { timestamps: [] };
  const fresh = bucket.timestamps.filter((value) => now - value < WINDOW_MS);

  if (fresh.length >= MAX_SUBMISSIONS_PER_WINDOW) {
    throw new Error("Too many submissions in a short period. Please wait a minute and try again.");
  }

  fresh.push(now);
  store.set(userId, { timestamps: fresh });
}
