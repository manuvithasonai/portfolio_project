const { z } = require('zod');
const Assessment = require('../models/Assessment');
const { ASSESSMENT_CATEGORIES } = Assessment;

const assessmentCreateSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5000).optional(),
  category: z.enum(ASSESSMENT_CATEGORIES),
  academicYear: z.string().trim().max(32).optional(),
  term: z.string().trim().max(80).optional(),
  maximumMarks: z.number().finite().min(0.01),
  startsAt: z.coerce.date().optional(),
  dueAt: z.coerce.date().optional(),
  isPublished: z.boolean().optional(),
}).strict();
const assessmentUpdateSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().max(5000).optional(),
  category: z.enum(ASSESSMENT_CATEGORIES).optional(),
  academicYear: z.string().trim().max(32).optional(),
  term: z.string().trim().max(80).optional(),
  maximumMarks: z.number().finite().min(0.01).optional(),
  startsAt: z.coerce.date().optional(),
  dueAt: z.coerce.date().optional(),
  isPublished: z.boolean().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, 'Provide at least one assessment field to update.');
const markCreateSchema = z.object({
  studentId: z.string().regex(/^[a-f\d]{24}$/i),
  assessmentId: z.string().regex(/^[a-f\d]{24}$/i),
  obtainedMarks: z.number().finite().min(0),
}).strict();
const markUpdateSchema = z.object({ obtainedMarks: z.number().finite().min(0) }).strict();
const markListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  category: z.enum(ASSESSMENT_CATEGORIES).optional(),
  studentId: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  assessmentId: z.string().regex(/^[a-f\d]{24}$/i).optional(),
}).strict();
const assessmentListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  category: z.enum(ASSESSMENT_CATEGORIES).optional(),
}).strict();
const assessmentParamsSchema = z.object({ assessmentId: z.string().regex(/^[a-f\d]{24}$/i) }).strict();
const markParamsSchema = z.object({ markId: z.string().regex(/^[a-f\d]{24}$/i) }).strict();
const studentParamsSchema = z.object({ studentId: z.string().regex(/^[a-f\d]{24}$/i) }).strict();
const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
}).strict();

module.exports = { assessmentCreateSchema, assessmentUpdateSchema, markCreateSchema, markUpdateSchema, markListSchema, assessmentListSchema, assessmentParamsSchema, markParamsSchema, studentParamsSchema, paginationSchema };
