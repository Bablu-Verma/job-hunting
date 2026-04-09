const LinkedInScraper = require("./linkedin");
const IndeedScraper = require("./indeed");
const NaukriScraper = require("./naukri");
const SimplyHiredScraper = require("./simplyhired");

const scrapers = [
  { active: false, name: "LinkedIn", scraper: new LinkedInScraper() },
  { active: false, name: "Indeed", scraper: new IndeedScraper() },
  { active: false, name: "Naukri", scraper: new NaukriScraper() },
  { active: false, name: "SimplyHired", scraper: new SimplyHiredScraper() },
];

module.exports = { scrapers };
