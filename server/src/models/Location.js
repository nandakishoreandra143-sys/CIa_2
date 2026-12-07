import mongoose from 'mongoose';
import { LOCATION_CATEGORIES, LOCATION_STATUSES } from '../constants/campus.js';

const accessibilitySchema = new mongoose.Schema(
  {
    wheelchairRamp: { type: Boolean, default: false },
    elevator: { type: Boolean, default: false },
    stepFreeEntrance: { type: Boolean, default: false },
    brailleSignage: { type: Boolean, default: false },
    accessibleRestroom: { type: Boolean, default: false },
    automaticDoors: { type: Boolean, default: false },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { _id: false }
);

const locationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Location name is required'],
      trim: true,
      maxlength: 140,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: LOCATION_CATEGORIES,
    },
    building: {
      type: String,
      required: [true, 'Building name is required'],
      trim: true,
      maxlength: 120,
    },
    floor: {
      type: String,
      required: [true, 'Floor is required'],
      trim: true,
      maxlength: 40,
    },
    roomNumber: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    department: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 1200,
    },
    navigationNotes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    hours: {
      type: String,
      trim: true,
      maxlength: 160,
      default: 'Mon-Fri 8:00 AM - 5:00 PM',
    },
    accessibility: {
      type: accessibilitySchema,
      default: () => ({}),
    },
    status: {
      type: String,
      enum: LOCATION_STATUSES,
      default: 'verified',
    },
    flagCount: {
      type: Number,
      min: 0,
      default: 0,
    },
    lastVerifiedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

locationSchema.index(
  {
    name: 'text',
    building: 'text',
    roomNumber: 'text',
    department: 'text',
    tags: 'text',
    description: 'text',
    navigationNotes: 'text',
  },
  {
    weights: {
      name: 10,
      roomNumber: 8,
      building: 7,
      department: 6,
      tags: 5,
      navigationNotes: 3,
      description: 2,
    },
    name: 'LocationTextSearchIndex',
  }
);

locationSchema.index({ category: 1, status: 1 });
locationSchema.index({ building: 1, floor: 1 });
locationSchema.index({ status: 1, updatedAt: -1 });

export const Location = mongoose.model('Location', locationSchema);
