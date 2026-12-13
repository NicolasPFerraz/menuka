import Router from 'express';
import * as loginController from '../../controllers/userControllers/loginController.js';
import restaurantResolver from '../../middlewares/restaurantResolver.js';

const router = Router();

router.post('/', restaurantResolver, loginController.handleLoginUser);

export default router;