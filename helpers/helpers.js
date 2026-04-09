const { z } = require("zod");

// Validation schema
const jobSchema = z.object({
  jobTitle: z.string().min(1),
  location: z.string().min(1),
  experience: z.number().optional(),
});

function filterJobs(jobs) {
  return jobs.map((job) => ({
    jobTitle: job.title,
    company: job.company,
    location: job.location,
    experience: job.experience,

    applyLink: job.applyLink,
    siteName: job.source,
    postedDate: job.postedDate,
    salary: job.salary ?? "Not disclosed",
  }));
}

module.exports = {
  filterJobs,
  jobSchema,
};
