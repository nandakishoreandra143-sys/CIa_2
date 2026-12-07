import { Location } from '../models/Location.js';
import { Flag } from '../models/Flag.js';
import { Correction } from '../models/Correction.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const listLocations = asyncHandler(async (req, res) => {
  const { q, category, status, accessibility, page, limit } = req.query;

  const filter = {};

  if (category) {
    filter.category = category;
  }

  if (status) {
    filter.status = status;
  }

  if (Array.isArray(accessibility) && accessibility.length > 0) {
    for (const feature of accessibility) {
      filter[`accessibility.${feature}`] = true;
    }
  }

  if (q) {
    const safeRegex = new RegExp(escapeRegex(q), 'i');
    filter.$or = [
      { name: safeRegex },
      { building: safeRegex },
      { roomNumber: safeRegex },
      { department: safeRegex },
      { tags: safeRegex },
      { navigationNotes: safeRegex },
      { description: safeRegex },
    ];
  }

  const skip = (page - 1) * limit;

  const [locations, total] = await Promise.all([
    Location.find(filter)
      .sort({ status: -1, name: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Location.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  res.json({
    success: true,
    data: locations,
    meta: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
});

export const getLocationById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const location = await Location.findById(id).lean();
  if (!location) {
    throw new AppError(404, 'LOCATION_NOT_FOUND', 'Campus location could not be found');
  }

  const [activeFlags, recentCorrections] = await Promise.all([
    Flag.find({ locationId: id, status: 'open' }).sort({ createdAt: -1 }).lean(),
    Correction.find({ locationId: id })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('proposedChanges comment submittedBy status reviewNote reviewedAt createdAt')
      .lean(),
  ]);

  res.json({
    success: true,
    data: {
      ...location,
      activeFlags,
      recentCorrections,
    },
  });
});

export const createLocation = asyncHandler(async (req, res) => {
  const location = await Location.create({
    ...req.body,
    status: 'verified',
    flagCount: 0,
    lastVerifiedAt: new Date(),
  });

  res.status(201).json({
    success: true,
    data: location,
  });
});

export const updateLocation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await Location.findById(id);

  if (!existing) {
    throw new AppError(404, 'LOCATION_NOT_FOUND', 'Campus location could not be found');
  }

  const { accessibility, ...rest } = req.body;
  Object.assign(existing, rest);

  if (accessibility) {
    existing.accessibility = {
      ...(existing.accessibility?.toObject ? existing.accessibility.toObject() : existing.accessibility),
      ...accessibility,
    };
  }

  existing.lastVerifiedAt = new Date();
  await existing.save();

  res.json({
    success: true,
    data: existing,
  });
});
