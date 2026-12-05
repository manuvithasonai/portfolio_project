const { z } = require('zod');

function isHttpsUrl(value) {
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
}
const profileSchema = z.object({
  fullName: z.string().trim().min(1).max(160).optional(),
  phone: z.string().trim().max(32).optional(),
  course: z.string().trim().max(160).optional(),
  preferredLanguage: z.string().trim().toLowerCase().min(2).max(16).optional(),
}).strict().refine((value) => Object.keys(value).length > 0, 'Provide at least one profile field.');
const skillsSchema = z.object({
  skills: z.array(z.string().trim().min(1).max(80)).max(50)
    .refine((items) => new Set(items.map((item) => item.toLowerCase())).size === items.length, 'Skills must be unique.'),
}).strict();
const githubSchema = z.object({ githubProfile: z.string().trim().url().max(2048).refine(isHttpsUrl, 'Profile URL must use HTTPS.') }).strict();
const linkedinSchema = z.object({ linkedinProfile: z.string().trim().url().max(2048).refine(isHttpsUrl, 'Profile URL must use HTTPS.') }).strict();
const portfolioSchema = z.object({
  portfolioUrl: z.string().trim().url().max(2048).refine(isHttpsUrl, 'Portfolio URL must use HTTPS.').optional(),
  portfolioSlug: z.string().trim().toLowerCase().min(2).max(100).regex(/^[a-z0-9-]+$/).optional(),
  portfolioIsPublic: z.boolean().optional(),
  portfolioShowEmail: z.boolean().optional(),
  portfolioShowPhone: z.boolean().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, 'Provide at least one portfolio setting.');

module.exports = { profileSchema, skillsSchema, githubSchema, linkedinSchema, portfolioSchema };
