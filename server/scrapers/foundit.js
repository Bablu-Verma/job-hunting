const { createPage, randomDelayBrowser } = require("../utils/browser");

class FounditScraper {
  async scrape({ jobTitle, location, min_experience, max_experience }) {
    const page = await createPage();

    const jobSlug = jobTitle.trim().toLowerCase().replace(/\s+/g, "-");
    const locationSlug = location.trim().toLowerCase().replace(/\s+/g, "-");

    try {
      const url = `https://www.foundit.in/search/${jobSlug}-jobs-in-${locationSlug}?start=${1}&limit=${20}&query=${jobSlug}&location=${locationSlug}&queryDerived=true&experienceRanges=${encodeURIComponent(min_experience)}~${encodeURIComponent(max_experience)}`;

      console.log("🌐 Opening Foundit:", url);

      await page.goto(url, {
        waitUntil: "domcontentloaded",
        timeout: 30000,
      });

      await randomDelayBrowser(3000, 5000);

      // ✅ Wait for job cards
      await page.waitForSelector(".jobCardWrapper", { timeout: 20000 });

      // 🔽 Scroll to load more jobs
      for (let i = 0; i < 5; i++) {
        await page.evaluate(() => {
          window.scrollBy(0, window.innerHeight);
        });
        await randomDelayBrowser(1500, 3000);
      }

      // 🧠 Extract job data
      const jobs = await page.evaluate(() => {
        const jobCards = document.querySelectorAll(".jobCardWrapper");

        return Array.from(jobCards).map((card) => {
          const title = card
            .querySelector(".jobCardTitle a")
            ?.innerText?.trim();

          const company = card
            .querySelector(".jobCardCompany")
            ?.innerText?.trim();

          const location = card
            .querySelector(".jobCardLocation label")
            ?.innerText?.trim();

          const experience = card
            .querySelector(".jobCardExperience label")
            ?.innerText?.trim();

          const link = card.querySelector(".jobCardTitle a")?.href;

          const postedDate = card
            .querySelector(".text-fontColor-content-tertiary")
            ?.innerText?.trim();

          const tags = Array.from(
            card.querySelectorAll(".bg-jobTagColor span"),
          ).map((el) => el.innerText.trim());

          return {
            title,
            company,
            location,
            experience,
            applyLink: link,
            source: "Foundit",
            posted_date: postedDate || "Not specified",
            tags,
          };
        });
      });

      console.log(`🟢 Foundit: ${jobs.length} jobs scraped`);

      await page.close();

      // ✅ Clean data
      return jobs;
    } catch (error) {
      console.error("❌ Foundit Error:", error.message);
      await page.close();
      return [];
    }
  }
}

module.exports = FounditScraper;
