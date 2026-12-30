import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { Counter } from '../src/models/Counter.js';
import { Ticket } from '../src/models/Ticket.js';
import { User } from '../src/models/User.js';

let mongod;
let app;

async function signupUser(overrides = {}) {
  const payload = {
    name: overrides.name || 'Alice Tester',
    email: overrides.email || 'alice@example.com',
    password: overrides.password || 'Secret123'
  };
  const res = await request(app).post('/api/auth/signup').send(payload);
  assert.equal(res.status, 201);
  return {
    token: res.body.data.token,
    user: res.body.data.user
  };
}

async function createAdminUser() {
  const passwordHash = await bcrypt.hash('Admin123!', 10);
  const admin = await User.create({
    name: 'Admin Tester',
    email: 'admin@example.com',
    passwordHash,
    role: 'admin'
  });

  const loginRes = await request(app).post('/api/auth/login').send({
    email: 'admin@example.com',
    password: 'Admin123!'
  });
  assert.equal(loginRes.status, 200);
  return {
    token: loginRes.body.data.token,
    user: admin
  };
}

describe('Ticket System Auth + Authorization + CRUD API', () => {
  before(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    app = createApp();
  });

  after(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  beforeEach(async () => {
    await Ticket.deleteMany({});
    await Counter.deleteMany({});
    await User.deleteMany({});
  });

  it('GET /api/health reports connected database', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.database, 'connected');
  });

  it('rejects unauthenticated requests to /api/tickets with 401', async () => {
    const listRes = await request(app).get('/api/tickets');
    assert.equal(listRes.status, 401);

    const createRes = await request(app).post('/api/tickets').send({
      title: 'Unauthorized ticket',
      description: 'Should be blocked without token'
    });
    assert.equal(createRes.status, 401);
  });

  it('POST /api/auth/signup, /login, and GET /me work and prevent role escalation', async () => {
    const signupRes = await request(app).post('/api/auth/signup').send({
      name: 'Bob Builder',
      email: 'bob@example.com',
      password: 'Password123',
      role: 'admin'
    });

    assert.equal(signupRes.status, 201);
    assert.equal(signupRes.body.data.user.role, 'user');
    assert.equal(signupRes.body.data.user.passwordHash, undefined);
    assert.ok(signupRes.body.data.token);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'bob@example.com',
      password: 'Password123'
    });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.body.data.token);

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'bob@example.com',
      password: 'WrongPassword'
    });
    assert.equal(badLogin.status, 401);

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.data.token}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.data.email, 'bob@example.com');
  });

  it('enforces role-based authorization on /api/auth/users', async () => {
    const { token: userToken } = await signupUser({ email: 'standard@example.com' });
    const { token: adminToken } = await createAdminUser();

    const forbidden = await request(app)
      .get('/api/auth/users')
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(forbidden.status, 403);

    const allowed = await request(app)
      .get('/api/auth/users')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(allowed.status, 200);
    assert.equal(allowed.body.data.length, 2);
  });

  it('POST /api/tickets creates a ticket with auto-generated id and owner', async () => {
    const { token, user } = await signupUser();

    const res = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Fix checkout button alignment',
        description: 'On mobile viewports the checkout CTA overflows the card container.',
        status: 'open',
        priority: 'high'
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.id, 'TKT-1001');
    assert.equal(res.body.data.createdBy.email, user.email);

    const inDb = await Ticket.findOne({ id: 'TKT-1001' });
    assert.ok(inDb);
    assert.equal(String(inDb.createdBy), user.id);
  });

  it('POST /api/tickets rejects invalid payloads with 400', async () => {
    const { token } = await signupUser();

    const res = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Hi',
        description: 'Bad',
        status: 'invalid_status',
        priority: 'urgent'
      });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(Array.isArray(res.body.details));
    assert.equal(res.body.details.length, 4);
  });

  it('enforces ownership isolation for standard users while allowing admins global access', async () => {
    const alice = await signupUser({ name: 'Alice', email: 'alice@example.com' });
    const bob = await signupUser({ name: 'Bob', email: 'bob@example.com' });
    const admin = await createAdminUser();

    const aliceTicket = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${alice.token}`)
      .send({
        title: 'Alice private issue',
        description: 'Only Alice and admins should access this ticket.',
        status: 'open',
        priority: 'medium'
      });
    const ticketId = aliceTicket.body.data.id;

    // Bob only sees his own tickets (0)
    const bobList = await request(app)
      .get('/api/tickets')
      .set('Authorization', `Bearer ${bob.token}`);
    assert.equal(bobList.status, 200);
    assert.equal(bobList.body.data.length, 0);

    // Bob cannot view, update, or delete Alice's ticket -> 403
    const bobGet = await request(app)
      .get(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${bob.token}`);
    assert.equal(bobGet.status, 403);

    const bobPatch = await request(app)
      .patch(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${bob.token}`)
      .send({ status: 'closed' });
    assert.equal(bobPatch.status, 403);

    const bobDelete = await request(app)
      .delete(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${bob.token}`);
    assert.equal(bobDelete.status, 403);

    // Admin can see and update Alice's ticket
    const adminList = await request(app)
      .get('/api/tickets')
      .set('Authorization', `Bearer ${admin.token}`);
    assert.equal(adminList.status, 200);
    assert.equal(adminList.body.data.length, 1);

    const adminPatch = await request(app)
      .patch(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ status: 'in_progress' });
    assert.equal(adminPatch.status, 200);
    assert.equal(adminPatch.body.data.status, 'in_progress');
  });

  it('supports filtering, searching, PUT/PATCH updates, and DELETE for the ticket owner', async () => {
    const { token } = await signupUser();

    await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Database backup job failing',
        description: 'Nightly cron job fails with timeout after 10 minutes.',
        status: 'open',
        priority: 'critical'
      });
    await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Update onboarding copy',
        description: 'Refresh welcome screen text for new workspace members.',
        status: 'resolved',
        priority: 'low'
      });

    const filteredRes = await request(app)
      .get('/api/tickets?status=open&priority=critical')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(filteredRes.status, 200);
    assert.equal(filteredRes.body.data.length, 1);
    assert.equal(filteredRes.body.data[0].id, 'TKT-1001');

    const putRes = await request(app)
      .put('/api/tickets/TKT-1001')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Updated title',
        description: 'Updated description after review.',
        status: 'resolved',
        priority: 'high'
      });
    assert.equal(putRes.status, 200);
    assert.equal(putRes.body.data.title, 'Updated title');

    const delRes = await request(app)
      .delete('/api/tickets/TKT-1001')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delRes.status, 200);

    const getRes = await request(app)
      .get('/api/tickets/TKT-1001')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(getRes.status, 404);
  });
});
