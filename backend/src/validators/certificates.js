const { z } = require('zod');

const certificateFields = {
  title: z.string().trim().min(1).max(200),
  issuer: z.string().trim().min(1).max(200),
  credentialId: z.string().trim().max(200).optional(),
  credentialUrl: z.string().trim().url().max(2048).optional(),
  issuedAt: z.coerce.date().optional(),
  expiresAt: z.coerce.date().optional(),
};
const studentCertificateSchema = z.object(certificateFields).strict();
const adminCertificateSchema = z.object({ studentId: z.string().regex(/^[a-f\d]{24}$/i), ...certificateFields }).strict();
const certificateParamsSchema = z.object({ certificateId: z.string().regex(/^[a-f\d]{24}$/i) }).strict();
const certificateListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  studentId: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  revoked: z.enum(['true', 'false']).optional(),
}).strict();
const revokeCertificateSchema = z.preprocess((value) => value ?? {}, z.object({ reason: z.string().trim().max(2000).optional() }).strict());

module.exports = { studentCertificateSchema, adminCertificateSchema, certificateParamsSchema, certificateListSchema, revokeCertificateSchema };
