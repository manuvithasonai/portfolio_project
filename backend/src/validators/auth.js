const { z } = require('zod');

const passwordSchema = z.string().min(12).max(72)
  .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, 'Password must be 72 UTF-8 bytes or fewer.');

const registrationSchema = z.object({
  fullName: z.string().trim().min(1).max(160),
  username: z.string().trim().min(3).max(40).regex(/^[a-zA-Z0-9_.-]+$/),
  email: z.string().trim().email().max(254),
  password: passwordSchema,
  course: z.string().trim().max(160).optional(),
}).strict();

const loginSchema = z.object({
  usernameOrEmail: z.string().trim().min(1).max(254),
  password: z.string().min(1).max(72).refine((value) => Buffer.byteLength(value, 'utf8') <= 72, 'Password must be 72 UTF-8 bytes or fewer.'),
}).strict();

const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1).max(72).refine((value) => Buffer.byteLength(value, 'utf8') <= 72, 'Password must be 72 UTF-8 bytes or fewer.'),
  newPassword: passwordSchema,
}).strict();

module.exports = { registrationSchema, loginSchema, passwordChangeSchema };
