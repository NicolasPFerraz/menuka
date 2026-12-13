import { Router } from 'express';
import * as motoboyController from '../../controllers/adminControllers/motoboyController.js';
import restaurantResolver from '../../middlewares/restaurantResolver.js';
import { authenticateAdmin } from '../../middlewares/authenticateAdmin.js';

const motoboyRouter = Router();

motoboyRouter.post('/', restaurantResolver, authenticateAdmin, motoboyController.handleCreateMotoboy);
motoboyRouter.get('/', restaurantResolver, authenticateAdmin, motoboyController.handleGetAllMotoboys);
motoboyRouter.patch('/availability/:id', restaurantResolver, authenticateAdmin, motoboyController.handleUpdateMotoboyAvailability);
motoboyRouter.delete('/:id', restaurantResolver, authenticateAdmin, motoboyController.handleDeleteMotoboy);

export default motoboyRouter;
