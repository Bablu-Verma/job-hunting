const { createPage, randomDelayBrowser } = require("../utils/browser");

class NaukriScraper {
  async scrape({ jobTitle, location, experience }) {
    const page = await createPage();

    try {
      const url = `https://www.naukri.com/${jobTitle
        .toLowerCase()
        .replace(
          /\s+/g,
          "-",
        )}-jobs-in-${location.toLowerCase()}?k=${encodeURIComponent(jobTitle)}&l=${encodeURIComponent(location)}&experience=${experience}`;

      console.log("🌐 Opening Naukri:", url);

      await page.goto(url, {
        waitUntil: "domcontentloaded",
        timeout: 30000,
      });

      await randomDelayBrowser(3000, 5000);

      // 🔥 Scroll for lazy loading
      for (let i = 0; i < 3; i++) {
        await page.evaluate(() => window.scrollBy(0, window.innerHeight));
        await randomDelayBrowser(1500, 2500);
      }

      // 🧠 Extract jobs
      const jobs = await page.evaluate(() => {
        const jobCards = document.querySelectorAll(".srp-jobtuple-wrapper");

        return Array.from(jobCards).map((card) => {
          const title = card.querySelector("h2 a.title")?.innerText;
          const company = card.querySelector(".comp-name")?.innerText;
          const location = card.querySelector(".locWdth")?.innerText;
          const experience = card.querySelector(".expwdth")?.innerText;
          const link = card.querySelector("h2 a.title")?.href;
          const postedDate = card.querySelector(".job-post-day")?.innerText;

          return {
            title,
            company,
            location,
            experience: experience || "Not specified",

            applyLink: link,
            source: "Naukri",
            postedDate: postedDate || "Not specified",
            salary: "Not disclosed",
          };
        });
      });

      console.log(`🟣 Naukri: ${jobs.length} jobs scraped`);

      await page.close();

      return jobs.filter((job) => job.title && job.company);
    } catch (error) {
      console.error("❌ Naukri Error:", error.message);
      await page.close();
      return [];
    }
  }
}

module.exports = NaukriScraper;
