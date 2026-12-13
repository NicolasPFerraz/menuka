import { Router } from 'express';
import * as menuController from '../../controllers/userControllers/menuController.js';
import restaurantResolver from '../../middlewares/restaurantResolver.js';

const router = Router();

router.get('/', restaurantResolver, menuController.handleGetMenu);

export default router;