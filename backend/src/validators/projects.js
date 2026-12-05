const { z } = require('zod');

const adminProjectListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(160).optional(),
  projectStatus: z.enum(['IN_PROGRESS', 'COMPLETED']).optional(),
  verificationStatus: z.enum(['PENDING', 'VERIFIED', 'REJECTED']).optional(),
  owner: z.string().regex(/^[a-f\d]{24}$/i).optional(),
}).strict();
const projectIdParamsSchema = z.object({ projectId: z.string().regex(/^[a-f\d]{24}$/i) }).strict();
const rejectProjectSchema = z.object({ reason: z.string().trim().min(1).max(2000) }).strict();
const projectScoreSchema = z.object({ projectScore: z.number().min(0).max(100) }).strict();
const emptyBodySchema = z.preprocess((value) => value ?? {}, z.object({}).strict());
const httpsUrl = (value) => { try { return new URL(value).protocol === 'https:'; } catch { return false; } };
const githubUrl = z.string().trim().url().max(2048).refine((value) => {
  try { const url = new URL(value); return url.protocol === 'https:' && ['github.com', 'www.github.com'].includes(url.hostname.toLowerCase()); }
  catch { return false; }
}, 'GitHub URL must use HTTPS and point to github.com.');
const deploymentUrl = z.string().trim().url().max(2048).refine(httpsUrl, 'Deployment URL must use HTTPS.');
const slugSchema = z.string().trim().toLowerCase().min(2).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const studentProjectFields = {
  projectName: z.string().trim().min(1).max(160),
  slug: slugSchema.optional(),
  description: z.string().trim().min(1).max(10000),
  problemStatement: z.string().trim().min(1).max(5000),
  features: z.array(z.string().trim().min(1).max(500)).max(100).default([]),
  technologies: z.array(z.string().trim().min(1).max(80)).max(50).default([]),
  githubUrl: githubUrl.optional(),
  deploymentUrl: deploymentUrl.optional(),
  projectStatus: z.enum(['IN_PROGRESS', 'COMPLETED']).default('IN_PROGRESS'),
  teamMembers: z.array(z.string().regex(/^[a-f\d]{24}$/i)).max(20).default([])
    .refine((items) => new Set(items).size === items.length, 'Team member IDs must be unique.'),
  isPublic: z.boolean().default(false),
};
const studentProjectCreateSchema = z.object(studentProjectFields).strict();
const studentProjectUpdateSchema = z.object({
  projectName: studentProjectFields.projectName.optional(), slug: slugSchema.optional(),
  description: studentProjectFields.description.optional(), problemStatement: studentProjectFields.problemStatement.optional(),
  features: studentProjectFields.features.optional(), technologies: studentProjectFields.technologies.optional(),
  githubUrl: studentProjectFields.githubUrl, deploymentUrl: studentProjectFields.deploymentUrl,
  projectStatus: z.enum(['IN_PROGRESS', 'COMPLETED']).optional(),
  teamMembers: z.array(z.string().regex(/^[a-f\d]{24}$/i)).max(20).optional()
    .refine((items) => !items || new Set(items).size === items.length, 'Team member IDs must be unique.'),
  isPublic: z.boolean().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, 'Provide at least one project field to update.');
const studentProjectListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  projectStatus: z.enum(['IN_PROGRESS', 'COMPLETED']).optional(),
  verificationStatus: z.enum(['PENDING', 'VERIFIED', 'REJECTED']).optional(),
}).strict();
const screenshotParamsSchema = z.object({ projectId: z.string().regex(/^[a-f\d]{24}$/i), screenshotId: z.string().regex(/^[a-f\d]{24}$/i) }).strict();
const studentProjectParamsSchema = z.object({ projectId: z.string().regex(/^[a-f\d]{24}$/i) }).strict();

module.exports = {
  adminProjectListSchema, projectIdParamsSchema, rejectProjectSchema, projectScoreSchema, emptyBodySchema,
  studentProjectCreateSchema, studentProjectUpdateSchema, studentProjectListSchema, studentProjectParamsSchema, screenshotParamsSchema,
};
