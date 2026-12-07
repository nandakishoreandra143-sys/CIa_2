import mongoose from 'mongoose';
import { FLAG_REASONS, FLAG_STATUSES } from '../constants/campus.js';

const flagSchema = new mongoose.Schema(
  {
    locationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Location',
      required: true,
      index: true,
    },
    reason: {
      type: String,
      required: [true, 'Flag reason is required'],
      enum: FLAG_REASONS,
    },
    details: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    status: {
      type: String,
      enum: FLAG_STATUSES,
      default: 'open',
      index: true,
    },
    resolutionNote: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

flagSchema.index({ status: 1, createdAt: -1 });

export const Flag = mongoose.model('Flag', flagSchema);
