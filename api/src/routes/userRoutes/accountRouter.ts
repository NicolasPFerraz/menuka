import { Router } from 'express';
import * as accountController from '../../controllers/userControllers/accountController.js';
import restaurantResolver from '../../middlewares/restaurantResolver.js';

const router = Router();

router.post('/', restaurantResolver, accountController.handleCreateAccount);

export default router;