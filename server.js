const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { scrapeJobs } = require("./utils/scrapeJobs.js");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.disable("x-powered-by");

(async () => {
  const result = await scrapeJobs({
    jobTitle: "Nodejs Developer",
    location: "Delhi",
    experience: 2,
  });

  console.log(JSON.stringify(result, null, 2));
})();

// ❤️ Health check
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    uptime: process.uptime(),
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
