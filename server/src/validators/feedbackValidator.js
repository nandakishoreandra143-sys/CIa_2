import { z } from 'zod';
import { FLAG_REASONS, LOCATION_CATEGORIES } from '../constants/campus.js';

const proposedAccessibilitySchema = z
  .object({
    wheelchairRamp: z.boolean().optional(),
    elevator: z.boolean().optional(),
    stepFreeEntrance: z.boolean().optional(),
    brailleSignage: z.boolean().optional(),
    accessibleRestroom: z.boolean().optional(),
    automaticDoors: z.boolean().optional(),
    notes: z.string().trim().max(500).optional(),
  })
  .strict()
  .refine((obj) => Object.keys(obj).length > 0, {
    message: 'Proposed accessibility updates cannot be empty',
  });

const proposedChangesSchema = z
  .object({
    name: z.string().trim().min(2).max(140).optional(),
    category: z.enum(LOCATION_CATEGORIES).optional(),
    building: z.string().trim().min(2).max(120).optional(),
    floor: z.string().trim().min(1).max(40).optional(),
    roomNumber: z.string().trim().max(40).optional(),
    department: z.string().trim().max(120).optional(),
    tags: z.array(z.string().trim().min(1).max(40)).max(15).optional(),
    description: z.string().trim().min(10).max(1200).optional(),
    navigationNotes: z.string().trim().max(1000).optional(),
    hours: z.string().trim().max(160).optional(),
    accessibility: proposedAccessibilitySchema.optional(),
  })
  .strict()
  .refine((obj) => Object.keys(obj).length > 0, {
    message: 'At least one proposed change is required',
  });

const submittedBySchema = z
  .union([
    z
      .object({
        name: z.string().trim().max(100).optional().default('Anonymous Visitor'),
        email: z
          .string()
          .trim()
          .max(160)
          .optional()
          .default('')
          .refine((val) => val === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
            message: 'Please enter a valid email address',
          }),
      })
      .strict(),
    z
      .string()
      .trim()
      .max(100)
      .transform((name) => ({ name: name || 'Anonymous Visitor', email: '' })),
  ])
  .optional()
  .default({ name: 'Anonymous Visitor', email: '' })
  .transform((val) => ({
    name: val.name?.trim() || 'Anonymous Visitor',
    email: val.email?.trim() || '',
  }));

export const createCorrectionBodySchema = z
  .object({
    proposedChanges: proposedChangesSchema,
    comment: z.string().trim().min(5, 'Please explain what needs to be updated').max(1000),
    submittedBy: submittedBySchema,
  })
  .strict();

export const createFlagBodySchema = z
  .object({
    reason: z.enum(FLAG_REASONS, {
      errorMap: () => ({
        message: `Reason must be one of: ${FLAG_REASONS.join(', ')}`,
      }),
    }),
    details: z.string().trim().max(1000).optional().default(''),
  })
  .strict();

export const resolveFlagBodySchema = z
  .object({
    status: z.literal('resolved').default('resolved'),
    markLocationVerified: z.boolean().optional().default(true),
    resolutionNote: z.string().trim().max(500).optional().default(''),
  })
  .strict();

export const reviewCorrectionBodySchema = z
  .object({
    status: z.enum(['approved', 'rejected']),
    reviewNote: z.string().trim().max(500).optional().default(''),
  })
  .strict();
