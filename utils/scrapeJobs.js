const pLimit = require("p-limit").default;

const { filterJobs } = require("../helpers/helpers.js");
const { scrapers } = require("../scrapers/scrapers.js");
const { withTimeout, retry, deduplicateJobs } = require("../utils/utils.js");

// 🧠 Cache with TTL
const cache = new Map();
const CACHE_TTL = 1000 * 60 * 5;

// 🚀 MAIN FUNCTION
async function scrapeJobs(input) {
  const startTime = Date.now();

  const { jobTitle, location, experience } = input;

  // 🧠 Cache check
  const cacheKey = JSON.stringify(input);
  const cached = cache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    console.log("⚡ Cache hit");
    return cached.data;
  }

  const limit = pLimit(3);

  const scraperPromises = scrapers
    .filter((s) => s.active !== false)
    .map(({ name, scraper }) =>
      limit(async () => {
        try {
          console.log(`🔍 ${name} scraping...`);

          const jobs = await retry(() =>
            withTimeout(
              scraper.scrape({
                jobTitle,
                location,
                experience,
              }),
              20000,
            ),
          );

          console.log(`✅ ${name}: ${jobs.length}`);
          return jobs;
        } catch (err) {
          console.error(`❌ ${name}:`, err.message);
          return [];
        }
      }),
    );

  const results = await Promise.allSettled(scraperPromises);

  let allJobs = results
    .filter((r) => r.status === "fulfilled")
    .flatMap((r) => r.value);

  // 🧹 Deduplicate
  allJobs = deduplicateJobs(allJobs);

  // 🎯 Filter
  const filteredJobs = filterJobs(allJobs);

  const response = {
    success: true,
    totalJobs: filteredJobs.length,
    jobs: filteredJobs,
    meta: {
      scraped: allJobs.length,
      timeTaken: `${Date.now() - startTime}ms`,
    },
  };

  // 💾 Cache save
  cache.set(cacheKey, {
    data: response,
    timestamp: Date.now(),
  });

  return response;
}

module.exports = { scrapeJobs };
