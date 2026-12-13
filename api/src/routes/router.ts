import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { ApiError } from '../middlewares/errorHandler.js';

import menuRoutes from './userRoutes/menuRouter.js';
import orderRoutes from './userRoutes/orderRouter.js';
import loginRouter from './userRoutes/loginRouter.js';
import accountRouter from './userRoutes/accountRouter.js';
import adminRoutes from './adminRoutes/adminRouter.js';
import authRouter from './userRoutes/authRouter.js';
import customerRouter from './userRoutes/customerRouter.js';

const router = Router();

// user routes
router.use('/menu', menuRoutes);
router.use('/order', orderRoutes);
router.use('/login', loginRouter);
router.use('/account', accountRouter);
router.use('/auth', authRouter);
router.use('/customer', customerRouter);

// admin routes
router.use('/admin', adminRoutes)

// if route not found, return 404
router.use((req: Request, res: Response, next: NextFunction) => {
   next(new ApiError(404, 'Route not found'));
});

export default router;