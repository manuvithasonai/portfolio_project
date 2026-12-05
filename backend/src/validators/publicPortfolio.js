const { z } = require('zod');

const portfolioParamsSchema = z.object({
  slug: z.string().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
});

module.exports = { portfolioParamsSchema };
