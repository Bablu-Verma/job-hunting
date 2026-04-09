// const { createPage, randomDelayBrowser } = require("../utils/browser.js");

// class LinkedInScraper {
//   async scrape({ jobTitle, location }) {
//     const page = await createPage();

//     try {
//       const url = `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(jobTitle)}&location=${encodeURIComponent(location)}&geoId=&trk=public_jobs_jobs-search-bar_search-submit`;

//       console.log("🌐 Opening LinkedIn:", url);

//       await page.goto(url, {
//         waitUntil: "domcontentloaded",
//         timeout: 30000,
//       });

//       await randomDelayBrowser(3000, 5000);

//       // Scroll to load jobs
//       for (let i = 0; i < 5; i++) {
//         await page.evaluate(() => window.scrollBy(0, window.innerHeight));
//         await randomDelayBrowser(1500, 2500);
//       }

//       // Extract jobs
//       const jobs = await page.evaluate(() => {
//         const jobCards = document.querySelectorAll(".base-card");

//         return Array.from(jobCards).map((card) => {
//           const title = card.querySelector(
//             ".base-search-card__title",
//           )?.innerText;
//           const company = card.querySelector(
//             ".base-search-card__subtitle",
//           )?.innerText;
//           const location = card.querySelector(
//             ".job-search-card__location",
//           )?.innerText;
//           const link = card.querySelector("a")?.href;
//           const date = card.querySelector("time")?.getAttribute("datetime");

//           return {
//             title,
//             company,
//             location,
//             experience: "Not specified",

//             applyLink: link,
//             source: "LinkedIn",
//             postedDate: date,
//           };
//         });
//       });

//       console.log(`🔗 LinkedIn: ${jobs.length} jobs scraped`);

//       await page.close();

//       return jobs.filter((job) => job.title && job.company);
//     } catch (error) {
//       console.error("❌ LinkedIn Error:", error.message);
//       await page.close();
//       return [];
//     }
//   }
// }

// module.exports = LinkedInScraper;

const { createPage, randomDelayBrowser } = require("../utils/browser.js");

class LinkedInScraper {
  async scrape({ jobTitle, location }) {
    const page = await createPage();

    try {
      console.log("🌐 Opening LinkedIn Jobs");

      await page.goto("https://www.linkedin.com/jobs/search", {
        waitUntil: "domcontentloaded",
        timeout: 30000,
      });

      await randomDelayBrowser(3000, 5000);

      const btn = await page.$('button[aria-label="Dismiss"]');
      if (btn) {
        await btn.click();
        console.log("❌ Popup closed");
      }

      // 🔍 Find search inputs (stable selectors)
      const keywordInput = await page.waitForSelector(
        'input[placeholder="Title, skill, or company"]',
        { timeout: 10000 },
      );

      const locationInput = await page.waitForSelector(
        'input[placeholder="City, state, or zip code"]',
        { timeout: 10000 },
      );

      // 🧹 Clear fields
      await keywordInput.click({ clickCount: 3 });
      await keywordInput.press("Backspace");

      await locationInput.click({ clickCount: 3 });
      await locationInput.press("Backspace");

      // ✍️ Type values
      await keywordInput.type(jobTitle, { delay: 100 });
      await locationInput.type(location, { delay: 100 });

      await randomDelayBrowser(1000, 2000);

      // ⏎ Press Enter
      await page.keyboard.press("Enter");

      // Wait for results
      await page.waitForSelector(".base-card", { timeout: 15000 });

      // Scroll
      for (let i = 0; i < 5; i++) {
        await page.evaluate(() => window.scrollBy(0, window.innerHeight));
        await randomDelayBrowser(1500, 2500);
      }

      // Extract jobs
      const jobs = await page.evaluate(() => {
        const jobCards = document.querySelectorAll(".base-card");

        return Array.from(jobCards).map((card) => {
          const title = card.querySelector(
            ".base-search-card__title",
          )?.innerText;
          const company = card.querySelector(
            ".base-search-card__subtitle",
          )?.innerText;
          const location = card.querySelector(
            ".job-search-card__location",
          )?.innerText;
          const link = card.querySelector("a")?.href;
          const date = card.querySelector("time")?.getAttribute("datetime");

          return {
            title,
            company,
            location,
            experience: "Not specified",

            applyLink: link,
            source: "LinkedIn",
            postedDate: date,
          };
        });
      });

      console.log(`🔗 LinkedIn: ${jobs.length} jobs scraped`);

      await page.close();

      return jobs.filter((job) => job.title && job.company);
    } catch (error) {
      console.error("❌ LinkedIn Error:", error.message);
      await page.close();
      return [];
    }
  }
}

module.exports = LinkedInScraper;
