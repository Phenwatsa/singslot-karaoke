import { Router } from 'express';
import { getSummaryReport } from '../controllers/report.controller';
import { verifyToken, requireStaff } from '../middlewares/auth';

export const reportRouter = Router();

reportRouter.get('/summary', verifyToken, requireStaff, getSummaryReport);
