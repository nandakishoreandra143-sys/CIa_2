export const LOCATION_CATEGORIES = [
  'Office',
  'Lab',
  'Accessible Entrance',
  'Restroom',
  'Study Space',
  'Facility',
];

export const ACCESSIBILITY_FEATURES = [
  { key: 'wheelchairRamp', label: 'Wheelchair Ramp', shortLabel: 'Ramp' },
  { key: 'elevator', label: 'Elevator', shortLabel: 'Elevator' },
  { key: 'stepFreeEntrance', label: 'Step-Free Access', shortLabel: 'Step-Free' },
  { key: 'brailleSignage', label: 'Braille Signage', shortLabel: 'Braille' },
  { key: 'accessibleRestroom', label: 'Accessible Restroom', shortLabel: 'Restroom' },
  { key: 'automaticDoors', label: 'Automatic Doors', shortLabel: 'Auto Doors' },
];

export const FLAG_REASONS = [
  'Relocated',
  'Closed/Under Construction',
  'Accessibility Issue',
  'Wrong Details',
];

export const CATEGORY_STYLES = {
  Office: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Lab: 'bg-cyan-50 text-cyan-900 border-cyan-200',
  'Accessible Entrance': 'bg-emerald-50 text-emerald-900 border-emerald-200',
  Restroom: 'bg-teal-50 text-teal-900 border-teal-200',
  'Study Space': 'bg-violet-50 text-violet-900 border-violet-200',
  Facility: 'bg-slate-100 text-slate-800 border-slate-300',
};
