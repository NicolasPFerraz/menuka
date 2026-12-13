import type { Request, Response, NextFunction } from 'express';
import * as loginService from '../../services/adminServices/loginService.js';
import { ApiError } from '../../middlewares/errorHandler.js';
import genToken from '../../services/adminServices/genToken.js';
import logger from '../../utils/logger.js';

const isProduction = process.env.NODE_ENV === 'production';

export const handleLoginAdmin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { username, password } = req.body;
    const { restaurantId } = req;

    logger.info(`Tentativa de login do administrador: ${username} para o restaurante ${restaurantId}`);

    if (typeof username !== 'string' || typeof password !== 'string') {
      logger.warn('Credenciais de login inválidas fornecidas');
      throw new ApiError(400, 'Usuário e senha são obrigatórios e devem ser strings');
    }

    const result = await loginService.loginAdmin(restaurantId, username, password);
    const token = genToken(result.id);

    res.cookie('authToken', token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 7,
    });

    return res.status(200).json({
      message: "Login realizado com sucesso",
      adminId: result.id
    });
  } catch (error) {
    next(error);
  }
};

