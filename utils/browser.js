const puppeteer = require("puppeteer-extra");
const StealthPlugin = require("puppeteer-extra-plugin-stealth");
const UserAgent = require("user-agents");

puppeteer.use(StealthPlugin());

let browserInstance = null;

async function getBrowser() {
  if (browserInstance) return browserInstance;

  browserInstance = await puppeteer.launch({
    // headless: "new",
    headless: false, // 👈 IMPORTANT
    defaultViewport: null, // full screen
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      "--window-size=1920x1080",
      "--disable-blink-features=AutomationControlled",
    ],
  });

  console.log("🧠 Browser launched");

  return browserInstance;
}

// 🔥 Create optimized page
async function createPage() {
  const browser = await getBrowser();
  const page = await browser.newPage();

  const userAgent = new UserAgent({
    deviceCategory: "desktop", // 🔥 only desktop
    platform: /Win32|MacIntel/,
  });

  // Random User-Agent
  await page.setUserAgent(userAgent.toString());

  // Random viewport
  await page.setViewport({
    width: 1366 + Math.floor(Math.random() * 200),
    height: 768 + Math.floor(Math.random() * 200),
  });

  // Headers
  await page.setExtraHTTPHeaders({
    "Accept-Language": "en-US,en;q=0.9",
  });

  // ✅ Limited blocking
  await page.setRequestInterception(true);
  page.on("request", (req) => {
    const blockedTypes = ["image", "media"];
    if (blockedTypes.includes(req.resourceType())) {
      req.abort();
    } else {
      req.continue();
    }
  });

  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, "webdriver", {
      get: () => false,
    });
  });

  return page;
}

function randomDelayBrowser(min = 2000, max = 5000) {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise((resolve) => setTimeout(resolve, delay));
}

async function closeBrowser() {
  if (browserInstance) {
    await browserInstance.close();
    browserInstance = null;
    console.log("🛑 Browser closed");
  }
}

process.on("SIGINT", async () => {
  await closeBrowser();
  process.exit();
});

process.on("SIGTERM", async () => {
  await closeBrowser();
  process.exit();
});

module.exports = {
  getBrowser,
  createPage,
  closeBrowser,
  randomDelayBrowser,
};
