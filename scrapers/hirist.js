const { createPage, randomDelayBrowser } = require("../utils/browser");

class HiristScraper {
  async scrape({ jobTitle, location, min_experience, max_experience }) {
    const page = await createPage();

    try {
      // ✅ URL format
      const jobSlug = jobTitle.trim().toLowerCase().replace(/\s+/g, "-");
      const locSlug = location.trim().replace(/\s+/g, "-");

      const url = `https://www.hirist.tech/search/${jobSlug}?loc=${locSlug}&minexp=${min_experience}&maxexp=${max_experience}`;

      console.log("🌐 Opening Hirist:", url);

      await page.goto(url, {
        waitUntil: "domcontentloaded",
        timeout: 30000,
      });

      await randomDelayBrowser(3000, 5000);

      // ✅ wait for jobs
      await page.waitForSelector(".joblist-card-v2", { timeout: 20000 });

      // 🔽 scroll (important for infinite scroll)
      for (let i = 0; i < 5; i++) {
        await page.evaluate(() => window.scrollBy(0, window.innerHeight));
        await randomDelayBrowser(1500, 2500);
      }

      // 🧠 extract jobs
      const jobs = await page.evaluate(() => {
        const jobCards = document.querySelectorAll(".joblist-card-v2");

        return Array.from(jobCards).map((card) => {
          const title = card
            .querySelector('[data-testid="job_title"]')
            ?.innerText?.trim();

          const experience = card
            .querySelector('[data-testid="job_experience"]')
            ?.innerText?.trim();

          const location = card
            .querySelector('[data-testid="job_location"]')
            ?.innerText?.trim();

          const postedDate = card
            .querySelector('[data-testid="job_posting_date"]')
            ?.innerText?.trim();

          const skills = Array.from(
            card.querySelectorAll('[data-testid^="job_tag_"]'),
          ).map((el) => el.innerText.trim());

          const relativeLink = card.querySelector("a")?.getAttribute("href");

          const link = relativeLink
            ? `https://www.hirist.tech${relativeLink}`
            : null;

          return {
            title,
            company: "Not specified", // ❗ Hirist list page me nahi deta
            location,
            experience,
            skills,
            applyLink: link,
            source: "Hirist",
            postedDate: postedDate || "Not specified",
          };
        });
      });

      // console.log(`🟢 Hirist: ${jobs.length} jobs scraped`);

      await page.close();

      return jobs;
    } catch (error) {
      console.error("❌ Hirist Error:", error.message);
      await page.close();
      return [];
    }
  }
}

module.exports = HiristScraper;
