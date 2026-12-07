import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../app.js';
import { seedDatabase } from '../seed/seedDatabase.js';

let mongod;
let server;
let baseUrl;

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await seedDatabase({ clearExisting: true });

  const app = createApp();
  server = app.listen(0);
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}/api`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
});

describe('CampusMap Notes API', () => {
  it('GET /api/health returns connected status', async () => {
    const res = await fetch(`${baseUrl}/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.database, 'connected');
  });

  it('GET /api/locations supports search, category, accessibility, and pagination', async () => {
    const allRes = await fetch(`${baseUrl}/locations?limit=5&page=1`);
    const allBody = await allRes.json();
    assert.equal(allRes.status, 200);
    assert.equal(allBody.data.length, 5);
    assert.equal(allBody.meta.total, 14);
    assert.equal(allBody.meta.totalPages, 3);

    const searchRes = await fetch(`${baseUrl}/locations?q=204B`);
    const searchBody = await searchRes.json();
    assert.equal(searchRes.status, 200);
    assert.equal(searchBody.data.length, 1);
    assert.equal(searchBody.data[0].name, 'Robotics & Embedded Systems Lab');

    const filterRes = await fetch(
      `${baseUrl}/locations?category=Office&accessibility=wheelchairRamp,automaticDoors`
    );
    const filterBody = await filterRes.json();
    assert.equal(filterRes.status, 200);
    assert.ok(filterBody.data.length >= 2);
    for (const loc of filterBody.data) {
      assert.equal(loc.category, 'Office');
      assert.equal(loc.accessibility.wheelchairRamp, true);
      assert.equal(loc.accessibility.automaticDoors, true);
    }
  });

  it('POST /api/locations rejects invalid payloads with structured VALIDATION_ERROR', async () => {
    const res = await fetch(`${baseUrl}/locations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'A',
        category: 'InvalidCategory',
        building: '',
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'VALIDATION_ERROR');
    assert.ok(Array.isArray(body.error.details));
    assert.ok(body.error.details.length >= 1);
  });

  it('POST /api/locations creates a location and GET /api/locations/:id returns it', async () => {
    const createRes = await fetch(`${baseUrl}/locations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Media Accessibility Captioning Suite',
        category: 'Facility',
        building: 'North Media Wing',
        floor: '2nd Floor',
        roomNumber: '219',
        department: 'Academic Technology',
        tags: ['captions', 'media', 'quiet'],
        description: 'Sound-treated suite equipped with braille displays and live captioning terminals.',
        navigationNotes: 'Take the east lobby elevator to Floor 2 and turn left.',
        hours: 'Mon-Fri 9:00 AM - 6:00 PM',
        accessibility: {
          elevator: true,
          stepFreeEntrance: true,
          brailleSignage: true,
        },
      }),
    });
    const created = await createRes.json();
    assert.equal(createRes.status, 201);
    assert.equal(created.success, true);
    const locId = created.data._id;

    const getRes = await fetch(`${baseUrl}/locations/${locId}`);
    const fetched = await getRes.json();
    assert.equal(getRes.status, 200);
    assert.equal(fetched.data.name, 'Media Accessibility Captioning Suite');
    assert.equal(fetched.data.accessibility.brailleSignage, true);
  });

  it('GET /api/locations/:id rejects malformed IDs cleanly', async () => {
    const res = await fetch(`${baseUrl}/locations/not-an-object-id`);
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'VALIDATION_ERROR');
  });

  it('POST /api/locations/:id/flags marks location flagged_outdated and increments flagCount, and moderation resolves it', async () => {
    const listRes = await fetch(`${baseUrl}/locations?q=Makerspace`);
    const listBody = await listRes.json();
    const target = listBody.data[0];

    const flagRes = await fetch(`${baseUrl}/locations/${target._id}/flags`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reason: 'Relocated',
        details: 'Moved temporarily to Annex 104 during floor resurfacing.',
      }),
    });
    const flagBody = await flagRes.json();
    assert.equal(flagRes.status, 201);
    assert.equal(flagBody.data.location.status, 'flagged_outdated');
    assert.equal(flagBody.data.location.flagCount, target.flagCount + 1);

    const resolveRes = await fetch(`${baseUrl}/moderation/flags/${flagBody.data.flag._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'resolved',
        markLocationVerified: true,
        resolutionNote: 'Confirmed Makerspace returned to Room 118.',
      }),
    });
    const resolveBody = await resolveRes.json();
    assert.equal(resolveRes.status, 200);
    assert.equal(resolveBody.data.flag.status, 'resolved');
    assert.equal(resolveBody.data.location.status, 'verified');
  });

  it('POST /api/locations/:id/corrections submits correction and approving applies updates to Location', async () => {
    const listRes = await fetch(`${baseUrl}/locations?q=Humanities`);
    const listBody = await listRes.json();
    const target = listBody.data[0];

    const corrRes = await fetch(`${baseUrl}/locations/${target._id}/corrections`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        proposedChanges: {
          hours: 'Mon-Fri 7:00 AM - 10:00 PM',
          accessibility: { automaticDoors: true },
        },
        comment: 'Automatic door opener was installed on Door 101B.',
        submittedBy: { name: 'Alex Rivera', email: 'arivera@campus.edu' },
      }),
    });
    const corrBody = await corrRes.json();
    assert.equal(corrRes.status, 201);
    assert.equal(corrBody.data.status, 'pending');

    const approveRes = await fetch(`${baseUrl}/moderation/corrections/${corrBody.data._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'approved',
        reviewNote: 'Verified with Facilities.',
      }),
    });
    const approveBody = await approveRes.json();
    assert.equal(approveRes.status, 200);
    assert.equal(approveBody.data.correction.status, 'approved');
    assert.equal(approveBody.data.location.hours, 'Mon-Fri 7:00 AM - 10:00 PM');
    assert.equal(approveBody.data.location.accessibility.automaticDoors, true);
    // Existing accessibility attributes preserved
    assert.equal(approveBody.data.location.accessibility.wheelchairRamp, true);
  });

  it('GET /api/moderation/queue returns open flags and pending corrections', async () => {
    const res = await fetch(`${baseUrl}/moderation/queue`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(body.data.openFlags));
    assert.ok(Array.isArray(body.data.pendingCorrections));
    assert.ok(body.data.counts.openFlags >= 2);
    assert.ok(body.data.counts.pendingCorrections >= 2);
  });
});
