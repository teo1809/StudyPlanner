import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import {prisma} from '../src/db/prisma.js';

const app = createApp();

describe('Study Planner API Integration Tests', () => {
  const uniqueCode = `TST${Date.now().toString().slice(-5)}`;
  let createdModuleId;
  let createdAssignmentId;
  let createdSessionId;

  after(async () => {
    // Cleanup only test records
    if (createdSessionId) {
      await prisma.revisionSession.deleteMany({ where: { id: createdSessionId } });
    }
    if (createdAssignmentId) {
      await prisma.assignment.deleteMany({ where: { id: createdAssignmentId } });
    }
    if (createdModuleId) {
      await prisma.module.deleteMany({ where: { id: createdModuleId } });
    }
    await prisma.$disconnect();
  });

  it('POST /api/modules - creates a new module (201)', async () => {
    const res = await request(app).post('/api/modules').send({
      code: uniqueCode,
      title: 'Automated Testing Module',
      credits: 15,
      color: '#1565c0',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.code, uniqueCode);
    assert.equal(res.body.data.title, 'Automated Testing Module');
    createdModuleId = res.body.data.id;
  });

  it('POST /api/modules - rejects duplicate module code (409)', async () => {
    const res = await request(app).post('/api/modules').send({
      code: uniqueCode,
      title: 'Duplicate Code Module',
      credits: 10,
      color: '#3f51b5',
    });

    assert.equal(res.status, 409);
  });

  it('POST /api/modules - rejects invalid payload (400)', async () => {
    const res = await request(app).post('/api/modules').send({
      code: 'X',
      title: 'A',
    });

    assert.equal(res.status, 400);
  });

  it('GET /api/modules - returns list containing created module (200)', async () => {
    const res = await request(app).get('/api/modules');

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.some((m) => m.id === createdModuleId));
  });

  it('PUT /api/modules/:id - updates module details (200)', async () => {
    const res = await request(app).put(`/api/modules/${createdModuleId}`).send({
      code: uniqueCode,
      title: 'Updated Testing Module',
      credits: 20,
      color: '#00897b',
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.title, 'Updated Testing Module');
    assert.equal(res.body.data.credits, 20);
  });

  it('POST /api/assignments - creates an assignment linked to the module (201)', async () => {
    const res = await request(app).post('/api/assignments').send({
      title: 'Integration Test Assignment',
      moduleId: createdModuleId,
      type: 'Assignment',
      priority: 'High',
      dueDate: '2026-12-31',
      notes: 'Created by automated test suite',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.moduleId, createdModuleId);
    assert.equal(res.body.data.completed, false);
    createdAssignmentId = res.body.data.id;
  });

  it('GET /api/assignments - filters by moduleId (200)', async () => {
    const res = await request(app)
      .get('/api/assignments')
      .query({ moduleId: createdModuleId, limit: 20 });

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data));
    assert.equal(res.body.data.length, 1);
    assert.equal(res.body.data[0].id, createdAssignmentId);
  });

  it('PATCH /api/assignments/:id/toggle - marks assignment & linked revision session complete (200)', async () => {
    const sessionRes = await request(app).post('/api/revision-sessions').send({
      topic: 'Linked Revision Session',
      moduleId: createdModuleId,
      assignmentId: createdAssignmentId,
      scheduledDate: '2026-12-30',
      durationMinutes: 60,
    });
    assert.equal(sessionRes.status, 201);
    createdSessionId = sessionRes.body.data.id;

    const toggleRes = await request(app).patch(`/api/assignments/${createdAssignmentId}/toggle`);
    assert.equal(toggleRes.status, 200);
    assert.equal(toggleRes.body.data.completed, true);

    const sessionsList = await request(app).get('/api/revision-sessions');
    const updatedSession = sessionsList.body.data.find((s) => s.id === createdSessionId);
    assert.equal(updatedSession?.completed, true);
  });

  it('GET /api/assignments/:id - returns 404 for missing assignment', async () => {
    const res = await request(app).get('/api/assignments/non-existent-id-check');
    assert.equal(res.status, 404);
  });

  it('DELETE /api/assignments/:id - deletes the assignment (204)', async () => {
    const res = await request(app).delete(`/api/assignments/${createdAssignmentId}`);
    assert.equal(res.status, 204);
    createdAssignmentId = null;
  });

  it('DELETE /api/modules/:id - deletes the module (204)', async () => {
    const res = await request(app).delete(`/api/modules/${createdModuleId}`);
    assert.equal(res.status, 204);
    createdModuleId = null;
  });
});