import { Router } from 'express';
import * as orderController from '../../controllers/adminControllers/orderController.js';
import restaurantResolver from '../../middlewares/restaurantResolver.js';
import { authenticateAdmin } from '../../middlewares/authenticateAdmin.js';

const orderRouter = Router();

orderRouter.get('/', restaurantResolver, authenticateAdmin, orderController.handleGetOrders);
orderRouter.patch('/status/:id', restaurantResolver, authenticateAdmin, orderController.handlePatchOrderStatus);
orderRouter.patch('/assign-motoboy/:id', restaurantResolver, authenticateAdmin, orderController.handleAssignMotoboy);

export default orderRouter;
