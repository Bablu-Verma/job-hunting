const LinkedInScraper = require("./linkedin");
const IndeedScraper = require("./indeed");
const NaukriScraper = require("./naukri");
const SimplyHiredScraper = require("./simplyhired");
const FounditScraper = require("./foundit");
const ShineScraper = require("./shine");
const HiristScraper = require("./hirist");

const scrapers = [
  { active: true, name: "Indeed", scraper: new IndeedScraper() },
  // { active: true, name: "Naukri", scraper: new NaukriScraper() },
  // { active: true, name: "SimplyHired", scraper: new SimplyHiredScraper() },
  // { active: true, name: "Foundit", scraper: new FounditScraper() },
  // { active: false, name: "Shine", scraper: new ShineScraper() },
  // { active: false, name: "Hirist", scraper: new HiristScraper() },
  // { active: false, name: "LinkedIn", scraper: new LinkedInScraper() },
];

module.exports = { scrapers };
