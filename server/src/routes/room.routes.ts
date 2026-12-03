import { Router } from 'express';
import { getRooms, createRoom, updateRoom, deactivateRoom } from '../controllers/room.controller';
import { verifyToken, requireStaff } from '../middlewares/auth';

export const roomRouter = Router();

roomRouter.get('/', getRooms);
roomRouter.post('/', verifyToken, requireStaff, createRoom);
roomRouter.patch('/:id', verifyToken, requireStaff, updateRoom);
roomRouter.delete('/:id', verifyToken, requireStaff, deactivateRoom);
