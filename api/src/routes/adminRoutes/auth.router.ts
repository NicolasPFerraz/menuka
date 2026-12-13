import { Router } from 'express';
import * as loginController from '../../controllers/adminControllers/loginController.js';
import restaurantResolver from '../../middlewares/restaurantResolver.js';
import { authenticateAdmin } from '../../middlewares/authenticateAdmin.js';

const authRouter = Router();

authRouter.post('/login', restaurantResolver, loginController.handleLoginAdmin);

export default authRouter;
