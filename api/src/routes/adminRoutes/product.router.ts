import { Router } from 'express';
import * as productController from '../../controllers/adminControllers/productController.js';
import { handleGetUploadUrl } from '../../controllers/adminControllers/uploadController.js';
import restaurantResolver from '../../middlewares/restaurantResolver.js';
import { authenticateAdmin } from '../../middlewares/authenticateAdmin.js';

const productRouter = Router();

productRouter.patch('/availability/:id/', restaurantResolver, authenticateAdmin, productController.handlePatchProductAvailability);
productRouter.post('/', restaurantResolver, authenticateAdmin, productController.handleCreateProduct);
productRouter.delete('/:id', restaurantResolver, authenticateAdmin, productController.handleDeleteProduct);
productRouter.post('/get-upload-url', restaurantResolver, authenticateAdmin, handleGetUploadUrl);
productRouter.patch('/:id', restaurantResolver, authenticateAdmin, productController.handleUpdateProduct);

export default productRouter;
