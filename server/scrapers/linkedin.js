const { createPage, randomDelayBrowser } = require("../utils/browser.js");

class LinkedInScraper {
  async scrape({ jobTitle, location }) {
    const page = await createPage();

    try {
      console.log("🌐 Opening LinkedIn Jobs");

      const querytitle = jobTitle.toLowerCase().replace(/\s+/g, "-");
      const querylocation = location.toLowerCase().replace(/\s+/g, "-");

      const url = `https://www.linkedin.com/jobs/${querytitle}-jobs-${querylocation}?position=1&pageNum=0`;

      // 🔍 SEARCH URL
      await page.goto(url);

      await randomDelayBrowser(2000, 4000);

      const closeBtn = await page.$('button[aria-label="Dismiss"]');

      if (closeBtn) {
        console.log("🛑 Closing LinkedIn popup...");
        await closeBtn.click();

        await randomDelayBrowser(2000, 4000);
      }

      // 🔽 Scroll to load jobs
      for (let i = 0; i < 6; i++) {
        await page.evaluate(() => window.scrollBy(0, window.innerHeight));
        await randomDelayBrowser(1500, 2500);
      }

      // 🧠 Extract jobs
      const jobs = await page.evaluate(() => {
        const cards = document.querySelectorAll(".base-search-card");

        return Array.from(cards).map((card) => {
          const title = card
            .querySelector(".base-search-card__title")
            ?.innerText?.trim();

          const company = card
            .querySelector(".base-search-card__subtitle a")
            ?.innerText?.trim();

          const location = card
            .querySelector(".job-search-card__location")
            ?.innerText?.trim();

          const link = card.querySelector("a.base-card__full-link")?.href;

          const postedDate = card
            .querySelector("time")
            ?.getAttribute("datetime");

          return {
            title,
            company,
            location,
            applyLink: link,
            source: "LinkedIn",
            postedDate: postedDate || "Not specified",
          };
        });
      });

      // console.log(`🔗 LinkedIn: ${jobs.length} jobs scraped`);

      await page.close();

      // console.log(jobs);

      return jobs;
    } catch (error) {
      console.error("❌ LinkedIn Error:", error.message);
      await page.close();
      return [];
    }
  }
}

module.exports = LinkedInScraper;
