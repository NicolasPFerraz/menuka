import { Router } from 'express';
import * as authController from '../../controllers/userControllers/authController.js';
import { authenticateUser} from '../../middlewares/authenticateUser.js';

const router = Router();

// Rota para verificar se o token é válido
router.get('/customer', authenticateUser, authController.handleVerifyAuth);
router.post('/logout',authController.handleLogout);

export default router;
