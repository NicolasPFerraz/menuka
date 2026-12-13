import Router from 'express';
import * as customerController from '../../controllers/userControllers/customerController.js';
import restaurantResolver from '../../middlewares/restaurantResolver.js';
import { authenticateUser } from '../../middlewares/authenticateUser.js';

const router = Router();

router.get('/address', restaurantResolver, authenticateUser, customerController.getCustomerAddress);

export default router;