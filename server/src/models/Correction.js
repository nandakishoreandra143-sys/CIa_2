import mongoose from 'mongoose';
import { CORRECTION_STATUSES, LOCATION_CATEGORIES } from '../constants/campus.js';

const proposedAccessibilitySchema = new mongoose.Schema(
  {
    wheelchairRamp: { type: Boolean },
    elevator: { type: Boolean },
    stepFreeEntrance: { type: Boolean },
    brailleSignage: { type: Boolean },
    accessibleRestroom: { type: Boolean },
    automaticDoors: { type: Boolean },
    notes: { type: String, trim: true, maxlength: 500 },
  },
  { _id: false }
);

const proposedChangesSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, maxlength: 140 },
    category: { type: String, enum: LOCATION_CATEGORIES },
    building: { type: String, trim: true, maxlength: 120 },
    floor: { type: String, trim: true, maxlength: 40 },
    roomNumber: { type: String, trim: true, maxlength: 40 },
    department: { type: String, trim: true, maxlength: 120 },
    tags: { type: [String] },
    description: { type: String, trim: true, maxlength: 1200 },
    navigationNotes: { type: String, trim: true, maxlength: 1000 },
    hours: { type: String, trim: true, maxlength: 160 },
    accessibility: { type: proposedAccessibilitySchema },
  },
  { _id: false }
);

const submittedBySchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, maxlength: 100, default: 'Anonymous Visitor' },
    email: { type: String, trim: true, lowercase: true, maxlength: 160, default: '' },
  },
  { _id: false }
);

const correctionSchema = new mongoose.Schema(
  {
    locationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Location',
      required: true,
      index: true,
    },
    proposedChanges: {
      type: proposedChangesSchema,
      required: true,
    },
    comment: {
      type: String,
      required: [true, 'Correction explanation is required'],
      trim: true,
      maxlength: 1000,
    },
    submittedBy: {
      type: submittedBySchema,
      default: () => ({ name: 'Anonymous Visitor', email: '' }),
    },
    status: {
      type: String,
      enum: CORRECTION_STATUSES,
      default: 'pending',
      index: true,
    },
    reviewNote: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

correctionSchema.index({ status: 1, createdAt: -1 });

export const Correction = mongoose.model('Correction', correctionSchema);
