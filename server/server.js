const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { scrapeJobs } = require("./utils/scrapeJobs.js");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  }),
);

app.use(express.json());
app.disable("x-powered-by");
app.use(express.static("public")); // Add static folder support

// (async () => {
//   const result = await scrapeJobs({
//     jobTitle: "React.js Developer",
//     location: "Delhi",
//     min_experience: 2,
//     max_experience: 2,
//     salary_min: 500000,
//     salary_max: 1000000,
//     page: 1,
//   });

//   console.log(JSON.stringify(result, null, 2));
// })();

// ❤️ Health check
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    uptime: process.uptime(),
  });
});

// 🚀 Get jobs list
app.post("/api/jobs", async (req, res) => {
  try {
    const {
      jobTitle,
      location,
      min_experience,
      max_experience,
      salary_min,
      salary_max,
      page,
    } = req.body;
    const result = await scrapeJobs({
      jobTitle: jobTitle || "Nodejs Developer",
      location: location || "Delhi",
      min_experience: min_experience || 0,
      max_experience: max_experience || 0,
      salary_min: salary_min || 0,
      salary_max: salary_max || 0,
      page: page || 1,
    });

    console.log(result);

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch jobs" });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
