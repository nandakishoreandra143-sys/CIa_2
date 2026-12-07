import { Location } from '../models/Location.js';
import { Correction } from '../models/Correction.js';
import { Flag } from '../models/Flag.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const submitCorrection = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const location = await Location.findById(id).select('_id name');

  if (!location) {
    throw new AppError(404, 'LOCATION_NOT_FOUND', 'Campus location could not be found');
  }

  const correction = await Correction.create({
    locationId: location._id,
    proposedChanges: req.body.proposedChanges,
    comment: req.body.comment,
    submittedBy: req.body.submittedBy,
    status: 'pending',
  });

  res.status(201).json({
    success: true,
    data: correction,
  });
});

export const submitFlag = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const updatedLocation = await Location.findByIdAndUpdate(
    id,
    {
      $inc: { flagCount: 1 },
      $set: { status: 'flagged_outdated' },
    },
    { new: true }
  );

  if (!updatedLocation) {
    throw new AppError(404, 'LOCATION_NOT_FOUND', 'Campus location could not be found');
  }

  const flag = await Flag.create({
    locationId: updatedLocation._id,
    reason: req.body.reason,
    details: req.body.details,
    status: 'open',
  });

  res.status(201).json({
    success: true,
    data: {
      flag,
      location: updatedLocation,
    },
  });
});
