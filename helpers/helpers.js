const { z } = require("zod");

// Validation schema
const jobSchema = z.object({
  jobTitle: z.string().min(1),
  location: z.string().min(1),
  experience: z.number().optional(),
});

module.exports = {
  jobSchema,
};
