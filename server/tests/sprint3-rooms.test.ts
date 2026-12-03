import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/prisma';

const STAFF_PASSWORD = process.env.STAFF_PASSWORD || 'Pass1234!';
const CUSTOMER_PASSWORD = process.env.CUSTOMER_PASSWORD || 'Pass1234!';

describe('Sprint 3 Slice F-12: Room Management CRUD (TEST-13, AC-13, FR-13, BR-08, BR-12, NFR-02)', () => {
  let staffToken: string;
  let customerToken: string;
  const createdRoomIds: string[] = [];
  const createdBookingIds: string[] = [];
  const uniqueCode = String(Date.now()).slice(-4);
  const testRoomNumber = `T${uniqueCode}`;
  const futureDate = '2027-06-15';

  beforeAll(async () => {
    const [staffLogin, customerLogin] = await Promise.all([
      request(app)
        .post('/api/auth/login')
        .send({ email: 'staff@singslot.local', password: STAFF_PASSWORD }),
      request(app)
        .post('/api/auth/login')
        .send({ email: 'customer1@singslot.local', password: CUSTOMER_PASSWORD })
    ]);

    expect(staffLogin.status).toBe(200);
    expect(customerLogin.status).toBe(200);
    staffToken = staffLogin.body.token;
    customerToken = customerLogin.body.token;
  });

  afterAll(async () => {
    if (createdBookingIds.length > 0) {
      await prisma.booking.deleteMany({
        where: { id: { in: createdBookingIds } }
      });
    }
    if (createdRoomIds.length > 0) {
      await prisma.room.deleteMany({
        where: { id: { in: createdRoomIds } }
      });
    }
    await prisma.$disconnect();
  });

  it('TEST-13: rejects unauthenticated (401) and CUSTOMER (403) requests on POST, PATCH, and DELETE /api/rooms', async () => {
    const seededRoom = await prisma.room.findUnique({ where: { roomNumber: 'S01' } });
    expect(seededRoom).not.toBeNull();
    const targetId = seededRoom!.id;

    // Unauthenticated -> 401
    const unauthPost = await request(app).post('/api/rooms').send({
      roomNumber: `U${uniqueCode}`,
      type: 'SMALL',
      capacity: 4,
      hourlyRate: 250
    });
    expect(unauthPost.status).toBe(401);

    const unauthPatch = await request(app).patch(`/api/rooms/${targetId}`).send({ hourlyRate: 250 });
    expect(unauthPatch.status).toBe(401);

    const unauthDelete = await request(app).delete(`/api/rooms/${targetId}`);
    expect(unauthDelete.status).toBe(401);

    // CUSTOMER -> 403 FORBIDDEN
    const custPost = await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        roomNumber: `C${uniqueCode}`,
        type: 'SMALL',
        capacity: 4,
        hourlyRate: 250
      });
    expect(custPost.status).toBe(403);
    expect(custPost.body.error.code).toBe('FORBIDDEN');

    const custPatch = await request(app)
      .patch(`/api/rooms/${targetId}`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ hourlyRate: 250 });
    expect(custPatch.status).toBe(403);
    expect(custPatch.body.error.code).toBe('FORBIDDEN');

    const custDelete = await request(app)
      .delete(`/api/rooms/${targetId}`)
      .set('Authorization', `Bearer ${customerToken}`);
    expect(custDelete.status).toBe(403);
    expect(custDelete.body.error.code).toBe('FORBIDDEN');
  });

  it('TEST-13: allows STAFF to create a room (201), rejects duplicate roomNumber (409), and rejects invalid input (400)', async () => {
    // Valid creation
    const createRes = await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        roomNumber: testRoomNumber,
        type: 'MEDIUM',
        capacity: 6,
        hourlyRate: 380,
        description: 'Sprint 3 test karaoke suite'
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.success).toBe(true);
    expect(createRes.body.room).toMatchObject({
      roomNumber: testRoomNumber,
      type: 'MEDIUM',
      capacity: 6,
      hourlyRate: 380,
      description: 'Sprint 3 test karaoke suite',
      isActive: true
    });
    createdRoomIds.push(createRes.body.room.id);

    // Duplicate roomNumber -> 409 ROOM_ALREADY_EXISTS
    const dupRes = await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        roomNumber: testRoomNumber,
        type: 'MEDIUM',
        capacity: 6,
        hourlyRate: 380
      });
    expect(dupRes.status).toBe(409);
    expect(dupRes.body.success).toBe(false);
    expect(dupRes.body.error.code).toBe('ROOM_ALREADY_EXISTS');

    // Invalid inputs -> 400 INVALID_INPUT
    const badType = await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        roomNumber: `X${uniqueCode}`,
        type: 'VIP',
        capacity: 4,
        hourlyRate: 200
      });
    expect(badType.status).toBe(400);
    expect(badType.body.error.code).toBe('INVALID_INPUT');

    const badCapacity = await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        roomNumber: `Y${uniqueCode}`,
        type: 'SMALL',
        capacity: 0,
        hourlyRate: 200
      });
    expect(badCapacity.status).toBe(400);
    expect(badCapacity.body.error.code).toBe('INVALID_INPUT');

    const badRate = await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        roomNumber: `Z${uniqueCode}`,
        type: 'SMALL',
        capacity: 4,
        hourlyRate: -50
      });
    expect(badRate.status).toBe(400);
    expect(badRate.body.error.code).toBe('INVALID_INPUT');
  });

  it('TEST-13: allows STAFF to update room fields (PATCH 200) and returns 404/400 on invalid targets', async () => {
    const roomId = createdRoomIds[0];
    expect(roomId).toBeDefined();

    const patchRes = await request(app)
      .patch(`/api/rooms/${roomId}`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        capacity: 8,
        hourlyRate: 420,
        description: 'Upgraded sound system'
      });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.success).toBe(true);
    expect(patchRes.body.room).toMatchObject({
      id: roomId,
      capacity: 8,
      hourlyRate: 420,
      description: 'Upgraded sound system',
      isActive: true
    });

    const invalidPatch = await request(app)
      .patch(`/api/rooms/${roomId}`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ hourlyRate: 0 });
    expect(invalidPatch.status).toBe(400);
    expect(invalidPatch.body.error.code).toBe('INVALID_INPUT');

    // Contract 11 §2.2: PATCH does not allow updating room type
    const typeOnlyPatch = await request(app)
      .patch(`/api/rooms/${roomId}`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ type: 'LARGE' });
    expect(typeOnlyPatch.status).toBe(400);
    expect(typeOnlyPatch.body.error.code).toBe('INVALID_INPUT');

    const missingPatch = await request(app)
      .patch('/api/rooms/00000000-0000-0000-0000-000000000000')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ hourlyRate: 300 });
    expect(missingPatch.status).toBe(404);
    expect(missingPatch.body.error.code).toBe('NOT_FOUND');
  });

  it('TEST-13: soft-deactivates room (DELETE 200), preserves historical bookings, and hides room from availability & new bookings', async () => {
    const roomId = createdRoomIds[0];
    expect(roomId).toBeDefined();

    // Create a confirmed booking on this room before deactivation
    const bookingRes = await request(app)
      .post('/api/bookings/online')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        roomId,
        bookingDate: futureDate,
        startSlot: 2,
        durationHours: 2,
        partySize: 4
      });
    expect(bookingRes.status).toBe(201);
    const bookingId = bookingRes.body.booking.id;
    createdBookingIds.push(bookingId);

    // Staff soft-deactivates the room
    const deleteRes = await request(app)
      .delete(`/api/rooms/${roomId}`)
      .set('Authorization', `Bearer ${staffToken}`);

    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.success).toBe(true);
    expect(deleteRes.body.room).toMatchObject({
      id: roomId,
      isActive: false
    });

    // Historical booking is preserved intact
    const persistedBooking = await prisma.booking.findUnique({ where: { id: bookingId } });
    expect(persistedBooking).not.toBeNull();
    expect(persistedBooking!.roomId).toBe(roomId);
    expect(persistedBooking!.status).toBe('CONFIRMED');

    // Excluded from public availability and active room catalog
    const availRes = await request(app).get(`/api/availability?date=${futureDate}`);
    expect(availRes.status).toBe(200);
    const availRoomIds = availRes.body.rooms.map((r: { id: string }) => r.id);
    expect(availRoomIds).not.toContain(roomId);

    const catalogRes = await request(app).get('/api/rooms');
    expect(catalogRes.status).toBe(200);
    const activeRoomIds = catalogRes.body.rooms.map((r: { id: string }) => r.id);
    expect(activeRoomIds).not.toContain(roomId);

    // Staff can list inactive rooms with includeInactive=true
    const staffCatalogRes = await request(app)
      .get('/api/rooms?includeInactive=true')
      .set('Authorization', `Bearer ${staffToken}`);
    expect(staffCatalogRes.status).toBe(200);
    const allRoomIds = staffCatalogRes.body.rooms.map((r: { id: string }) => r.id);
    expect(allRoomIds).toContain(roomId);

    // New booking on deactivated room is rejected with 404 ROOM_NOT_FOUND
    const blockedBookingRes = await request(app)
      .post('/api/bookings/online')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        roomId,
        bookingDate: futureDate,
        startSlot: 5,
        durationHours: 1,
        partySize: 2
      });
    expect(blockedBookingRes.status).toBe(404);
    expect(blockedBookingRes.body.success).toBe(false);
    expect(blockedBookingRes.body.error.code).toBe('ROOM_NOT_FOUND');

    // Non-existent room on DELETE -> 404 NOT_FOUND
    const missingDelete = await request(app)
      .delete('/api/rooms/00000000-0000-0000-0000-000000000000')
      .set('Authorization', `Bearer ${staffToken}`);
    expect(missingDelete.status).toBe(404);
    expect(missingDelete.body.error.code).toBe('NOT_FOUND');
  });
});
