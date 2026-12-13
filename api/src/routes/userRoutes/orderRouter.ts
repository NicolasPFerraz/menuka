import { Router } from 'express';
import restaurantResolver from '../../middlewares/restaurantResolver.js';
import * as orderController from '../../controllers/userControllers/orderController.js';
import { authenticateUser } from '../../middlewares/authenticateUser.js';

const router = Router();

router.post('/', restaurantResolver, authenticateUser, orderController.handleCreateOrder);
router.post('/calculate-delivery-fee', restaurantResolver, authenticateUser, orderController.handleCalculateDeliveryFee);
router.get('/track/:orderCode', restaurantResolver, authenticateUser, orderController.handleTrackOrder);

export default router;