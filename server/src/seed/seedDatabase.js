import { Location } from '../models/Location.js';
import { Flag } from '../models/Flag.js';
import { Correction } from '../models/Correction.js';
import { INITIAL_LOCATIONS } from './seedData.js';

/**
 * Clears and seeds Locations, Flags, and Corrections with realistic campus examples.
 */
export async function seedDatabase({ clearExisting = true } = {}) {
  if (clearExisting) {
    await Promise.all([
      Location.deleteMany({}),
      Flag.deleteMany({}),
      Correction.deleteMany({}),
    ]);
  }

  const createdLocations = await Location.insertMany(INITIAL_LOCATIONS);
  const byName = new Map(createdLocations.map((loc) => [loc.name, loc]));

  const chemLab = byName.get('Organic Chemistry Teaching Lab');
  const northEntrance = byName.get('Student Union North Automatic Entrance');
  const registrar = byName.get('Office of the University Registrar');
  const studyLounge = byName.get('Quiet Sensory Study Lounge');

  const flagsToInsert = [];
  if (chemLab) {
    flagsToInsert.push({
      locationId: chemLab._id,
      reason: 'Closed/Under Construction',
      details:
        'West wing corridor near Room 302 has temporary scaffolding for fume hood exhaust maintenance until next Monday; elevator access remains open.',
      status: 'open',
    });
  }
  if (northEntrance) {
    flagsToInsert.push({
      locationId: northEntrance._id,
      reason: 'Accessibility Issue',
      details:
        'Right-hand automatic sliding door sensor is intermittent and requires manual push; left sliding door works normally.',
      status: 'open',
    });
  }

  const correctionsToInsert = [];
  if (registrar) {
    correctionsToInsert.push({
      locationId: registrar._id,
      proposedChanges: {
        hours: 'Mon-Thu 8:30 AM - 5:00 PM, Fri 8:30 AM - 4:00 PM',
        navigationNotes:
          'Use the east courtyard ramp for step-free entry; the north limestone stairs are steep. Extended Thursday hours apply during add/drop week.',
      },
      comment: 'Fall semester schedule updated on the office door sign—open until 5 PM Mon-Thu and closes at 4 PM on Fridays.',
      submittedBy: {
        name: 'Maya Patel',
        email: 'mpatel@campus.edu',
      },
      status: 'pending',
    });
  }

  if (studyLounge) {
    correctionsToInsert.push({
      locationId: studyLounge._id,
      proposedChanges: {
        accessibility: {
          automaticDoors: true,
          notes: 'New wave-to-open power door actuator was installed on the 315 entrance this week.',
        },
      },
      comment: 'Facilities just added a push-button automatic door opener outside Room 315.',
      submittedBy: {
        name: 'Jordan Kim',
        email: '',
      },
      status: 'pending',
    });
  }

  const [createdFlags, createdCorrections] = await Promise.all([
    flagsToInsert.length ? Flag.insertMany(flagsToInsert) : [],
    correctionsToInsert.length ? Correction.insertMany(correctionsToInsert) : [],
  ]);

  return {
    locationsCount: createdLocations.length,
    flagsCount: createdFlags.length,
    correctionsCount: createdCorrections.length,
  };
}
