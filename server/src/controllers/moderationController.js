import { Location } from '../models/Location.js';
import { Flag } from '../models/Flag.js';
import { Correction } from '../models/Correction.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getModerationQueue = asyncHandler(async (_req, res) => {
  const [openFlags, pendingCorrections, resolvedFlags, reviewedCorrections] = await Promise.all([
    Flag.find({ status: 'open' })
      .populate('locationId', 'name category building floor roomNumber status flagCount lastVerifiedAt')
      .sort({ createdAt: -1 })
      .lean(),
    Correction.find({ status: 'pending' })
      .populate(
        'locationId',
        'name category building floor roomNumber department tags hours navigationNotes description accessibility status'
      )
      .sort({ createdAt: -1 })
      .lean(),
    Flag.find({ status: 'resolved' })
      .populate('locationId', 'name building roomNumber')
      .sort({ resolvedAt: -1 })
      .limit(8)
      .lean(),
    Correction.find({ status: { $in: ['approved', 'rejected'] } })
      .populate('locationId', 'name building roomNumber')
      .sort({ reviewedAt: -1 })
      .limit(8)
      .lean(),
  ]);

  res.json({
    success: true,
    data: {
      openFlags,
      pendingCorrections,
      recentActivity: {
        resolvedFlags,
        reviewedCorrections,
      },
      counts: {
        openFlags: openFlags.length,
        pendingCorrections: pendingCorrections.length,
        totalPending: openFlags.length + pendingCorrections.length,
      },
    },
  });
});

export const resolveFlag = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { markLocationVerified, resolutionNote } = req.body;

  const flag = await Flag.findById(id);
  if (!flag) {
    throw new AppError(404, 'FLAG_NOT_FOUND', 'Flag record could not be found');
  }

  if (flag.status === 'resolved') {
    throw new AppError(409, 'ALREADY_PROCESSED', 'This flag has already been resolved');
  }

  flag.status = 'resolved';
  flag.resolvedAt = new Date();
  flag.resolutionNote = resolutionNote || '';
  await flag.save();

  const remainingOpenFlags = await Flag.countDocuments({
    locationId: flag.locationId,
    status: 'open',
  });

  let updatedLocation = await Location.findById(flag.locationId);
  if (updatedLocation && markLocationVerified && remainingOpenFlags === 0) {
    updatedLocation.status = 'verified';
    updatedLocation.lastVerifiedAt = new Date();
    await updatedLocation.save();
  }

  res.json({
    success: true,
    data: {
      flag,
      location: updatedLocation,
      remainingOpenFlags,
    },
  });
});

export const reviewCorrection = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, reviewNote } = req.body;

  const correction = await Correction.findById(id);
  if (!correction) {
    throw new AppError(404, 'CORRECTION_NOT_FOUND', 'Correction request could not be found');
  }

  if (correction.status !== 'pending') {
    throw new AppError(409, 'ALREADY_PROCESSED', `This correction was already ${correction.status}`);
  }

  correction.status = status;
  correction.reviewNote = reviewNote || '';
  correction.reviewedAt = new Date();

  let updatedLocation = await Location.findById(correction.locationId);

  if (status === 'approved' && updatedLocation) {
    const changes = correction.proposedChanges?.toObject
      ? correction.proposedChanges.toObject()
      : correction.proposedChanges || {};

    const scalarFields = [
      'name',
      'category',
      'building',
      'floor',
      'roomNumber',
      'department',
      'tags',
      'description',
      'navigationNotes',
      'hours',
    ];

    for (const field of scalarFields) {
      if (changes[field] !== undefined) {
        updatedLocation[field] = changes[field];
      }
    }

    if (changes.accessibility && typeof changes.accessibility === 'object') {
      const currentAccessibility = updatedLocation.accessibility?.toObject
        ? updatedLocation.accessibility.toObject()
        : updatedLocation.accessibility || {};

      for (const [key, val] of Object.entries(changes.accessibility)) {
        if (val !== undefined) {
          currentAccessibility[key] = val;
        }
      }
      updatedLocation.accessibility = currentAccessibility;
    }

    updatedLocation.lastVerifiedAt = new Date();

    const openFlagsCount = await Flag.countDocuments({
      locationId: updatedLocation._id,
      status: 'open',
    });
    if (openFlagsCount === 0) {
      updatedLocation.status = 'verified';
    }

    await updatedLocation.save();
  }

  await correction.save();

  res.json({
    success: true,
    data: {
      correction,
      location: updatedLocation,
    },
  });
});
