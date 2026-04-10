const { createPage, randomDelayBrowser } = require("../utils/browser");

class ShineScraper {
  async scrape({ jobTitle, location }) {
    const page = await createPage();

    try {
      // ✅ URL format (same as Shine)
      const querySlug = jobTitle.toLowerCase().replace(/\s+/g, "-");
      const queryEncoded = encodeURIComponent(jobTitle);

      const url = `https://www.shine.com/job-search/${querySlug}-jobs-in-${location}?q=${querySlug}&qActual=${queryEncoded}&loc=${encodeURIComponent(location)}`;

      console.log("🌐 Opening Shine:", url);

      await page.goto(url, {
        waitUntil: "domcontentloaded",
        timeout: 30000,
      });

      await randomDelayBrowser(3000, 5000);

      // ✅ wait for jobs
      await page.waitForSelector(".jdbigCard", { timeout: 20000 });

      // 🔽 scroll
      for (let i = 0; i < 4; i++) {
        await page.evaluate(() => window.scrollBy(0, window.innerHeight));
        await randomDelayBrowser(1500, 2500);
      }

      // 🧠 extract jobs
      const jobs = await page.evaluate(() => {
        const jobCards = document.querySelectorAll(".jdbigCard");

        return Array.from(jobCards).map((card) => {
          const title = card.querySelector("h3 a")?.innerText?.trim();

          const company = card
            .querySelector(".jdTruncationCompany")
            ?.innerText?.trim();

          const experience = card
            .querySelector(".jobCardNova_bigCardCenterListExp__KTSEc")
            ?.innerText?.trim();

          const location = card
            .querySelector(".jobCardNova_bigCardCenterListLoc__usiPB span")
            ?.innerText?.trim();

          const link = card.querySelector("h3 a")?.href;

          const postedDate = card
            .querySelector(".jobCardNova_postedData__LTERc")
            ?.innerText?.trim();

          const skills = Array.from(
            card.querySelectorAll(".jobCardNova_skillsLists__7YifX li"),
          ).map((el) => el.innerText.trim());

          return {
            title,
            company,
            location,
            experience,
            skills: skills || [],
            applyLink: link,
            source: "Shine",
            postedDate: postedDate || "Not specified",
          };
        });
      });

      // console.log(`🟢 Shine: ${jobs.length} jobs scraped`);

      await page.close();

      return jobs;
    } catch (error) {
      console.error("❌ Shine Error:", error.message);
      await page.close();
      return [];
    }
  }
}

module.exports = ShineScraper;
