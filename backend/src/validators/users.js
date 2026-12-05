const { z } = require('zod');

const studentFields = {
  fullName: z.string().trim().min(1).max(160),
  username: z.string().trim().min(3).max(40).regex(/^[a-zA-Z0-9_.-]+$/),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(32).optional(),
  course: z.string().trim().max(160).optional(),
  skills: z.array(z.string().trim().max(80)).max(100).optional(),
  githubProfile: z.string().trim().max(2048).optional(),
  linkedinProfile: z.string().trim().max(2048).optional(),
  portfolioUrl: z.string().trim().max(2048).optional(),
  portfolioSlug: z.string().trim().toLowerCase().min(2).max(100).regex(/^[a-z0-9-]+$/).optional(),
  preferredLanguage: z.string().trim().toLowerCase().min(2).max(16).optional(),
};
const createStudentSchema = z.object(studentFields).strict();
const editStudentSchema = z.object({
  fullName: studentFields.fullName.optional(), username: studentFields.username.optional(), email: studentFields.email.optional(),
  phone: studentFields.phone, course: studentFields.course, skills: studentFields.skills,
  githubProfile: studentFields.githubProfile, linkedinProfile: studentFields.linkedinProfile,
  portfolioUrl: studentFields.portfolioUrl, portfolioSlug: studentFields.portfolioSlug,
  preferredLanguage: studentFields.preferredLanguage,
}).strict().refine((value) => Object.keys(value).length > 0, 'Provide at least one field to update.');
const studentListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(160).optional(),
  searchBy: z.enum(['name', 'aarohanId', 'username']).default('name'),
  isActive: z.enum(['true', 'false']).optional(),
  course: z.string().trim().max(160).optional(),
  mustChangePassword: z.enum(['true', 'false']).optional(),
}).strict();
const studentParamsSchema = z.object({ studentId: z.string().regex(/^[a-f\d]{24}$/i) }).strict();
const studentStatusSchema = z.object({ isActive: z.boolean() }).strict();
const studentProjectsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
}).strict();

module.exports = { createStudentSchema, editStudentSchema, studentListSchema, studentParamsSchema, studentStatusSchema, studentProjectsQuerySchema };
