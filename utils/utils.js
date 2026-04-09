function withTimeout(promise, ms = 15000) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Timeout")), ms),
    ),
  ]);
}

// 🧹 Deduplicate jobs
function deduplicateJobs(jobs) {
  const seen = new Set();

  return jobs.filter((job) => {
    const key = `${job.title}-${job.company}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// 🔁 Retry function
async function retry(fn, retries = 2, delay = 2000) {
  try {
    return await fn();
  } catch (err) {
    if (retries === 0) throw err;

    console.log(`🔁 Retrying... (${retries})`);
    await new Promise((res) => setTimeout(res, delay));

    return retry(fn, retries - 1, delay);
  }
}
module.exports = { withTimeout, retry, deduplicateJobs };
