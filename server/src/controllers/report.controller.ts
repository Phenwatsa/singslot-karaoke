import { Request, Response } from 'express';
import { RoomType } from '@prisma/client';
import { prisma } from '../prisma';

const SLOTS_PER_DAY = 14;
const MS_PER_DAY = 86_400_000;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Parses a YYYY-MM-DD string into a UTC Date, rejecting invalid calendar dates
 * such as 2027-02-30 or malformed strings.
 */
function parseStrictIsoDate(value: unknown): Date | null {
  if (typeof value !== 'string' || !ISO_DATE_REGEX.test(value)) {
    return null;
  }

  const [yearStr, monthStr, dayStr] = value.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const utcDate = new Date(Date.UTC(year, month - 1, day));
  if (
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    return null;
  }

  return utcDate;
}

function roundToTwoDecimals(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * GET /api/reports/summary?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
 * Restricted to STAFF role (F-13, Contract 12, FR-14, BR-08, BR-12, NFR-02).
 */
export const getSummaryReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const startDateParam = req.query.startDate;
    const endDateParam = req.query.endDate;

    const startUtc = parseStrictIsoDate(startDateParam);
    const endUtc = parseStrictIsoDate(endDateParam);

    if (!startUtc || !endUtc) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'startDate and endDate must be valid calendar dates in YYYY-MM-DD format.'
        }
      });
      return;
    }

    if (startUtc.getTime() > endUtc.getTime()) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'startDate must be less than or equal to endDate.'
        }
      });
      return;
    }

    const startDate = startDateParam as string;
    const endDate = endDateParam as string;
    const days = Math.round((endUtc.getTime() - startUtc.getTime()) / MS_PER_DAY) + 1;

    const [rooms, confirmedBookings] = await Promise.all([
      prisma.room.findMany({
        orderBy: { roomNumber: 'asc' },
        select: {
          id: true,
          roomNumber: true,
          type: true,
          isActive: true
        }
      }),
      prisma.booking.findMany({
        where: {
          status: 'CONFIRMED',
          bookingDate: {
            gte: startDate,
            lte: endDate
          }
        },
        select: {
          roomId: true,
          durationHours: true,
          totalPrice: true,
          channel: true,
          startSlot: true,
          slots: {
            select: {
              slotIndex: true
            }
          }
        }
      })
    ]);

    const roomLookup = new Map(rooms.map((r) => [r.id, r]));
    const activeRoomsCount = rooms.filter((r) => r.isActive).length;

    const byRoomMap = new Map<
      string,
      {
        roomId: string;
        roomNumber: string;
        type: RoomType;
        bookedHours: number;
        revenue: number;
      }
    >();

    for (const room of rooms) {
      if (room.isActive) {
        byRoomMap.set(room.id, {
          roomId: room.id,
          roomNumber: room.roomNumber,
          type: room.type,
          bookedHours: 0,
          revenue: 0
        });
      }
    }

    let totalBookedHours = 0;
    let totalRevenue = 0;
    const byChannel = { ONLINE: 0, WALK_IN: 0 };
    const slotCounts = new Map<number, number>();

    for (const booking of confirmedBookings) {
      totalBookedHours += booking.durationHours;
      totalRevenue += booking.totalPrice;

      if (booking.channel === 'WALK_IN') {
        byChannel.WALK_IN += 1;
      } else {
        byChannel.ONLINE += 1;
      }

      // Ensure historical confirmed bookings on deactivated rooms are still represented
      let roomEntry = byRoomMap.get(booking.roomId);
      if (!roomEntry) {
        const roomMeta = roomLookup.get(booking.roomId);
        if (roomMeta) {
          roomEntry = {
            roomId: roomMeta.id,
            roomNumber: roomMeta.roomNumber,
            type: roomMeta.type,
            bookedHours: 0,
            revenue: 0
          };
          byRoomMap.set(roomMeta.id, roomEntry);
        }
      }
      if (roomEntry) {
        roomEntry.bookedHours += booking.durationHours;
        roomEntry.revenue += booking.totalPrice;
      }

      const indices =
        booking.slots.length > 0
          ? booking.slots.map((s) => s.slotIndex)
          : Array.from({ length: booking.durationHours }, (_, i) => booking.startSlot + i);

      for (const slotIndex of indices) {
        if (slotIndex >= 0 && slotIndex < SLOTS_PER_DAY) {
          slotCounts.set(slotIndex, (slotCounts.get(slotIndex) ?? 0) + 1);
        }
      }
    }

    const totalCapacitySlots = activeRoomsCount * SLOTS_PER_DAY * days;
    const occupancyRatePercent =
      totalCapacitySlots > 0 ? roundToTwoDecimals((totalBookedHours / totalCapacitySlots) * 100) : 0;

    const peakSlots = Array.from(slotCounts.entries())
      .map(([slotIndex, bookedCount]) => ({ slotIndex, bookedCount }))
      .sort((a, b) => b.bookedCount - a.bookedCount || a.slotIndex - b.slotIndex);

    const perRoomCapacitySlots = SLOTS_PER_DAY * days;
    const byRoom = Array.from(byRoomMap.values())
      .sort((a, b) => a.roomNumber.localeCompare(b.roomNumber))
      .map((entry) => ({
        ...entry,
        occupancyRatePercent:
          perRoomCapacitySlots > 0
            ? roundToTwoDecimals((entry.bookedHours / perRoomCapacitySlots) * 100)
            : 0
      }));

    res.status(200).json({
      success: true,
      range: { startDate, endDate },
      summary: {
        totalConfirmedBookings: confirmedBookings.length,
        totalBookedHours,
        totalRevenue,
        occupancyRatePercent,
        byChannel,
        peakSlots,
        byRoom
      }
    });
  } catch (err) {
    console.error('Error generating summary report:', err);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to generate summary report.'
      }
    });
  }
};
