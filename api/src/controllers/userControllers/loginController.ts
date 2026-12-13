import type { Request, Response, NextFunction } from 'express';
import * as loginService from '../../services/userServices/loginService.js';
import genToken from '../../services/userServices/genToken.js';
import { ApiError } from '../../middlewares/errorHandler.js';
import logger from '../../utils/logger.js';

const isProduction = process.env.NODE_ENV === 'production';

export const handleLoginUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { phone, password } = req.body;
    const { restaurantId } = req;

    logger.info(`Tentativa de login do usuário: ${phone} para o restaurante ${restaurantId}`);

    if (typeof phone !== 'string' || typeof password !== 'string') {
      throw new ApiError(400, 'Telefone e senha são obrigatórios e devem ser strings');
    }

    const result = await loginService.authenticateUserLogin(phone, password);
    const token = genToken(result.id);

    // Refresh or set the cookie
    res.cookie('authToken', token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 7,
    });

    return res.status(200).json({
      message: "Login realizado com sucesso",
      userId: result.id
    });
  } catch (error) {
    next(error);
  }
};