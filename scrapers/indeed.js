const { createPage, randomDelayBrowser } = require("../utils/browser.js");

class IndeedScraper {
  async scrape({ jobTitle, location }) {
    const page = await createPage();

    try {
      const url = `https://in.indeed.com/jobs?q=${encodeURIComponent(jobTitle)}&l=${encodeURIComponent(location)}&from=searchOn`;

      console.log("🌐 Opening Indeed:", url);

      await page.goto(url, {
        waitUntil: "domcontentloaded",
        timeout: 30000,
      });

      await randomDelayBrowser(3000, 5000);

      // 🔥 Scroll to load more jobs
      for (let i = 0; i < 4; i++) {
        await page.evaluate(() => window.scrollBy(0, window.innerHeight));
        await randomDelayBrowser(1500, 2500);
      }

      // ❌ Close popup if exists (Indeed login/email popup)
      await page.evaluate(() => {
        const btn = document.querySelector('[aria-label="close"]');
        if (btn) btn.click();
      });

      const jobs = await page.evaluate(() => {
        const jobCards = document.querySelectorAll(".cardOutline");

        return Array.from(jobCards).map((card) => {
          const title = card.querySelector("h2.jobTitle span")?.innerText;
          const company = card.querySelector(
            '[data-testid="company-name"]',
          )?.innerText;
          const location = card.querySelector(
            '[data-testid="text-location"]',
          )?.innerText;

          const link = card.querySelector("h2 a")?.href;
          const date = card.querySelector(".date")?.innerText;
          const salary = card.querySelector(".salary-snippet")?.innerText;

          return {
            title,
            company,
            location,
            experience: "Not specified",
            applyLink: link,
            source: "Indeed",
            postedDate: date || "Not specified",
            salary: salary || "Not disclosed",
          };
        });
      });

      console.log(`🟦 Indeed: ${jobs.length} jobs scraped`);

      await page.close();

      console.log(jobs);

      return jobs.filter((job) => job.title && job.company);
    } catch (error) {
      console.error("❌ Indeed Error:", error.message);
      await page.close();
      return [];
    }
  }
}

module.exports = IndeedScraper;
