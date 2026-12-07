import { z } from 'zod';
import {
  ACCESSIBILITY_FEATURES,
  LOCATION_CATEGORIES,
  LOCATION_STATUSES,
} from '../constants/campus.js';

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

export const objectIdParamSchema = z.object({
  id: z.string().regex(OBJECT_ID_REGEX, 'Invalid location or record ID format'),
});

const accessibilitySchema = z
  .object({
    wheelchairRamp: z.boolean().optional(),
    elevator: z.boolean().optional(),
    stepFreeEntrance: z.boolean().optional(),
    brailleSignage: z.boolean().optional(),
    accessibleRestroom: z.boolean().optional(),
    automaticDoors: z.boolean().optional(),
    notes: z.string().trim().max(500).optional(),
  })
  .strict();

const tagsSchema = z
  .union([
    z.array(z.string().trim().min(1).max(40)).max(15),
    z
      .string()
      .transform((str) =>
        str
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
          .slice(0, 15)
      ),
  ])
  .optional();

export const createLocationBodySchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(140),
    category: z.enum(LOCATION_CATEGORIES, {
      errorMap: () => ({
        message: `Category must be one of: ${LOCATION_CATEGORIES.join(', ')}`,
      }),
    }),
    building: z.string().trim().min(2, 'Building is required').max(120),
    floor: z.string().trim().min(1, 'Floor is required').max(40),
    roomNumber: z.string().trim().max(40).optional().default(''),
    department: z.string().trim().max(120).optional().default(''),
    tags: tagsSchema.default([]),
    description: z.string().trim().min(10, 'Description must be at least 10 characters').max(1200),
    navigationNotes: z.string().trim().max(1000).optional().default(''),
    hours: z.string().trim().max(160).optional().default('Mon-Fri 8:00 AM - 5:00 PM'),
    accessibility: accessibilitySchema.optional().default({}),
  })
  .strict();

export const updateLocationBodySchema = z
  .object({
    name: z.string().trim().min(2).max(140).optional(),
    category: z.enum(LOCATION_CATEGORIES).optional(),
    building: z.string().trim().min(2).max(120).optional(),
    floor: z.string().trim().min(1).max(40).optional(),
    roomNumber: z.string().trim().max(40).optional(),
    department: z.string().trim().max(120).optional(),
    tags: tagsSchema,
    description: z.string().trim().min(10).max(1200).optional(),
    navigationNotes: z.string().trim().max(1000).optional(),
    hours: z.string().trim().max(160).optional(),
    accessibility: accessibilitySchema.optional(),
    status: z.enum(LOCATION_STATUSES).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const listLocationsQuerySchema = z.object({
  q: z.string().trim().max(120).optional().default(''),
  category: z.enum(LOCATION_CATEGORIES).optional(),
  status: z.enum(LOCATION_STATUSES).optional(),
  accessibility: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((val) => {
      if (!val) return [];
      const raw = Array.isArray(val) ? val : val.split(',');
      return raw.map((item) => item.trim()).filter(Boolean);
    })
    .refine(
      (items) => items.every((item) => ACCESSIBILITY_FEATURES.includes(item)),
      `Accessibility filters must be among: ${ACCESSIBILITY_FEATURES.join(', ')}`
    ),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});
