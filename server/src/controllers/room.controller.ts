import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { Prisma, Role, RoomType } from '@prisma/client';
import { prisma } from '../prisma';
import { getJwtSecret } from '../config/jwt';

const VALID_ROOM_TYPES = new Set<string>(Object.values(RoomType));

const ROOM_SELECT = {
  id: true,
  roomNumber: true,
  type: true,
  capacity: true,
  hourlyRate: true,
  description: true,
  isActive: true
} as const;

/**
 * GET /api/rooms
 * Returns all active rooms sorted and grouped by capacity tier:
 * Small (4 pax, S01-S03), Medium (8 pax, M01-M03), Large (12 pax, L01-L03).
 * Staff may pass ?includeInactive=true with a valid STAFF JWT to inspect soft-deactivated rooms (F-12).
 * Conforms to AC-02, AC-13, TEST-02, and TEST-13.
 */
export const getRooms = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const includeInactive = req.query.includeInactive === 'true';

    if (includeInactive) {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHENTICATED',
            message: 'Authentication required to include inactive rooms.'
          }
        });
        return;
      }

      try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, getJwtSecret()) as { role?: Role };
        if (decoded.role !== Role.STAFF) {
          res.status(403).json({
            success: false,
            error: {
              code: 'FORBIDDEN',
              message: 'Access denied: staff permissions required.'
            }
          });
          return;
        }
      } catch {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHENTICATED',
            message: 'Invalid or expired authentication token.'
          }
        });
        return;
      }
    }

    const rooms = await prisma.room.findMany({
      where: includeInactive ? undefined : { isActive: true },
      orderBy: [
        { capacity: 'asc' },
        { roomNumber: 'asc' }
      ],
      select: ROOM_SELECT
    });

    // Group rooms by capacity tier (Small: 4, Medium: 8, Large: 12) per In-Scope & BR-12 pricing
    const tiers = {
      SMALL: {
        tier: 'SMALL',
        displayName: 'Small Rooms',
        capacity: 4,
        hourlyRate: 200,
        rooms: rooms.filter((r) => r.type === 'SMALL')
      },
      MEDIUM: {
        tier: 'MEDIUM',
        displayName: 'Medium Rooms',
        capacity: 8,
        hourlyRate: 350,
        rooms: rooms.filter((r) => r.type === 'MEDIUM')
      },
      LARGE: {
        tier: 'LARGE',
        displayName: 'Large Rooms',
        capacity: 12,
        hourlyRate: 500,
        rooms: rooms.filter((r) => r.type === 'LARGE')
      }
    };

    res.status(200).json({
      success: true,
      rooms,
      tiers
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/rooms (STAFF only)
 * Creates a new karaoke room with unique roomNumber, valid RoomType, capacity > 0, and hourlyRate > 0.
 * Conforms to F-12, FR-13, BR-08, BR-12, AC-13, and TEST-13.
 */
export const createRoom = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { roomNumber, type, capacity, hourlyRate, description } = req.body ?? {};

    if (typeof roomNumber !== 'string' || roomNumber.trim().length === 0 || roomNumber.trim().length > 20) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'roomNumber must be a non-empty string (max 20 characters).'
        }
      });
      return;
    }

    if (typeof type !== 'string' || !VALID_ROOM_TYPES.has(type)) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'type must be one of SMALL, MEDIUM, or LARGE.'
        }
      });
      return;
    }

    if (typeof capacity !== 'number' || !Number.isInteger(capacity) || capacity <= 0) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'capacity must be a positive integer.'
        }
      });
      return;
    }

    if (typeof hourlyRate !== 'number' || !Number.isInteger(hourlyRate) || hourlyRate <= 0) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'hourlyRate must be a positive integer.'
        }
      });
      return;
    }

    if (description !== undefined && description !== null && typeof description !== 'string') {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'description must be a string or null.'
        }
      });
      return;
    }

    const normalizedRoomNumber = roomNumber.trim().toUpperCase();
    const normalizedDescription =
      typeof description === 'string' ? (description.trim().length > 0 ? description.trim() : null) : null;

    const room = await prisma.room.create({
      data: {
        roomNumber: normalizedRoomNumber,
        type: type as RoomType,
        capacity,
        hourlyRate,
        description: normalizedDescription,
        isActive: true
      },
      select: ROOM_SELECT
    });

    res.status(201).json({
      success: true,
      room
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      res.status(409).json({
        success: false,
        error: {
          code: 'ROOM_ALREADY_EXISTS',
          message: 'A room with this roomNumber already exists.'
        }
      });
      return;
    }
    next(error);
  }
};

/**
 * PATCH /api/rooms/:id (STAFF only)
 * Updates capacity, hourlyRate, description, type, or isActive for an existing room.
 * Conforms to F-12, FR-13, BR-08, BR-12, AC-13, and TEST-13.
 */
export const updateRoom = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = String(req.params.id);
    const { capacity, hourlyRate, description, isActive, type } = req.body ?? {};

    const updateData: Prisma.RoomUpdateInput = {};

    if (capacity !== undefined) {
      if (typeof capacity !== 'number' || !Number.isInteger(capacity) || capacity <= 0) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'capacity must be a positive integer.'
          }
        });
        return;
      }
      updateData.capacity = capacity;
    }

    if (hourlyRate !== undefined) {
      if (typeof hourlyRate !== 'number' || !Number.isInteger(hourlyRate) || hourlyRate <= 0) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'hourlyRate must be a positive integer.'
          }
        });
        return;
      }
      updateData.hourlyRate = hourlyRate;
    }

    if (description !== undefined) {
      if (description !== null && typeof description !== 'string') {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'description must be a string or null.'
          }
        });
        return;
      }
      updateData.description =
        typeof description === 'string' ? (description.trim().length > 0 ? description.trim() : null) : null;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== 'boolean') {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'isActive must be a boolean.'
          }
        });
        return;
      }
      updateData.isActive = isActive;
    }

    if (type !== undefined) {
      if (typeof type !== 'string' || !VALID_ROOM_TYPES.has(type)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'type must be one of SMALL, MEDIUM, or LARGE.'
          }
        });
        return;
      }
      updateData.type = type as RoomType;
    }

    if (Object.keys(updateData).length === 0) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'At least one valid field (capacity, hourlyRate, description, type, isActive) is required.'
        }
      });
      return;
    }

    const existing = await prisma.room.findUnique({ where: { id }, select: { id: true } });
    if (!existing) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Room not found.'
        }
      });
      return;
    }

    const room = await prisma.room.update({
      where: { id },
      data: updateData,
      select: ROOM_SELECT
    });

    res.status(200).json({
      success: true,
      room
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/rooms/:id (STAFF only)
 * Soft-deactivates a room (isActive = false) while preserving all historical Booking records.
 * Conforms to F-12, FR-13, BR-08, AC-13, and TEST-13.
 */
export const deactivateRoom = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = String(req.params.id);

    const existing = await prisma.room.findUnique({ where: { id }, select: { id: true } });
    if (!existing) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Room not found.'
        }
      });
      return;
    }

    const room = await prisma.room.update({
      where: { id },
      data: { isActive: false },
      select: ROOM_SELECT
    });

    res.status(200).json({
      success: true,
      room
    });
  } catch (error) {
    next(error);
  }
};
