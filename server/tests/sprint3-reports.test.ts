import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/prisma';

const STAFF_PASSWORD = process.env.STAFF_PASSWORD || 'Pass1234!';
const CUSTOMER_PASSWORD = process.env.CUSTOMER_PASSWORD || 'Pass1234!';

describe('Sprint 3 Slice F-13: Occupancy & Summary Reports (TEST-14, AC-14, FR-14, BR-08, BR-12, NFR-02)', () => {
  let staffToken: string;
  let customerToken: string;
  const createdBookingIds: string[] = [];
  const reportDate = '2027-07-10';
  const emptyStartDate = '2027-07-20';
  const emptyEndDate = '2027-07-21';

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

    // Clean only leftover fixtures from an aborted run of this specific test suite
    await prisma.booking.deleteMany({
      where: { bookingCode: { startsWith: 'REP-F13-' } }
    });

    const [customerUser, s01, m01, l01] = await Promise.all([
      prisma.user.findUnique({ where: { email: 'customer1@singslot.local' } }),
      prisma.room.findUnique({ where: { roomNumber: 'S01' } }),
      prisma.room.findUnique({ where: { roomNumber: 'M01' } }),
      prisma.room.findUnique({ where: { roomNumber: 'L01' } })
    ]);

    expect(customerUser).not.toBeNull();
    expect(s01).not.toBeNull();
    expect(m01).not.toBeNull();
    expect(l01).not.toBeNull();

    // Fixture 1: 2 hrs SMALL S01 ONLINE = 400 THB (CONFIRMED)
    const b1 = await prisma.booking.create({
      data: {
        bookingCode: `REP-F13-ONL-${Date.now()}`,
        userId: customerUser!.id,
        roomId: s01!.id,
        bookingDate: reportDate,
        startSlot: 0,
        durationHours: 2,
        partySize: 3,
        totalPrice: 400,
        channel: 'ONLINE',
        customerName: 'Report Customer 1',
        status: 'CONFIRMED',
        slots: {
          create: [
            { roomId: s01!.id, bookingDate: reportDate, slotIndex: 0 },
            { roomId: s01!.id, bookingDate: reportDate, slotIndex: 1 }
          ]
        }
      }
    });
    createdBookingIds.push(b1.id);

    // Fixture 2: 3 hrs MEDIUM M01 WALK_IN = 1050 THB (CONFIRMED)
    const b2 = await prisma.booking.create({
      data: {
        bookingCode: `REP-F13-WLK-${Date.now()}`,
        userId: customerUser!.id,
        roomId: m01!.id,
        bookingDate: reportDate,
        startSlot: 4,
        durationHours: 3,
        partySize: 6,
        totalPrice: 1050,
        channel: 'WALK_IN',
        customerName: 'Report Walk-in 1',
        status: 'CONFIRMED',
        slots: {
          create: [
            { roomId: m01!.id, bookingDate: reportDate, slotIndex: 4 },
            { roomId: m01!.id, bookingDate: reportDate, slotIndex: 5 },
            { roomId: m01!.id, bookingDate: reportDate, slotIndex: 6 }
          ]
        }
      }
    });
    createdBookingIds.push(b2.id);

    // Fixture 3: 2 hrs LARGE L01 ONLINE = 1000 THB (CANCELLED — must be excluded)
    const b3 = await prisma.booking.create({
      data: {
        bookingCode: `REP-F13-CAN-${Date.now()}`,
        userId: customerUser!.id,
        roomId: l01!.id,
        bookingDate: reportDate,
        startSlot: 8,
        durationHours: 2,
        partySize: 10,
        totalPrice: 1000,
        channel: 'ONLINE',
        customerName: 'Report Cancelled 1',
        status: 'CANCELLED'
      }
    });
    createdBookingIds.push(b3.id);
  });

  afterAll(async () => {
    if (createdBookingIds.length > 0) {
      await prisma.booking.deleteMany({
        where: { id: { in: createdBookingIds } }
      });
    }
    await prisma.$disconnect();
  });

  it('TEST-14 (Access Control): rejects unauthenticated (401) and CUSTOMER (403 FORBIDDEN) callers', async () => {
    const unauthRes = await request(app).get(
      `/api/reports/summary?startDate=${reportDate}&endDate=${reportDate}`
    );
    expect(unauthRes.status).toBe(401);
    expect(unauthRes.body.success).toBe(false);

    const customerRes = await request(app)
      .get(`/api/reports/summary?startDate=${reportDate}&endDate=${reportDate}`)
      .set('Authorization', `Bearer ${customerToken}`);
    expect(customerRes.status).toBe(403);
    expect(customerRes.body.success).toBe(false);
    expect(customerRes.body.error.code).toBe('FORBIDDEN');
  });

  it('TEST-14 (Validation): rejects missing, malformed, non-calendar, or inverted date ranges with 400 INVALID_INPUT', async () => {
    const missingRes = await request(app)
      .get('/api/reports/summary')
      .set('Authorization', `Bearer ${staffToken}`);
    expect(missingRes.status).toBe(400);
    expect(missingRes.body.error.code).toBe('INVALID_INPUT');

    const malformedRes = await request(app)
      .get('/api/reports/summary?startDate=2027/07/10&endDate=2027-07-10')
      .set('Authorization', `Bearer ${staffToken}`);
    expect(malformedRes.status).toBe(400);
    expect(malformedRes.body.error.code).toBe('INVALID_INPUT');

    const nonCalendarRes = await request(app)
      .get('/api/reports/summary?startDate=2027-02-30&endDate=2027-03-01')
      .set('Authorization', `Bearer ${staffToken}`);
    expect(nonCalendarRes.status).toBe(400);
    expect(nonCalendarRes.body.error.code).toBe('INVALID_INPUT');

    const invertedRes = await request(app)
      .get('/api/reports/summary?startDate=2027-07-15&endDate=2027-07-10')
      .set('Authorization', `Bearer ${staffToken}`);
    expect(invertedRes.status).toBe(400);
    expect(invertedRes.body.error.code).toBe('INVALID_INPUT');
  });

  it('TEST-14 (Calculations): returns exact summary metrics, channel breakdown, peakSlots, and byRoom while excluding CANCELLED bookings', async () => {
    const res = await request(app)
      .get(`/api/reports/summary?startDate=${reportDate}&endDate=${reportDate}`)
      .set('Authorization', `Bearer ${staffToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.range).toEqual({
      startDate: reportDate,
      endDate: reportDate
    });

    const { summary } = res.body;
    expect(summary.totalConfirmedBookings).toBe(2);
    expect(summary.totalBookedHours).toBe(5);
    expect(summary.totalRevenue).toBe(1450);
    expect(summary.occupancyRatePercent).toBe(3.97);
    expect(summary.byChannel).toEqual({
      ONLINE: 1,
      WALK_IN: 1
    });

    // Peak slots should reflect only CONFIRMED slots (0, 1, 4, 5, 6), NOT cancelled slots (8, 9)
    expect(summary.peakSlots).toEqual(
      expect.arrayContaining([
        { slotIndex: 0, bookedCount: 1 },
        { slotIndex: 1, bookedCount: 1 },
        { slotIndex: 4, bookedCount: 1 },
        { slotIndex: 5, bookedCount: 1 },
        { slotIndex: 6, bookedCount: 1 }
      ])
    );
    expect(summary.peakSlots.find((s: { slotIndex: number }) => s.slotIndex === 8)).toBeUndefined();

    // Per-room breakdown
    const s01Summary = summary.byRoom.find((r: { roomNumber: string }) => r.roomNumber === 'S01');
    const m01Summary = summary.byRoom.find((r: { roomNumber: string }) => r.roomNumber === 'M01');
    const l01Summary = summary.byRoom.find((r: { roomNumber: string }) => r.roomNumber === 'L01');

    expect(s01Summary).toMatchObject({
      roomNumber: 'S01',
      type: 'SMALL',
      bookedHours: 2,
      revenue: 400,
      occupancyRatePercent: 14.29
    });
    expect(m01Summary).toMatchObject({
      roomNumber: 'M01',
      type: 'MEDIUM',
      bookedHours: 3,
      revenue: 1050,
      occupancyRatePercent: 21.43
    });
    expect(l01Summary).toMatchObject({
      roomNumber: 'L01',
      type: 'LARGE',
      bookedHours: 0,
      revenue: 0,
      occupancyRatePercent: 0
    });
  });

  it('TEST-14 (Empty Range): returns zeroed metrics without NaN for a date range with no confirmed bookings', async () => {
    const res = await request(app)
      .get(`/api/reports/summary?startDate=${emptyStartDate}&endDate=${emptyEndDate}`)
      .set('Authorization', `Bearer ${staffToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.summary.totalConfirmedBookings).toBe(0);
    expect(res.body.summary.totalBookedHours).toBe(0);
    expect(res.body.summary.totalRevenue).toBe(0);
    expect(res.body.summary.occupancyRatePercent).toBe(0);
    expect(res.body.summary.byChannel).toEqual({ ONLINE: 0, WALK_IN: 0 });
    expect(res.body.summary.peakSlots).toEqual([]);
  });
});
