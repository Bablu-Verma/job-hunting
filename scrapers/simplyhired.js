const { createPage, randomDelayBrowser } = require("../utils/browser");

class SimplyHiredScraper {
  async scrape({ jobTitle, location }) {
    const page = await createPage();

    try {
      const url = `https://www.simplyhired.co.in/search?q=${encodeURIComponent(
        jobTitle,
      )}&l=${encodeURIComponent(location)}`;

      console.log("🌐 Opening SimplyHired:", url);

      await page.goto(url, {
        waitUntil: "domcontentloaded",
        timeout: 30000,
      });

      await randomDelayBrowser(3000, 5000);

      // 🔥 Wait for jobs
      await page.waitForSelector("#job-list", { timeout: 20000 });

      // 🔥 Scroll
      for (let i = 0; i < 3; i++) {
        await page.evaluate(() => window.scrollBy(0, window.innerHeight));
        await randomDelayBrowser(1500, 2500);
      }

      // 🧠 Extract jobs
      const jobs = await page.evaluate(() => {
        const jobCards = document.querySelectorAll(
          '[data-testid="searchSerpJob"]',
        );

        return Array.from(jobCards).map((card) => {
          const title = card.querySelector(
            '[data-testid="searchSerpJobTitle"] a',
          )?.innerText;

          const company = card.querySelector(
            '[data-testid="companyName"]',
          )?.innerText;

          const location = card.querySelector(
            '[data-testid="searchSerpJobLocation"]',
          )?.innerText;

          const link = card
            .querySelector('[data-testid="searchSerpJobTitle"] a')
            ?.getAttribute("href");

          const salary = card.querySelector(
            '[data-testid^="salaryChip"]',
          )?.innerText;

          return {
            title,
            company,
            location,
            experience: "Not specified",
            skills: title, // fallback
            applyLink: link ? `https://www.simplyhired.co.in${link}` : null,
            source: "SimplyHired",
            postedDate: "Not specified",
            salary: salary || "Not disclosed",
          };
        });
      });

      console.log(`🟢 SimplyHired: ${jobs.length} jobs scraped`);

      await page.close();

      return jobs.filter((job) => job.title && job.company);
    } catch (error) {
      console.error("❌ SimplyHired Error:", error.message);
      await page.close();
      return [];
    }
  }
}

module.exports = SimplyHiredScraper;
