import { Router } from 'express';
import authRouter from './auth.router.js';
import productRouter from './product.router.js';
import orderRouter from './order.router.js';
import motoboyRouter from './motoboy.router.js';

const adminRouter = Router();

adminRouter.use('/', authRouter);
adminRouter.use('/product', productRouter);
adminRouter.use('/order', orderRouter);
adminRouter.use('/motoboy', motoboyRouter);

export default adminRouter;