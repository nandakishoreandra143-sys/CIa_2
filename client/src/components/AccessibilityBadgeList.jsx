import {
  Accessibility,
  ArrowUpDown,
  Bath,
  CheckCircle2,
  DoorOpen,
  Eye,
  Footprints,
} from 'lucide-react';
import { ACCESSIBILITY_FEATURES } from '../constants/campus.js';

const FEATURE_ICONS = {
  wheelchairRamp: Accessibility,
  elevator: ArrowUpDown,
  stepFreeEntrance: Footprints,
  brailleSignage: Eye,
  accessibleRestroom: Bath,
  automaticDoors: DoorOpen,
};

export function AccessibilityBadgeList({ accessibility = {}, compact = false }) {
  const activeFeatures = ACCESSIBILITY_FEATURES.filter(
    (feature) => Boolean(accessibility?.[feature.key])
  );

  if (activeFeatures.length === 0) {
    return (
      <p className="text-xs font-medium text-slate-600">
        No verified accessibility tags listed yet.
      </p>
    );
  }

  return (
    <ul
      aria-label="Verified accessibility features"
      className="flex flex-wrap gap-1.5"
    >
      {activeFeatures.map((feature) => {
        const Icon = FEATURE_ICONS[feature.key] || CheckCircle2;
        return (
          <li
            key={feature.key}
            className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900"
          >
            <Icon className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>{compact ? feature.shortLabel : feature.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
